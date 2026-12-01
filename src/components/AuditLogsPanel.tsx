import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity,
  Search,
  RefreshCw,
  Download,
  Filter,
  Clock,
  User as UserIcon,
  Shield,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Globe,
  Monitor,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { api, AuditLog, AuditLogsResponse } from '../api';

const ENTITY_LABELS: Record<string, string> = {
  ALL: 'Todos os Módulos',
  auth: 'Autenticação / Acesso',
  noticia: 'Notícias',
  documento: 'Documentos',
  usuario: 'Usuários e Permissões',
  configuracao: 'Configurações do Portal',
  institucional: 'Institucional',
  arquivo: 'Arquivos / Uploads',
  regulariza: 'Integração REGULARIZA'
};

const ACTION_LABELS: Record<string, string> = {
  LOGIN: 'Login Realizado',
  LOGIN_FALHA: 'Falha de Login',
  LOGIN_BLOQUEADO: 'Login Bloqueado',
  LOGOUT: 'Logout / Saída',
  CADASTRO_USUARIO: 'Novo Cadastro',
  ALTERAR_PERMISSAO_USUARIO: 'Permissão Alterada',
  REMOVER_USUARIO: 'Usuário Removido',
  ALTERAR_SENHA: 'Senha Alterada',
  PUBLICAR_NOTICIA: 'Notícia Publicada',
  EDITAR_NOTICIA: 'Notícia Editada',
  EXCLUIR_NOTICIA: 'Notícia Excluída',
  ENVIAR_DOCUMENTO: 'Documento Enviado',
  EXCLUIR_DOCUMENTO: 'Documento Excluído',
  UPLOAD_ARQUIVO: 'Upload de Arquivo',
  ATUALIZAR_CAPA: 'Capa Atualizada',
  ATUALIZAR_LOGO: 'Logo Atualizado',
  ATUALIZAR_FAVICON: 'Favicon Atualizado',
  ATUALIZAR_MENUS: 'Menus Atualizados',
  ATUALIZAR_PRESIDENCIA: 'Presidência Atualizada',
  ADICIONAR_DIRETORIA: 'Diretoria Adicionada',
  EXCLUIR_DIRETORIA: 'Diretoria Removida',
  ADICIONAR_GALERIA: 'Galeria Adicionada',
  EXCLUIR_GALERIA: 'Galeria Removida',
  WEBHOOK_REGULARIZA: 'Webhook REGULARIZA',
  SIMULAR_REGULARIZA: 'Simulação REGULARIZA'
};

const getActionBadgeStyle = (action: string) => {
  if (
    action.includes('EXCLUIR') ||
    action.includes('REMOVER') ||
    action.includes('FALHA') ||
    action.includes('BLOQUEADO')
  ) {
    return 'bg-red-50 text-red-700 border-red-200';
  }
  if (
    action.includes('PUBLICAR') ||
    action.includes('ADICIONAR') ||
    action.includes('ENVIAR') ||
    action === 'LOGIN' ||
    action === 'CADASTRO_USUARIO'
  ) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (
    action.includes('EDITAR') ||
    action.includes('ATUALIZAR') ||
    action.includes('ALTERAR')
  ) {
    return 'bg-blue-50 text-blue-700 border-blue-200';
  }
  if (action === 'LOGOUT') {
    return 'bg-slate-100 text-slate-700 border-slate-200';
  }
  return 'bg-amber-50 text-amber-800 border-amber-200';
};

const getRoleBadgeStyle = (role: string | null) => {
  switch (role) {
    case 'admin':
      return 'bg-purple-100 text-purple-700';
    case 'editor':
      return 'bg-blue-100 text-blue-700';
    case 'viewer':
      return 'bg-gray-100 text-gray-700';
    case 'integracao':
      return 'bg-emerald-100 text-emerald-700';
    default:
      return 'bg-amber-100 text-amber-700';
  }
};

