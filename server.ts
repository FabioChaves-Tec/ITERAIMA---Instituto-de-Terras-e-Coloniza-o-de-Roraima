import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { Pool } from "pg";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";
import OpenAI from "openai";
import crypto from "crypto";

dotenv.config();

// Ensure uploads directory exists
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgres://iteraima_user:NovaSenha123@localhost:5432/iteraima"
});

const JWT_SECRET = process.env.JWT_SECRET || "iteraima-secret-key-producao";

// Initialize Database
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE,
        password TEXT,
        role TEXT DEFAULT 'editor',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS news (
        id SERIAL PRIMARY KEY,
        title TEXT,
        content TEXT,
        category TEXT,
        image_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        author_id INTEGER REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS documents (
        id SERIAL PRIMARY KEY,
        name TEXT,
        category TEXT,
        year TEXT,
        month TEXT,
        url TEXT,
        upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        author_id INTEGER REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      );

      CREATE TABLE IF NOT EXISTS presidencia (
        id SERIAL PRIMARY KEY,
        name TEXT,
        photo_url TEXT,
        biography TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS diretorias (
        id SERIAL PRIMARY KEY,
        name TEXT,
        director_name TEXT,
        photo_url TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS galeria_presidentes (
        id SERIAL PRIMARY KEY,
        name TEXT,
        photo_url TEXT,
        period TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS indicadores_titulacao (
        id SERIAL PRIMARY KEY,
        versao INTEGER DEFAULT 1,
        fonte TEXT DEFAULT 'REGULARIZA',
        gerado_em TIMESTAMP WITH TIME ZONE,
        recebido_em TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        titulos_urbanos_entregues INTEGER DEFAULT 0,
        titulos_rurais_entregues INTEGER DEFAULT 0,
        autorizacoes_ocupacao_entregues INTEGER DEFAULT 0,
        termos_ocupacao_entregues INTEGER DEFAULT 0,
        total_entregues INTEGER DEFAULT 0,
        raw_data JSONB
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        user_email TEXT NOT NULL,
        user_role TEXT,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT,
        details TEXT,
        metadata JSONB,
        ip_address TEXT,
        user_agent TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs (created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_audit_logs_user_email ON audit_logs (user_email);
      CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_type ON audit_logs (entity_type);

      INSERT INTO settings (key, value) VALUES ('cover_photo', '/uploads/default-cover.jpg') ON CONFLICT DO NOTHING;
      INSERT INTO settings (key, value) VALUES ('logo_url', 'https://iteraimacidadao.rr.gov.br/cadastrousuarioexterno/include/images/marca/logo_iteraima.png') ON CONFLICT DO NOTHING;
      INSERT INTO settings (key, value) VALUES ('favicon_url', 'https://iteraimacidadao.rr.gov.br/cadastrousuarioexterno/include/images/marca/logo_iteraima.png') ON CONFLICT DO NOTHING;
      
      -- Initialize presidencia if empty
      INSERT INTO presidencia (id, name, photo_url, biography) 
      SELECT 1, 'Presidente do ITERAIMA', 'https://picsum.photos/seed/president/400/400', 'Biografia do presidente...'
      WHERE NOT EXISTS (SELECT 1 FROM presidencia WHERE id = 1);

      -- Ensure updated_at column exists in news table
      DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='news' AND column_name='updated_at') THEN 
          ALTER TABLE news ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP; 
        END IF; 
      END $$;

      -- Ensure month column exists in documents table
      DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='documents' AND column_name='month') THEN 
          ALTER TABLE documents ADD COLUMN month TEXT; 
        END IF; 
      END $$;
    `);

    // Create default admin if not exists
    const adminEmail = "admin@iteraima.rr.gov.br";
    const { rows: existingAdmin } = await pool.query("SELECT * FROM users WHERE email = $1", [adminEmail]);
    if (existingAdmin.length === 0) {
      const hashedPassword = bcrypt.hashSync("admin123", 10);
      await pool.query("INSERT INTO users (email, password, role) VALUES ($1, $2, $3)", [adminEmail, hashedPassword, "admin"]);
    }
    console.log("Database initialized");
  } catch (err) {
    console.error("Error initializing database:", err);
  }
};

initDb();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());

  // Rota do webhook REGULARIZA: captura exata do payload bruto em Buffer/string para HMAC SHA-256
  app.use('/api/integracoes/regulariza/indicadores', express.raw({ type: '*/*', limit: '10mb' }), (req: any, _res, next) => {
    if (Buffer.isBuffer(req.body)) {
      req.rawBody = req.body.toString('utf8');
      try {
        req.parsedBody = JSON.parse(req.rawBody);
      } catch {
        req.parsedBody = null;
      }
    } else if (typeof req.body === 'string') {
      req.rawBody = req.body;
      try {
        req.parsedBody = JSON.parse(req.rawBody);
      } catch {
        req.parsedBody = null;
      }
    }
    next();
  });

  app.use(express.json({
    verify: (req: any, _res, buf) => {
      if (!req.rawBody && buf) {
        req.rawBody = buf.toString('utf8');
      }
    }
  }));
  app.use("/uploads", express.static(uploadDir));

  // Multer Configuration
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  });
  const upload = multer({ storage });

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // Audit Log Helper & In-Memory Fallback (used only if DB is unavailable)
  interface AuditLogRecord {
    id: number;
    user_id: number | null;
    user_email: string;
    user_role: string | null;
    action: string;
    entity_type: string;
    entity_id: string | null;
    details: string;
    metadata: Record<string, any> | null;
    ip_address: string;
    user_agent: string;
    created_at: string;
  }

  let auditLogsFallback: AuditLogRecord[] = [];
  let auditLogSeq = 1;

  const getClientIp = (req: any): string => {
    if (!req) return 'sistema';
    const forwarded = req.headers?.['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length > 0) {
      return forwarded.split(',')[0].trim();
    }
    return req.ip || req.socket?.remoteAddress || 'desconhecido';
  };

  const recordAuditLog = async (params: {
    req?: any;
    userId?: number | null;
    userEmail: string;
    userRole?: string | null;
    action: string;
    entityType: string;
    entityId?: string | number | null;
    details: string;
    metadata?: Record<string, any> | null;
  }) => {
    const ipAddress = getClientIp(params.req);
    const userAgent = params.req?.headers?.['user-agent']
      ? String(params.req.headers['user-agent']).slice(0, 300)
      : 'desconhecido';
    const entityIdStr = params.entityId !== undefined && params.entityId !== null ? String(params.entityId) : null;
    const metadataJson = params.metadata ? JSON.stringify(params.metadata) : null;

    try {
      const { rows } = await pool.query(
        `INSERT INTO audit_logs (
          user_id, user_email, user_role, action, entity_type, entity_id, details, metadata, ip_address, user_agent
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *`,
        [
          params.userId ?? null,
          params.userEmail,
          params.userRole ?? null,
          params.action,
          params.entityType,
          entityIdStr,
          params.details,
          metadataJson,
          ipAddress,
          userAgent
        ]
      );
      if (rows[0]) {
        const saved = rows[0];
        auditLogsFallback = [
          {
            id: saved.id,
            user_id: saved.user_id,
            user_email: saved.user_email,
            user_role: saved.user_role,
            action: saved.action,
            entity_type: saved.entity_type,
            entity_id: saved.entity_id,
            details: saved.details,
            metadata: saved.metadata,
            ip_address: saved.ip_address,
            user_agent: saved.user_agent,
            created_at: new Date(saved.created_at).toISOString()
          },
          ...auditLogsFallback.slice(0, 499)
        ];
      }
    } catch (err: any) {
      // Fallback em memória se o banco estiver indisponível
      const fallbackItem: AuditLogRecord = {
        id: auditLogSeq++,
        user_id: params.userId ?? null,
        user_email: params.userEmail,
        user_role: params.userRole ?? null,
        action: params.action,
        entity_type: params.entityType,
        entity_id: entityIdStr,
        details: params.details,
        metadata: params.metadata ?? null,
        ip_address: ipAddress,
        user_agent: userAgent,
        created_at: new Date().toISOString()
      };
      auditLogsFallback = [fallbackItem, ...auditLogsFallback.slice(0, 499)];
    }
  };

  // API Routes
  app.post("/api/register", async (req, res) => {
    const { email, password } = req.body;
    try {
      const hashedPassword = bcrypt.hashSync(password, 10);
      const { rows } = await pool.query(
        "INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id",
        [email, hashedPassword, "pending"]
      );
      await recordAuditLog({
        req,
        userId: rows[0]?.id ?? null,
        userEmail: String(email || 'desconhecido'),
        userRole: 'pending',
        action: 'CADASTRO_USUARIO',
        entityType: 'usuario',
        entityId: rows[0]?.id ?? null,
        details: `Solicitação de novo cadastro realizada para ${email} (aguardando aprovação).`
      });
      res.json({ message: "Cadastro realizado, aguarde aprovação" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao realizar cadastro" });
    }
  });

  app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    try {
      const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      const user = rows[0];

      if (user && bcrypt.compareSync(password, user.password)) {
        if (user.role === 'pending') {
          await recordAuditLog({
            req,
            userId: user.id,
            userEmail: user.email,
            userRole: user.role,
            action: 'LOGIN_BLOQUEADO',
            entityType: 'auth',
            entityId: user.id,
            details: `Tentativa de acesso com conta pendente de aprovação (${user.email}).`
          });
          return res.status(403).json({ message: "Sua conta está aguardando aprovação" });
        }
        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET);
        await recordAuditLog({
          req,
          userId: user.id,
          userEmail: user.email,
          userRole: user.role,
          action: 'LOGIN',
          entityType: 'auth',
          entityId: user.id,
          details: `Login realizado com sucesso no painel administrativo (Perfil: ${user.role}).`
        });
        res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
      } else {
        await recordAuditLog({
          req,
          userId: user?.id ?? null,
          userEmail: String(email || 'desconhecido'),
          userRole: user?.role ?? 'desconhecido',
          action: 'LOGIN_FALHA',
          entityType: 'auth',
          entityId: user?.id ?? null,
          details: `Tentativa de login com e-mail ou senha inválidos para ${email || 'não informado'}.`
        });
        res.status(401).json({ message: "Credenciais inválidas" });
      }
    } catch (err) {
      res.status(500).json({ message: "Erro no servidor" });
    }
  });

  app.post("/api/logout", authenticateToken, async (req: any, res) => {
    await recordAuditLog({
      req,
      userId: req.user.id,
      userEmail: req.user.email,
      userRole: req.user.role,
      action: 'LOGOUT',
      entityType: 'auth',
      entityId: req.user.id,
      details: `Sessão encerrada pelo usuário ${req.user.email}.`
    });
    res.json({ message: "Logout registrado" });
  });

  app.get("/api/users", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    try {
      const { rows } = await pool.query("SELECT id, email, role, created_at FROM users ORDER BY created_at DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ message: "Erro ao buscar usuários" });
    }
  });

  app.get("/api/users/pending", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    try {
      const { rows } = await pool.query("SELECT id, email, role, created_at FROM users WHERE role = 'pending'");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ message: "Erro ao buscar usuários pendentes" });
    }
  });

  app.post("/api/users/approve", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    const { id, role } = req.body;
    try {
      const { rows: prevRows } = await pool.query("SELECT email, role FROM users WHERE id = $1", [id]);
      const targetUser = prevRows[0];
      await pool.query("UPDATE users SET role = $1 WHERE id = $2", [role, id]);
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'ALTERAR_PERMISSAO_USUARIO',
        entityType: 'usuario',
        entityId: id,
        details: `Usuário ${targetUser?.email || `ID ${id}`} alterado de '${targetUser?.role || '?'}' para '${role}'.`,
        metadata: { targetEmail: targetUser?.email, previousRole: targetUser?.role, newRole: role }
      });
      res.json({ message: "Usuário aprovado" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao aprovar usuário" });
    }
  });

  app.post("/api/users/reject", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    const { id } = req.body;
    try {
      const { rows: prevRows } = await pool.query("SELECT email, role FROM users WHERE id = $1", [id]);
      const targetUser = prevRows[0];
      await pool.query("DELETE FROM users WHERE id = $1", [id]);
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'REMOVER_USUARIO',
        entityType: 'usuario',
        entityId: id,
        details: `Usuário ${targetUser?.email || `ID ${id}`} (${targetUser?.role || '?'}) foi rejeitado/removido.`,
        metadata: { targetEmail: targetUser?.email, previousRole: targetUser?.role }
      });
      res.json({ message: "Usuário rejeitado" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao rejeitar usuário" });
    }
  });

  app.post("/api/users/change-password", authenticateToken, async (req: any, res) => {
    const { currentPassword, newPassword } = req.body;
    try {
      const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [req.user.id]);
      const user = rows[0];

      if (user && bcrypt.compareSync(currentPassword, user.password)) {
        const hashedPassword = bcrypt.hashSync(newPassword, 10);
        await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hashedPassword, req.user.id]);
        await recordAuditLog({
          req,
          userId: req.user.id,
          userEmail: req.user.email,
          userRole: req.user.role,
          action: 'ALTERAR_SENHA',
          entityType: 'auth',
          entityId: req.user.id,
          details: `Senha da conta ${req.user.email} alterada pelo próprio usuário.`
        });
        res.json({ message: "Senha alterada com sucesso" });
      } else {
        res.status(400).json({ message: "Senha atual incorreta" });
      }
    } catch (err) {
      res.status(500).json({ message: "Erro ao alterar senha" });
    }
  });

  app.get("/api/settings/cover", async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT value FROM settings WHERE key = 'cover_photo'");
      res.json({ url: rows[0]?.value || "" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao buscar foto de capa" });
    }
  });

  app.post("/api/settings/cover", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { url } = req.body;
    try {
      await pool.query("INSERT INTO settings (key, value) VALUES ('cover_photo', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [url]);
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'ATUALIZAR_CAPA',
        entityType: 'configuracao',
        entityId: 'cover_photo',
        details: `Foto de capa do portal atualizada.`,
        metadata: { url }
      });
      res.json({ message: "Foto de capa atualizada" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao atualizar foto de capa" });
    }
  });

  app.get("/api/settings/logo", async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT value FROM settings WHERE key = 'logo_url'");
      res.json({ url: rows[0]?.value || "" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao buscar logo" });
    }
  });

  app.post("/api/settings/logo", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { url } = req.body;
    try {
      await pool.query("INSERT INTO settings (key, value) VALUES ('logo_url', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [url]);
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'ATUALIZAR_LOGO',
        entityType: 'configuracao',
        entityId: 'logo_url',
        details: `Logo oficial do portal atualizado.`,
        metadata: { url }
      });
      res.json({ message: "Logo atualizado" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao atualizar logo" });
    }
  });

  app.get("/api/settings/favicon", async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT value FROM settings WHERE key = 'favicon_url'");
      res.json({ url: rows[0]?.value || "" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao buscar favicon" });
    }
  });

  app.post("/api/settings/favicon", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { url } = req.body;
    try {
      await pool.query("INSERT INTO settings (key, value) VALUES ('favicon_url', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [url]);
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'ATUALIZAR_FAVICON',
        entityType: 'configuracao',
        entityId: 'favicon_url',
        details: `Favicon do navegador atualizado.`,
        metadata: { url }
      });
      res.json({ message: "Favicon atualizado" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao atualizar favicon" });
    }
  });

  // Menu Nodes (Transparency & Legislation Categories)
  app.get("/api/settings/menu_nodes", async (req, res) => {
    const DEFAULT_TRANSPARENCIA = [
      {
        "id": "act",
        "label": "ACORDO DE COOPERAÇÃO TÉCNICA",
        "iconName": "Handshake",
        "type": "years"
      },
      {
        "id": "fin",
        "label": "FINANCEIRA",
        "iconName": "CircleDollarSign",
        "type": "parent",
        "subItems": [
          { "id": "fin_bal", "label": "BALANÇO FINANCEIRO", "iconName": "FileText", "type": "years" },
          { "id": "fin_con", "label": "CONTRATAÇÃO DIRETA", "iconName": "Handshake", "type": "years" },
          { "id": "fin_cta", "label": "CONTRATOS E ADITIVOS", "iconName": "FileSignature", "type": "years" },
          {
            "id": "fin_cos",
            "label": "COSLIC",
            "iconName": "ClipboardList",
            "type": "parent",
            "subItems": [
              { "id": "cos_avi", "label": "AVISO", "iconName": "FileText", "type": "years" },
              { "id": "cos_com", "label": "COMUNICADO", "iconName": "FileText", "type": "years" },
              { "id": "cos_dis", "label": "DISPENSA", "iconName": "FileText", "type": "years" },
              { "id": "cos_edi", "label": "EDITAIS", "iconName": "FileText", "type": "years" },
              { "id": "cos_ine", "label": "INEXIGIBILIDADE", "iconName": "FileText", "type": "years" },
              { "id": "cos_res", "label": "RESULTADO", "iconName": "FileText", "type": "years" },
              { "id": "cos_sin", "label": "SÍNTESE", "iconName": "FileText", "type": "years" },
              { "id": "cos_ata", "label": "ATA DE REGISTRO DE PREÇOS", "iconName": "FileText", "type": "years" }
            ]
          },
          { "id": "fin_pca", "label": "PLANO DE CONTRATAÇÃO ANUAL – PCA", "iconName": "Calendar", "type": "years" }
        ]
      },
      {
        "id": "fun",
        "label": "FUNDIÁRIA",
        "iconName": "Map",
        "type": "parent",
        "subItems": [
          { "id": "fun_imo", "label": "IMÓVEIS", "iconName": "Home", "type": "years" },
          { "id": "fun_reg", "label": "REGULARIZADOS", "iconName": "FileSignature", "type": "years" },
          { "id": "fun_not", "label": "NOTIFICAÇÕES", "iconName": "Rss", "type": "years" },
          { "id": "fun_req", "label": "REQUERIMENTO DE REGULARIZAÇÃO", "iconName": "ClipboardList", "type": "years" }
        ]
      },
      {
        "id": "pes",
        "label": "DE PESSOAS",
        "iconName": "Users",
        "type": "parent",
        "subItems": [
          { "id": "pes_con", "label": "CONCURSOS E SELEÇÕES", "iconName": "UsersRound", "type": "years" },
          { "id": "pes_dia", "label": "DIÁRIAS", "iconName": "CircleDollarSign", "type": "years" },
          { "id": "pes_est", "label": "ESTAGIÁRIOS", "iconName": "UserRound", "type": "months" },
          { "id": "pes_fol", "label": "FOLHA DE PAGAMENTO", "iconName": "FileText", "type": "months" },
          { "id": "pes_ter", "label": "TERCEIRIZADOS", "iconName": "Handshake", "type": "months" }
        ]
      }
    ];

    const DEFAULT_LEGISLACAO = [
      {
        "id": "leg_adm",
        "label": "ADMINISTRATIVA",
        "iconName": "Scale",
        "type": "years"
      },
      {
        "id": "leg_fun",
        "label": "FUNDIÁRIA",
        "iconName": "FileText",
        "type": "parent",
        "subItems": [
          { "id": "leg_fun_rur", "label": "RURAL", "iconName": "ShieldCheck", "type": "years" },
          { "id": "leg_fun_urb", "label": "URBANA", "iconName": "ShieldAlert", "type": "years" }
        ]
      },
      {
        "id": "leg_mod",
        "label": "MODELOS DE REQUERIMENTOS",
        "iconName": "FileSignature",
        "type": "years"
      }
    ];

    const DEFAULT_YEARS = ["2022", "2023", "2024", "2025", "2026"];

    try {
      const { rows } = await pool.query("SELECT key, value FROM settings WHERE key IN ('transparencia_nodes', 'legislacao_nodes', 'available_years')");
      let dbTransparencia = null;
      let dbLegislacao = null;
      let dbYears = null;

      rows.forEach(row => {
        if (row.key === 'transparencia_nodes') {
          try {
            dbTransparencia = JSON.parse(row.value);
          } catch (e) {
            dbTransparencia = null;
          }
        } else if (row.key === 'legislacao_nodes') {
          try {
            dbLegislacao = JSON.parse(row.value);
          } catch (e) {
            dbLegislacao = null;
          }
        } else if (row.key === 'available_years') {
          try {
            dbYears = JSON.parse(row.value);
          } catch (e) {
            dbYears = null;
          }
        }
      });

      const finalTransparencia = dbTransparencia || DEFAULT_TRANSPARENCIA;
      const finalLegislacao = dbLegislacao || DEFAULT_LEGISLACAO;
      const finalYears = dbYears || DEFAULT_YEARS;

      // Seed them in DB if not present so any client/incognito can read them
      if (!dbTransparencia) {
        await pool.query("INSERT INTO settings (key, value) VALUES ('transparencia_nodes', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [JSON.stringify(DEFAULT_TRANSPARENCIA)]);
      }
      if (!dbLegislacao) {
        await pool.query("INSERT INTO settings (key, value) VALUES ('legislacao_nodes', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [JSON.stringify(DEFAULT_LEGISLACAO)]);
      }
      if (!dbYears) {
        await pool.query("INSERT INTO settings (key, value) VALUES ('available_years', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [JSON.stringify(DEFAULT_YEARS)]);
      }

      res.json({
        transparencia: finalTransparencia,
        legislacao: finalLegislacao,
        years: finalYears
      });
    } catch (err) {
      console.error("Erro ao buscar categorias do menu:", err);
      res.status(500).json({ message: "Erro ao buscar categorias do menu" });
    }
  });

  app.post("/api/settings/menu_nodes", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { transparencia, legislacao, years } = req.body;
    try {
      if (transparencia) {
        await pool.query("INSERT INTO settings (key, value) VALUES ('transparencia_nodes', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [JSON.stringify(transparencia)]);
      }
      if (legislacao) {
        await pool.query("INSERT INTO settings (key, value) VALUES ('legislacao_nodes', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [JSON.stringify(legislacao)]);
      }
      if (years) {
        await pool.query("INSERT INTO settings (key, value) VALUES ('available_years', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [JSON.stringify(years)]);
      }
      const changedSections = [
        transparencia ? 'Transparência' : null,
        legislacao ? 'Legislação' : null,
        years ? 'Anos disponíveis' : null
      ].filter(Boolean).join(', ');
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'ATUALIZAR_MENUS',
        entityType: 'configuracao',
        entityId: 'menu_nodes',
        details: `Estrutura de categorias/anos do portal atualizada (${changedSections || 'geral'}).`,
        metadata: { sections: changedSections, yearsCount: Array.isArray(years) ? years.length : undefined }
      });
      res.json({ message: "Categorias do menu atualizadas com sucesso" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao atualizar categorias do menu" });
    }
  });

  // Presidencia
  app.get("/api/presidencia", async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT * FROM presidencia WHERE id = 1");
      res.json(rows[0]);
    } catch (err) {
      res.status(500).json({ message: "Erro ao buscar informações da presidência" });
    }
  });

  app.post("/api/presidencia", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { name, photo_url, biography } = req.body;
    try {
      await pool.query(
        "UPDATE presidencia SET name = $1, photo_url = $2, biography = $3, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
        [name, photo_url, biography]
      );
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'ATUALIZAR_PRESIDENCIA',
        entityType: 'institucional',
        entityId: 1,
        details: `Informações da Presidência atualizadas: ${name}.`,
        metadata: { name, photo_url }
      });
      res.json({ message: "Informações da presidência atualizadas" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao atualizar informações da presidência" });
    }
  });

  // Diretorias
  app.get("/api/diretorias", async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT * FROM diretorias ORDER BY id ASC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ message: "Erro ao buscar diretorias" });
    }
  });

  app.post("/api/diretorias", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { name, director_name, photo_url } = req.body;
    try {
      const { rows } = await pool.query(
        "INSERT INTO diretorias (name, director_name, photo_url) VALUES ($1, $2, $3) RETURNING id",
        [name, director_name, photo_url]
      );
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'ADICIONAR_DIRETORIA',
        entityType: 'institucional',
        entityId: rows[0]?.id ?? null,
        details: `Diretoria adicionada: "${name}" (Diretor(a): ${director_name}).`,
        metadata: { name, director_name }
      });
      res.json({ message: "Diretoria adicionada com sucesso" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao adicionar diretoria" });
    }
  });

  app.delete("/api/diretorias/:id", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    try {
      const { rows: prevRows } = await pool.query("SELECT name, director_name FROM diretorias WHERE id = $1", [req.params.id]);
      const target = prevRows[0];
      await pool.query("DELETE FROM diretorias WHERE id = $1", [req.params.id]);
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'EXCLUIR_DIRETORIA',
        entityType: 'institucional',
        entityId: req.params.id,
        details: `Diretoria removida: "${target?.name || `ID ${req.params.id}`}" (${target?.director_name || ''}).`,
        metadata: target || undefined
      });
      res.json({ message: "Diretoria removida com sucesso" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao remover diretoria" });
    }
  });

  // Galeria de Presidentes
  app.get("/api/galeria", async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT * FROM galeria_presidentes ORDER BY created_at DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ message: "Erro ao buscar galeria" });
    }
  });

  app.post("/api/galeria", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { name, photo_url, period } = req.body;
    try {
      const { rows } = await pool.query(
        "INSERT INTO galeria_presidentes (name, photo_url, period) VALUES ($1, $2, $3) RETURNING id",
        [name, photo_url, period]
      );
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'ADICIONAR_GALERIA',
        entityType: 'institucional',
        entityId: rows[0]?.id ?? null,
        details: `Ex-Presidente adicionado à galeria: "${name}" (Período: ${period}).`,
        metadata: { name, period }
      });
      res.json({ message: "Presidente adicionado à galeria" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao adicionar à galeria" });
    }
  });

  app.delete("/api/galeria/:id", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    try {
      const { rows: prevRows } = await pool.query("SELECT name, period FROM galeria_presidentes WHERE id = $1", [req.params.id]);
      const target = prevRows[0];
      await pool.query("DELETE FROM galeria_presidentes WHERE id = $1", [req.params.id]);
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'EXCLUIR_GALERIA',
        entityType: 'institucional',
        entityId: req.params.id,
        details: `Ex-Presidente removido da galeria: "${target?.name || `ID ${req.params.id}`}".`,
        metadata: target || undefined
      });
      res.json({ message: "Presidente removido da galeria" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao remover da galeria" });
    }
  });

  app.post("/api/upload", authenticateToken, upload.single("file") as any, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    if (!req.file) return res.status(400).json({ message: "Nenhum arquivo enviado" });
    const fileUrl = `/uploads/${req.file.filename}`;
    await recordAuditLog({
      req,
      userId: req.user.id,
      userEmail: req.user.email,
      userRole: req.user.role,
      action: 'UPLOAD_ARQUIVO',
      entityType: 'arquivo',
      entityId: req.file.filename,
      details: `Arquivo enviado: "${req.file.originalname}" (${(req.file.size / 1024).toFixed(1)} KB).`,
      metadata: { originalName: req.file.originalname, mimeType: req.file.mimetype, size: req.file.size, url: fileUrl }
    });
    res.json({ url: fileUrl });
  });

  app.get("/api/news", async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT * FROM news ORDER BY created_at DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ message: "Erro ao buscar notícias" });
    }
  });

  app.post("/api/news", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { title, content, category, image_url } = req.body;
    try {
      const { rows } = await pool.query(
        "INSERT INTO news (title, content, category, image_url, author_id) VALUES ($1, $2, $3, $4, $5) RETURNING id",
        [title, content, category, image_url, req.user.id]
      );
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'PUBLICAR_NOTICIA',
        entityType: 'noticia',
        entityId: rows[0].id,
        details: `Notícia publicada: "${title}" (Categoria: ${category}).`,
        metadata: { title, category, image_url }
      });
      res.json({ id: rows[0].id });
    } catch (error) {
      res.status(500).json({ message: "Erro ao publicar notícia" });
    }
  });

  app.delete("/api/news/:id", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { id } = req.params;
    try {
      const { rows: prevRows } = await pool.query("SELECT title, category FROM news WHERE id = $1", [id]);
      const target = prevRows[0];
      await pool.query("DELETE FROM news WHERE id = $1", [id]);
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'EXCLUIR_NOTICIA',
        entityType: 'noticia',
        entityId: id,
        details: `Notícia excluída: "${target?.title || `ID ${id}`}" (Categoria: ${target?.category || '?'}).`,
        metadata: target || undefined
      });
      res.json({ message: "Notícia removida" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao remover notícia" });
    }
  });

  app.put("/api/news/:id", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { id } = req.params;
    const { title, content, category, image_url } = req.body;
    try {
      await pool.query(
        "UPDATE news SET title = $1, content = $2, category = $3, image_url = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5",
        [title, content, category, image_url, id]
      );
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'EDITAR_NOTICIA',
        entityType: 'noticia',
        entityId: id,
        details: `Notícia editada (ID ${id}): "${title}" (Categoria: ${category}).`,
        metadata: { title, category, image_url }
      });
      res.json({ message: "Notícia atualizada" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao atualizar notícia" });
    }
  });

  // Diagnostic Endpoint
  app.get("/api/diagnostic", async (req, res) => {
    try {
      const { rows: docs } = await pool.query("SELECT id, name, category, year, month, url FROM documents ORDER BY id DESC LIMIT 50");
      const { rows: settings } = await pool.query("SELECT key, value FROM settings WHERE key IN ('transparencia_nodes', 'legislacao_nodes')");
      res.json({
        documents: docs,
        settings: settings.map(row => {
          try {
            return { key: row.key, value: JSON.parse(row.value) };
          } catch(e) {
            return { key: row.key, error: e };
          }
        })
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Documents Routes
  app.get("/api/documents", async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT * FROM documents ORDER BY upload_date DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ message: "Erro ao buscar documentos" });
    }
  });

  // AI Chat Route
  app.post("/api/ai/chat", async (req, res) => {
    const { query, context } = req.body;
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ message: "OpenAI API Key não configurada no servidor." });
    }

    try {
      const openai = new OpenAI({ apiKey });

      // Build context string similarly to the client-side service
      const newsText = context.news
        ? context.news.map((n: any) => `Notícia (${n.category}): ${n.title}\n${n.content}`).slice(0, 5).join('\n\n')
        : '';

      const presidenciaText = context.presidencia 
        ? `Presidência: ${context.presidencia.name}\n${context.presidencia.biography}`
        : '';
      
      const diretoriasText = context.diretorias
        ? context.diretorias.map((d: any) => `Diretoria: ${d.name} - Diretor: ${d.director_name}`).join('\n')
        : '';

      const galeriaText = context.galeria
        ? context.galeria.map((p: any) => `Ex-Presidente: ${p.name} (${p.period})`).join('\n')
        : '';

      const docsSummary = context.documents
        ? context.documents.map((d: any) => `- ${d.name} (${d.category}, ${d.year}${d.month ? `, ${d.month}` : ''})`).slice(0, 20).join('\n')
        : '';

      const systemInstruction = `
        Você é o Assistente Virtual do ITERAIMA (Instituto de Terras e Colonização de Roraima).
        Sua missão é ajudar os cidadãos com informações sobre o instituto, notícias, transparência e documentos.
        
        --- INFORMAÇÕES INSTITUCIONAIS ---
        ${presidenciaText}
        ${diretoriasText}
        ${galeriaText}
        
        --- NOTÍCIAS RECENTES ---
        ${newsText}
        
        --- LISTA DE DOCUMENTOS NO PORTAL DA TRANSPARÊNCIA ---
        ${docsSummary}
        
        --- INSTRUÇÕES ---
        1. Responda de forma clara, educada e profissional.
        2. Se a pergunta for sobre um documento que não está na lista, informe que ele pode não estar disponível digitalmente ainda.
        3. Se você não souber a resposta, direcione o usuário para: protoiteraima@gmail.com ou (95) 98408-0403.
        4. Use Markdown para formatar suas respostas.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: query }
        ],
        temperature: 0.7,
      });

      res.json({ text: response.choices[0].message.content });
    } catch (error) {
      console.error('Error in AI chat route:', error);
      res.status(500).json({ message: "Erro ao processar solicitação de IA" });
    }
  });

  app.post("/api/documents", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { name, category, year, month, url } = req.body;
    try {
      const { rows } = await pool.query(
        "INSERT INTO documents (name, category, year, month, url, author_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
        [name, category, year, month, url, req.user.id]
      );
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'ENVIAR_DOCUMENTO',
        entityType: 'documento',
        entityId: rows[0].id,
        details: `Documento adicionado: "${name}" (${category} • ${year}${month ? `/${month}` : ''}).`,
        metadata: { name, category, year, month, url }
      });
      res.json({ id: rows[0].id });
    } catch (error) {
      res.status(500).json({ message: "Erro ao enviar documento" });
    }
  });

  app.delete("/api/documents/:id", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    try {
      const { rows: prevRows } = await pool.query("SELECT name, category, year, month FROM documents WHERE id = $1", [req.params.id]);
      const target = prevRows[0];
      await pool.query("DELETE FROM documents WHERE id = $1", [req.params.id]);
      await recordAuditLog({
        req,
        userId: req.user.id,
        userEmail: req.user.email,
        userRole: req.user.role,
        action: 'EXCLUIR_DOCUMENTO',
        entityType: 'documento',
        entityId: req.params.id,
        details: `Documento excluído: "${target?.name || `ID ${req.params.id}`}" (${target?.category || '?'} • ${target?.year || '?'}${target?.month ? `/${target.month}` : ''}).`,
        metadata: target || undefined
      });
      res.json({ message: "Documento removido com sucesso" });
    } catch (err) {
      res.status(500).json({ message: "Erro ao remover documento" });
    }
  });

  // ==========================================
  // INTEGRAÇÃO REGULARIZA (INDICADORES DE TITULAÇÃO)
  // ==========================================

  interface IndicadoresRecord {
    id: number;
    versao: number;
    fonte: string;
    gerado_em: string | null;
    recebido_em: string | null;
    titulos_urbanos_entregues: number;
    titulos_rurais_entregues: number;
    autorizacoes_ocupacao_entregues: number;
    termos_ocupacao_entregues: number;
    total_entregues: number;
    raw_data?: any;
    status?: string;
  }

  let latestIndicadoresCache: IndicadoresRecord = {
    id: 1,
    versao: 1,
    fonte: "REGULARIZA",
    gerado_em: new Date().toISOString(),
    recebido_em: new Date().toISOString(),
    titulos_urbanos_entregues: 2840,
    titulos_rurais_entregues: 6120,
    autorizacoes_ocupacao_entregues: 1450,
    termos_ocupacao_entregues: 930,
    total_entregues: 11340,
    status: "ativo"
  };
  let indicadoresHistoryCache: IndicadoresRecord[] = [latestIndicadoresCache];

  /**
   * Rota privada para receber do sistema interno REGULARIZA:
   * POST /api/integracoes/regulariza/indicadores
   * Headers obrigatórios:
   *   - X-Regulariza-Timestamp
   *   - X-Regulariza-Signature: sha256=<hex_digest>
   * Assinatura: HMAC-SHA256(timestamp + "." + rawBody, secret)
   */
  app.post("/api/integracoes/regulariza/indicadores", async (req: any, res) => {
    try {
      const timestampHeader = (req.header('x-regulariza-timestamp') || req.header('X-Regulariza-Timestamp') || '').trim();
      const signatureHeader = (req.header('x-regulariza-signature') || req.header('X-Regulariza-Signature') || '').trim();

      if (!timestampHeader) {
        return res.status(400).json({
          error: "Header X-Regulariza-Timestamp ausente",
          mensagem: "É obrigatório enviar o header X-Regulariza-Timestamp com a data/hora da requisição."
        });
      }

      if (!signatureHeader) {
        return res.status(401).json({
          error: "Header X-Regulariza-Signature ausente",
          mensagem: "É obrigatório enviar o header X-Regulariza-Signature no formato sha256=<assinatura_hmac>."
        });
      }

      // Validar timestamp (recusar se diferença superior a 5 minutos)
      let requestTimeMs: number;
      if (/^\d+$/.test(timestampHeader)) {
        const num = parseInt(timestampHeader, 10);
        requestTimeMs = num > 1e11 ? num : num * 1000;
      } else {
        requestTimeMs = Date.parse(timestampHeader);
      }

      if (isNaN(requestTimeMs)) {
        return res.status(400).json({
          error: "Header X-Regulariza-Timestamp com formato inválido",
          detalhes: "Use formato ISO-8601 (ex: 2026-09-30T10:30:00-04:00) ou Unix Epoch em milissegundos."
        });
      }

      const diffMs = Math.abs(Date.now() - requestTimeMs);
      const FIVE_MINUTES_MS = 5 * 60 * 1000;
      if (diffMs > FIVE_MINUTES_MS) {
        return res.status(401).json({
          error: "Timestamp fora da janela permitida",
          mensagem: "Requisição expirada. A diferença de timestamp é superior a 5 minutos.",
          diferenca_segundos: Math.round(diffMs / 1000),
          limite_segundos: 300
        });
      }

      // Obter o corpo exato da requisição para cálculo do HMAC
      const rawBody = req.rawBody !== undefined 
        ? req.rawBody 
        : (typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {}));

      // Extrair a assinatura recebida (aceita com ou sem prefixo 'sha256=')
      let receivedSignature = signatureHeader;
      if (receivedSignature.toLowerCase().startsWith('sha256=')) {
        receivedSignature = receivedSignature.substring(7).trim();
      }

      // Chave secreta configurada no .env
      const secret = process.env.REGULARIZA_WEBHOOK_SECRET || "c29d6092b3a0e5f41961e0bb51a94e82b7cf4f5d81bca6e17424ad9938c11e35";

      // Recalcular HMAC SHA-256 usando timestamp + "." + corpo_json_exato
      const payloadToSign = `${timestampHeader}.${rawBody}`;
      const expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(payloadToSign)
        .digest("hex");

      // Comparação timing-safe para evitar timing attacks
      let signaturesMatch = false;
      try {
        const bufA = Buffer.from(receivedSignature.toLowerCase(), "hex");
        const bufB = Buffer.from(expectedSignature.toLowerCase(), "hex");
        if (bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)) {
          signaturesMatch = true;
        }
      } catch {
        signaturesMatch = false;
      }

      if (!signaturesMatch) {
        console.warn(`[REGULARIZA] Falha de assinatura HMAC. Enviada: ${receivedSignature.substring(0, 10)}...`);
        return res.status(401).json({
          error: "Assinatura HMAC SHA-256 inválida",
          mensagem: "A assinatura fornecida em X-Regulariza-Signature não confere com a chave secreta."
        });
      }

      // Fazer o parse do JSON do payload
      let parsedData = req.parsedBody;
      if (!parsedData) {
        try {
          parsedData = typeof req.body === 'object' && req.body !== null ? req.body : JSON.parse(rawBody);
        } catch {
          return res.status(400).json({ error: "Corpo da requisição não é um JSON válido" });
        }
      }

      const {
        versao = 1,
        fonte = "REGULARIZA",
        gerado_em,
        titulos_urbanos_entregues = 0,
        titulos_rurais_entregues = 0,
        autorizacoes_ocupacao_entregues = 0,
        termos_ocupacao_entregues = 0,
        total_entregues
      } = parsedData;

      const numUrbanos = Number(titulos_urbanos_entregues) || 0;
      const numRurais = Number(titulos_rurais_entregues) || 0;
      const numAutorizacoes = Number(autorizacoes_ocupacao_entregues) || 0;
      const numTermos = Number(termos_ocupacao_entregues) || 0;
      const numTotal = total_entregues !== undefined
        ? (Number(total_entregues) || 0)
        : (numUrbanos + numRurais + numAutorizacoes + numTermos);

      let geradoEmDate = new Date();
      if (gerado_em) {
        const d = new Date(gerado_em);
        if (!isNaN(d.getTime())) geradoEmDate = d;
      }

      // Gravar no PostgreSQL o resumo recebido com gerado_em e recebido_em
      let saved: any = null;
      try {
        const { rows } = await pool.query(
          `INSERT INTO indicadores_titulacao (
            versao, fonte, gerado_em, recebido_em,
            titulos_urbanos_entregues, titulos_rurais_entregues,
            autorizacoes_ocupacao_entregues, termos_ocupacao_entregues,
            total_entregues, raw_data
          ) VALUES ($1, $2, $3, CURRENT_TIMESTAMP, $4, $5, $6, $7, $8, $9)
          RETURNING *`,
          [
            versao,
            fonte,
            geradoEmDate,
            numUrbanos,
            numRurais,
            numAutorizacoes,
            numTermos,
            numTotal,
            JSON.stringify(parsedData)
          ]
        );
        saved = rows[0];
      } catch (dbErr: any) {
        console.warn("[REGULARIZA] Aviso ao gravar no PostgreSQL:", dbErr.message);
      }

      if (!saved) {
        saved = {
          id: (indicadoresHistoryCache[0]?.id || 0) + 1,
          versao,
          fonte,
          gerado_em: geradoEmDate.toISOString(),
          recebido_em: new Date().toISOString(),
          titulos_urbanos_entregues: numUrbanos,
          titulos_rurais_entregues: numRurais,
          autorizacoes_ocupacao_entregues: numAutorizacoes,
          termos_ocupacao_entregues: numTermos,
          total_entregues: numTotal
        };
      }

      latestIndicadoresCache = {
        id: saved.id,
        versao: Number(saved.versao) || 1,
        fonte: saved.fonte || "REGULARIZA",
        gerado_em: saved.gerado_em ? new Date(saved.gerado_em).toISOString() : null,
        recebido_em: saved.recebido_em ? new Date(saved.recebido_em).toISOString() : new Date().toISOString(),
        titulos_urbanos_entregues: Number(saved.titulos_urbanos_entregues) || 0,
        titulos_rurais_entregues: Number(saved.titulos_rurais_entregues) || 0,
        autorizacoes_ocupacao_entregues: Number(saved.autorizacoes_ocupacao_entregues) || 0,
        termos_ocupacao_entregues: Number(saved.termos_ocupacao_entregues) || 0,
        total_entregues: Number(saved.total_entregues) || 0,
        status: "ativo"
      };
      indicadoresHistoryCache = [latestIndicadoresCache, ...indicadoresHistoryCache.filter(h => h.id !== latestIndicadoresCache.id).slice(0, 9)];

      console.log(`[REGULARIZA] Novos indicadores validados e gravados com sucesso. ID: ${saved.id}`);

      await recordAuditLog({
        req,
        userId: null,
        userEmail: 'sistema@regulariza.rr.gov.br',
        userRole: 'integracao',
        action: 'WEBHOOK_REGULARIZA',
        entityType: 'regulariza',
        entityId: saved.id,
        details: `Indicadores recebidos via webhook REGULARIZA (Total emitido: ${saved.total_entregues}).`,
        metadata: {
          urbanos: saved.titulos_urbanos_entregues,
          rurais: saved.titulos_rurais_entregues,
          autorizacoes: saved.autorizacoes_ocupacao_entregues,
          termos: saved.termos_ocupacao_entregues,
          total: saved.total_entregues
        }
      });

      return res.status(200).json({
        sucesso: true,
        mensagem: "Indicadores validados e armazenados com sucesso.",
        id: saved.id,
        gerado_em: saved.gerado_em,
        recebido_em: saved.recebido_em,
        total_entregues: saved.total_entregues
      });
    } catch (error: any) {
      console.error("[REGULARIZA] Erro no processamento do webhook:", error);
      return res.status(500).json({
        error: "Erro interno no servidor ao processar indicadores",
        detalhes: error.message
      });
    }
  });

  /**
   * Rota pública somente de leitura:
   * GET /api/indicadores-titulacao
   */
  app.get("/api/indicadores-titulacao", async (_req, res) => {
    try {
      const { rows } = await pool.query(
        "SELECT * FROM indicadores_titulacao ORDER BY recebido_em DESC, id DESC LIMIT 1"
      );

      if (rows && rows.length > 0) {
        const item = rows[0];
        return res.json({
          id: item.id,
          versao: item.versao,
          fonte: item.fonte,
          gerado_em: item.gerado_em,
          recebido_em: item.recebido_em,
          titulos_urbanos_entregues: Number(item.titulos_urbanos_entregues) || 0,
          titulos_rurais_entregues: Number(item.titulos_rurais_entregues) || 0,
          autorizacoes_ocupacao_entregues: Number(item.autorizacoes_ocupacao_entregues) || 0,
          termos_ocupacao_entregues: Number(item.termos_ocupacao_entregues) || 0,
          total_entregues: Number(item.total_entregues) || 0,
          status: "ativo"
        });
      }
    } catch (err: any) {
      // Falha de banco usa o cache em memória
    }

    return res.json(latestIndicadoresCache);
  });

  /**
   * Rotas administrativas para acompanhar e simular o webhook REGULARIZA
   */
  app.get("/api/admin/regulariza/status", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const secret = process.env.REGULARIZA_WEBHOOK_SECRET || "c29d6092b3a0e5f41961e0bb51a94e82b7cf4f5d81bca6e17424ad9938c11e35";
    
    let history: any[] = [];
    try {
      const { rows } = await pool.query(
        "SELECT id, versao, fonte, gerado_em, recebido_em, titulos_urbanos_entregues, titulos_rurais_entregues, autorizacoes_ocupacao_entregues, termos_ocupacao_entregues, total_entregues FROM indicadores_titulacao ORDER BY recebido_em DESC, id DESC LIMIT 5"
      );
      if (rows && rows.length > 0) {
        history = rows;
      }
    } catch (err: any) {
      history = indicadoresHistoryCache;
    }

    if (history.length === 0) {
      history = indicadoresHistoryCache;
    }

    res.json({
      configured: true,
      webhookUrl: "/api/integracoes/regulariza/indicadores",
      secretConfigured: !!secret,
      maskedSecret: secret.substring(0, 8) + "..." + secret.substring(secret.length - 8),
      fullSecret: req.user.role === 'admin' ? secret : undefined,
      history
    });
  });

  app.post("/api/admin/regulariza/simulate", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') return res.sendStatus(403);
    const { 
      titulos_urbanos_entregues = 2840,
      titulos_rurais_entregues = 6120,
      autorizacoes_ocupacao_entregues = 1450,
      termos_ocupacao_entregues = 930,
      total_entregues
    } = req.body;

    const payload = {
      versao: 1,
      fonte: "REGULARIZA",
      gerado_em: new Date().toISOString(),
      titulos_urbanos_entregues: Number(titulos_urbanos_entregues) || 0,
      titulos_rurais_entregues: Number(titulos_rurais_entregues) || 0,
      autorizacoes_ocupacao_entregues: Number(autorizacoes_ocupacao_entregues) || 0,
      termos_ocupacao_entregues: Number(termos_ocupacao_entregues) || 0,
      total_entregues: total_entregues !== undefined ? Number(total_entregues) : (Number(titulos_urbanos_entregues) + Number(titulos_rurais_entregues) + Number(autorizacoes_ocupacao_entregues) + Number(termos_ocupacao_entregues))
    };

    let savedRow: any = null;
    try {
      const { rows } = await pool.query(
        `INSERT INTO indicadores_titulacao (
          versao, fonte, gerado_em, recebido_em,
          titulos_urbanos_entregues, titulos_rurais_entregues,
          autorizacoes_ocupacao_entregues, termos_ocupacao_entregues,
          total_entregues, raw_data
        ) VALUES ($1, $2, $3, CURRENT_TIMESTAMP, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
        [
          payload.versao,
          payload.fonte,
          new Date(payload.gerado_em),
          payload.titulos_urbanos_entregues,
          payload.titulos_rurais_entregues,
          payload.autorizacoes_ocupacao_entregues,
          payload.termos_ocupacao_entregues,
          payload.total_entregues,
          JSON.stringify(payload)
        ]
      );
      savedRow = rows[0];
    } catch (err: any) {
      // Ignora erro se DB não conectado em dev
    }

    if (!savedRow) {
      savedRow = {
        id: (indicadoresHistoryCache[0]?.id || 0) + 1,
        ...payload,
        recebido_em: new Date().toISOString()
      };
    }

    latestIndicadoresCache = {
      id: savedRow.id,
      versao: Number(savedRow.versao) || 1,
      fonte: savedRow.fonte || "REGULARIZA",
      gerado_em: savedRow.gerado_em ? new Date(savedRow.gerado_em).toISOString() : new Date().toISOString(),
      recebido_em: savedRow.recebido_em ? new Date(savedRow.recebido_em).toISOString() : new Date().toISOString(),
      titulos_urbanos_entregues: Number(savedRow.titulos_urbanos_entregues) || 0,
      titulos_rurais_entregues: Number(savedRow.titulos_rurais_entregues) || 0,
      autorizacoes_ocupacao_entregues: Number(savedRow.autorizacoes_ocupacao_entregues) || 0,
      termos_ocupacao_entregues: Number(savedRow.termos_ocupacao_entregues) || 0,
      total_entregues: Number(savedRow.total_entregues) || 0,
      status: "ativo"
    };
    indicadoresHistoryCache = [latestIndicadoresCache, ...indicadoresHistoryCache.filter(h => h.id !== latestIndicadoresCache.id).slice(0, 9)];

    await recordAuditLog({
      req,
      userId: req.user.id,
      userEmail: req.user.email,
      userRole: req.user.role,
      action: 'SIMULAR_REGULARIZA',
      entityType: 'regulariza',
      entityId: savedRow.id,
      details: `Simulação de indicadores REGULARIZA executada manualmente (Total: ${payload.total_entregues}).`,
      metadata: payload
    });

    res.json({ message: "Simulação executada com sucesso", registro: savedRow });
  });

  // ==========================================
  // REGISTRO DE LOGS DE AUDITORIA (APENAS ADMIN)
  // ==========================================
  app.get("/api/admin/logs", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const entityType = typeof req.query.entityType === 'string' ? req.query.entityType.trim() : '';
    const userEmail = typeof req.query.userEmail === 'string' ? req.query.userEmail.trim() : '';
    const action = typeof req.query.action === 'string' ? req.query.action.trim() : '';
    const dateFrom = typeof req.query.dateFrom === 'string' ? req.query.dateFrom.trim() : '';
    const dateTo = typeof req.query.dateTo === 'string' ? req.query.dateTo.trim() : '';
    const limit = Math.min(Math.max(parseInt(String(req.query.limit || '50'), 10) || 50, 1), 200);
    const offset = Math.max(parseInt(String(req.query.offset || '0'), 10) || 0, 0);

    try {
      const conditions: string[] = [];
      const params: any[] = [];
      let idx = 1;

      if (search) {
        conditions.push(`(user_email ILIKE $${idx} OR action ILIKE $${idx} OR details ILIKE $${idx} OR entity_type ILIKE $${idx} OR COALESCE(ip_address, '') ILIKE $${idx})`);
        params.push(`%${search}%`);
        idx++;
      }
      if (entityType && entityType !== 'ALL') {
        conditions.push(`entity_type = $${idx}`);
        params.push(entityType);
        idx++;
      }
      if (userEmail && userEmail !== 'ALL') {
        conditions.push(`user_email = $${idx}`);
        params.push(userEmail);
        idx++;
      }
      if (action && action !== 'ALL') {
        conditions.push(`action = $${idx}`);
        params.push(action);
        idx++;
      }
      if (dateFrom) {
        conditions.push(`created_at >= $${idx}::timestamptz`);
        params.push(`${dateFrom}T00:00:00`);
        idx++;
      }
      if (dateTo) {
        conditions.push(`created_at <= $${idx}::timestamptz`);
        params.push(`${dateTo}T23:59:59.999`);
        idx++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const countRes = await pool.query(`SELECT COUNT(*)::int AS total FROM audit_logs ${whereClause}`, params);
      const total = countRes.rows[0]?.total || 0;

      const logsRes = await pool.query(
        `SELECT id, user_id, user_email, user_role, action, entity_type, entity_id, details, metadata, ip_address, user_agent, created_at
         FROM audit_logs
         ${whereClause}
         ORDER BY created_at DESC, id DESC
         LIMIT $${idx} OFFSET $${idx + 1}`,
        [...params, limit, offset]
      );

      const statsRes = await pool.query(`
        SELECT
          COUNT(*)::int AS total_logs,
          COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE)::int AS today_logs,
          COUNT(DISTINCT user_email)::int AS unique_users
        FROM audit_logs
      `);

      const distinctUsersRes = await pool.query(`SELECT DISTINCT user_email FROM audit_logs ORDER BY user_email ASC LIMIT 100`);
      const distinctActionsRes = await pool.query(`SELECT DISTINCT action FROM audit_logs ORDER BY action ASC LIMIT 100`);

      return res.json({
        logs: logsRes.rows,
        total,
        stats: {
          totalLogs: statsRes.rows[0]?.total_logs || 0,
          todayLogs: statsRes.rows[0]?.today_logs || 0,
          uniqueUsers: statsRes.rows[0]?.unique_users || 0
        },
        filters: {
          users: distinctUsersRes.rows.map((r: any) => r.user_email),
          actions: distinctActionsRes.rows.map((r: any) => r.action)
        }
      });
    } catch (err) {
      // Fallback em memória caso o PostgreSQL não esteja ativo no ambiente
      const filtered = auditLogsFallback.filter((item) => {
        if (search) {
          const s = search.toLowerCase();
          const hit =
            item.user_email.toLowerCase().includes(s) ||
            item.action.toLowerCase().includes(s) ||
            item.details.toLowerCase().includes(s) ||
            item.entity_type.toLowerCase().includes(s) ||
            (item.ip_address || '').toLowerCase().includes(s);
          if (!hit) return false;
        }
        if (entityType && entityType !== 'ALL' && item.entity_type !== entityType) return false;
        if (userEmail && userEmail !== 'ALL' && item.user_email !== userEmail) return false;
        if (action && action !== 'ALL' && item.action !== action) return false;
        if (dateFrom && new Date(item.created_at) < new Date(`${dateFrom}T00:00:00`)) return false;
        if (dateTo && new Date(item.created_at) > new Date(`${dateTo}T23:59:59.999`)) return false;
        return true;
      });

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      return res.json({
        logs: filtered.slice(offset, offset + limit),
        total: filtered.length,
        stats: {
          totalLogs: auditLogsFallback.length,
          todayLogs: auditLogsFallback.filter((l) => new Date(l.created_at) >= todayStart).length,
          uniqueUsers: new Set(auditLogsFallback.map((l) => l.user_email)).size
        },
        filters: {
          users: Array.from(new Set(auditLogsFallback.map((l) => l.user_email))).sort(),
          actions: Array.from(new Set(auditLogsFallback.map((l) => l.action))).sort()
        }
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