const formatRelativeTime = (isoDate: string) => {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSec < 60) return 'agora mesmo';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `há ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  return `há ${diffDays} d`;
};

const sanitizeCsvCell = (val: unknown) => {
  const str = val === null || val === undefined ? '' : String(val);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function AuditLogsPanel() {
  const [data, setData] = useState<AuditLogsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [entityType, setEntityType] = useState('ALL');
  const [userEmail, setUserEmail] = useState('ALL');
  const [action, setAction] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Pagination
  const [page, setPage] = useState(0);
  const pageSize = 30;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchLogs = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.getAuditLogs({
        search: debouncedSearch,
        entityType,
        userEmail,
        action,
        dateFrom,
        dateTo,
        limit: pageSize,
        offset: page * pageSize
      });
      setData(res);
    } catch (err) {
      console.error('Erro ao buscar logs:', err);
      if (!silent) toast.error('Não foi possível carregar o registro de logs.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, entityType, userEmail, action, dateFrom, dateTo, page]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setEntityType('ALL');
    setUserEmail('ALL');
    setAction('ALL');
    setDateFrom('');
    setDateTo('');
    setPage(0);
  };

  const handleExportCsv = async () => {
    try {
      toast.loading('Gerando arquivo CSV de auditoria...', { id: 'csv-export' });
      const exportRes = await api.getAuditLogs({
        search: debouncedSearch,
        entityType,
        userEmail,
        action,
        dateFrom,
        dateTo,
        limit: 200,
        offset: 0
      });

      const headers = ['ID', 'Data/Hora', 'Usuário', 'Perfil', 'Módulo', 'Ação', 'ID do Item', 'Descrição', 'IP'];
      const rows = exportRes.logs.map((log) => [
        sanitizeCsvCell(log.id),
        sanitizeCsvCell(new Date(log.created_at).toLocaleString('pt-BR')),
        sanitizeCsvCell(log.user_email),
        sanitizeCsvCell(log.user_role || ''),
        sanitizeCsvCell(ENTITY_LABELS[log.entity_type] || log.entity_type),
        sanitizeCsvCell(ACTION_LABELS[log.action] || log.action),
        sanitizeCsvCell(log.entity_id || ''),
        sanitizeCsvCell(log.details),
        sanitizeCsvCell(log.ip_address || '')
      ]);

      const csvContent = '\uFEFF' + [headers.map(sanitizeCsvCell).join(';'), ...rows.map((r) => r.join(';'))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `logs-auditoria-iteraima-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Relatório CSV exportado com sucesso!', { id: 'csv-export' });
    } catch {
      toast.error('Erro ao exportar relatório CSV.', { id: 'csv-export' });
    }
  };

  const logs: AuditLog[] = data?.logs || [];
  const total = data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasActiveFilters =
    search !== '' || entityType !== 'ALL' || userEmail !== 'ALL' || action !== 'ALL' || dateFrom !== '' || dateTo !== '';

  return (
    <div className="space-y-6">
      {/* Header + Stats */}
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-primary/5 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-primary/5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-sm shrink-0">
              <Activity className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Auditoria & Rastreabilidade</span>
              <h3 className="text-2xl font-black text-on-surface font-headline leading-none mt-0.5">
                Registro de Logs do Sistema
              </h3>
              <p className="text-xs text-secondary mt-1">
                Acompanhe em tempo real todas as ações realizadas por cada usuário na aplicação
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fetchLogs()}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-primary/10 text-primary font-bold text-xs transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white font-bold text-xs shadow-md shadow-primary/15 transition-all"
            >
              <Download className="w-4 h-4" />
              Exportar CSV
            </button>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-surface-container-low p-4 rounded-2xl border border-primary/5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-white text-primary flex items-center justify-center shadow-sm">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-secondary uppercase tracking-widest block">Total de Eventos</span>
              <span className="text-2xl font-black text-on-surface font-headline">{data?.stats.totalLogs ?? 0}</span>
            </div>
          </div>

          <div className="bg-surface-container-low p-4 rounded-2xl border border-primary/5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-white text-emerald-600 flex items-center justify-center shadow-sm">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-secondary uppercase tracking-widest block">Atividades Hoje</span>
              <span className="text-2xl font-black text-on-surface font-headline">{data?.stats.todayLogs ?? 0}</span>
            </div>
          </div>

          <div className="bg-surface-container-low p-4 rounded-2xl border border-primary/5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-white text-blue-600 flex items-center justify-center shadow-sm">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-secondary uppercase tracking-widest block">Usuários Registrados</span>
              <span className="text-2xl font-black text-on-surface font-headline">{data?.stats.uniqueUsers ?? 0}</span>
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="bg-surface-container-low/70 p-4 md:p-5 rounded-2xl border border-primary/5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
              <Filter className="w-3.5 h-3.5" />
              Filtros de Pesquisa
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="flex items-center gap-1 text-[11px] font-bold text-red-500 hover:underline"
              >
                <X className="w-3.5 h-3.5" />
                Limpar filtros
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Search */}
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-secondary/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por usuário, descrição, ação ou IP..."
                className="w-full bg-white border border-primary/10 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* User filter */}
            <select
              value={userEmail}
              onChange={(e) => {
                setUserEmail(e.target.value);
                setPage(0);
              }}
              className="w-full bg-white border border-primary/10 rounded-xl px-3 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="ALL">Todos os Usuários</option>
              {(data?.filters.users || []).map((email) => (
                <option key={email} value={email}>
                  {email}
                </option>
              ))}
            </select>

            {/* Module filter */}
            <select
              value={entityType}
              onChange={(e) => {
                setEntityType(e.target.value);
                setPage(0);
              }}
              className="w-full bg-white border border-primary/10 rounded-xl px-3 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {Object.entries(ENTITY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>

            {/* Action filter */}
            <select
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setPage(0);
              }}
              className="w-full bg-white border border-primary/10 rounded-xl px-3 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="ALL">Todas as Ações</option>
              {(data?.filters.actions || []).map((act) => (
                <option key={act} value={act}>
                  {ACTION_LABELS[act] || act}
                </option>
              ))}
            </select>

            {/* Date From */}
            <div>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(0);
                }}
                aria-label="Data inicial"
                title="Data inicial"
                className="w-full bg-white border border-primary/10 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Date To */}
            <div>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(0);
                }}
                aria-label="Data final"
                title="Data final"
                className="w-full bg-white border border-primary/10 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {/* Logs List / Table */}
        {loading && !data ? (
          <div className="flex flex-col items-center justify-center py-16 text-secondary gap-3">
            <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <span className="text-xs font-bold uppercase tracking-widest">Carregando registros...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-16 bg-surface-container-low/50 rounded-2xl border border-dashed border-primary/15">
            <Activity className="w-12 h-12 mx-auto mb-3 text-primary/25" />
            <p className="text-sm font-bold text-on-surface">Nenhum registro encontrado</p>
            <p className="text-xs text-secondary mt-1">
              {hasActiveFilters
                ? 'Tente ajustar os filtros selecionados para visualizar outros eventos.'
                : 'As ações realizadas na plataforma aparecerão aqui automaticamente.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => {
              const isExpanded = expandedId === log.id;
              return (
                <div
                  key={log.id}
                  className="bg-surface-container-low/60 hover:bg-surface-container-low rounded-2xl border border-primary/5 transition-all overflow-hidden"
                >
                  <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${getActionBadgeStyle(
                            log.action
                          )}`}
                        >
                          {ACTION_LABELS[log.action] || log.action}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-primary/10 text-secondary uppercase tracking-wider">
                          {ENTITY_LABELS[log.entity_type] || log.entity_type}
                        </span>
                        {log.entity_id && (
                          <span className="text-[10px] font-mono text-secondary/70 bg-white/80 px-1.5 py-0.5 rounded">
                            #{log.entity_id}
                          </span>
                        )}
                      </div>

                      <p className="text-sm font-semibold text-on-surface leading-snug break-words">
                        {log.details}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-secondary pt-0.5">
                        <span className="flex items-center gap-1.5 font-bold text-primary">
                          <UserIcon className="w-3.5 h-3.5" />
                          {log.user_email}
                        </span>
                        {log.user_role && (
                          <span
                            className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${getRoleBadgeStyle(
                              log.user_role
                            )}`}
                          >
                            {log.user_role}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 opacity-70" />
                          {new Date(log.created_at).toLocaleString('pt-BR')}
                          <span className="opacity-60">({formatRelativeTime(log.created_at)})</span>
                        </span>
                        {log.ip_address && (
                          <span className="flex items-center gap-1 font-mono text-[10px] opacity-80">
                            <Globe className="w-3 h-3" />
                            {log.ip_address}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : log.id)}
                      className="self-start md:self-center flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-primary/5 border border-primary/10 text-[11px] font-bold text-primary transition-all shrink-0"
                    >
                      <span>Detalhes</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-primary/5 bg-white/70 space-y-2 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div className="flex items-start gap-2 text-secondary">
                          <Globe className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
                          <div>
                            <span className="font-bold text-on-surface block text-[10px] uppercase tracking-wider">Endereço IP</span>
                            <span className="font-mono text-[11px]">{log.ip_address || 'Não registrado'}</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 text-secondary">
                          <Monitor className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
                          <div className="min-w-0">
                            <span className="font-bold text-on-surface block text-[10px] uppercase tracking-wider">Navegador / Dispositivo</span>
                            <span className="font-mono text-[10px] break-all">{log.user_agent || 'Não registrado'}</span>
                          </div>
                        </div>
                      </div>
                      {log.metadata && Object.keys(log.metadata).length > 0 && (
                        <div>
                          <span className="font-bold text-on-surface block text-[10px] uppercase tracking-wider mb-1">
                            Dados Técnicos da Operação
                          </span>
                          <pre className="bg-surface-container-low p-3 rounded-xl text-[11px] font-mono text-on-surface overflow-x-auto border border-primary/5">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {total > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-primary/5">
            <span className="text-xs text-secondary font-medium">
              Exibindo <strong>{page * pageSize + 1}</strong>–<strong>{Math.min((page + 1) * pageSize, total)}</strong> de{' '}
              <strong>{total}</strong> registros
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-surface-container-low hover:bg-primary/10 disabled:opacity-40 text-xs font-bold text-primary transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                Anterior
              </button>
              <span className="text-xs font-bold text-on-surface px-2">
                Página {page + 1} de {totalPages}
              </span>
              <button
                type="button"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-surface-container-low hover:bg-primary/10 disabled:opacity-40 text-xs font-bold text-primary transition-all"
              >
                Próxima
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
