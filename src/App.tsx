/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Menu, 
  Search, 
  Eye, 
  Wallet, 
  ChevronRight, 
  Gavel, 
  Rss, 
  Calendar, 
  ExternalLink, 
  MapPin, 
  Phone, 
  Mail, 
  Share2, 
  ArrowUp, 
  Home, 
  LayoutGrid, 
  Newspaper, 
  HelpCircle,
  Landmark,
  CircleDollarSign,
  Map,
  Users,
  X,
  UserRound,
  Clock,
  UsersRound,
  Image,
  Scale,
  FileText,
  FileSignature,
  Plus,
  Trash2,
  LogOut,
  LogIn,
  Handshake,
  ClipboardList,
  ArrowLeft,
  Folder,
  Upload,
  File,
  CheckCircle2,
  Download,
  ShieldCheck,
  ShieldAlert,
  UserPlus,
  Settings,
  Lock,
  Volume2,
  MessageCircle,
  Database,
  Copy,
  Check,
  Activity,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useEffect, FormEvent } from 'react';
import { api, User, News, TransparencyDocument, Presidencia, Diretoria, GaleriaPresidente, MenuNode, RegularizaStatus } from './api';
import { AccessibilityPanel } from './components/AccessibilityPanel';
import { IndicadoresRegulariza } from './components/IndicadoresRegulariza';
import { AuditLogsPanel } from './components/AuditLogsPanel';
const AiAssistant = React.lazy(() => import('./components/AiAssistant').then(m => ({ default: m.AiAssistant })));

const IMAGES = {
  logo: 'https://iteraimacidadao.rr.gov.br/cadastrousuarioexterno/include/images/marca/logo_iteraima.png',
  hero: 'https://st2.depositphotos.com/1482106/12327/i/450/depositphotos_123270174-stock-photo-waving-flag-of-roraima-state.jpg',
  news1: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80&w=1080&h=1350',
  news2: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=1080&h=1350',
};

const DEFAULT_TRANSPARENCIA_NODES: MenuNode[] = [
  {
    id: 'act',
    label: 'ACORDO DE COOPERAÇÃO TÉCNICA',
    iconName: 'Handshake',
    type: 'years'
  },
  {
    id: 'fin',
    label: 'FINANCEIRA',
    iconName: 'CircleDollarSign',
    type: 'parent',
    subItems: [
      { id: 'fin_bal', label: 'BALANÇO FINANCEIRO', iconName: 'FileText', type: 'years' },
      { id: 'fin_con', label: 'CONTRATAÇÃO DIRETA', iconName: 'Handshake', type: 'years' },
      { id: 'fin_cta', label: 'CONTRATOS E ADITIVOS', iconName: 'FileSignature', type: 'years' },
      {
        id: 'fin_cos',
        label: 'COSLIC',
        iconName: 'ClipboardList',
        type: 'parent',
        subItems: [
          { id: 'cos_avi', label: 'AVISO', iconName: 'FileText', type: 'years' },
          { id: 'cos_com', label: 'COMUNICADO', iconName: 'FileText', type: 'years' },
          { id: 'cos_dis', label: 'DISPENSA', iconName: 'FileText', type: 'years' },
          { id: 'cos_edi', label: 'EDITAIS', iconName: 'FileText', type: 'years' },
          { id: 'cos_ine', label: 'INEXIGIBILIDADE', iconName: 'FileText', type: 'years' },
          { id: 'cos_res', label: 'RESULTADO', iconName: 'FileText', type: 'years' },
          { id: 'cos_sin', label: 'SÍNTESE', iconName: 'FileText', type: 'years' },
          { id: 'cos_ata', label: 'ATA DE REGISTRO DE PREÇOS', iconName: 'FileText', type: 'years' }
        ]
      },
      { id: 'fin_pca', label: 'PLANO DE CONTRATAÇÃO ANUAL – PCA', iconName: 'Calendar', type: 'years' }
    ]
  },
  {
    id: 'fun',
    label: 'FUNDIÁRIA',
    iconName: 'Map',
    type: 'parent',
    subItems: [
      { id: 'fun_imo', label: 'IMÓVEIS', iconName: 'Home', type: 'years' },
      { id: 'fun_reg', label: 'REGULARIZADOS', iconName: 'FileSignature', type: 'years' },
      { id: 'fun_not', label: 'NOTIFICAÇÕES', iconName: 'Rss', type: 'years' },
      { id: 'fun_req', label: 'REQUERIMENTO DE REGULARIZAÇÃO', iconName: 'ClipboardList', type: 'years' }
    ]
  },
  {
    id: 'pes',
    label: 'DE PESSOAS',
    iconName: 'Users',
    type: 'parent',
    subItems: [
      { id: 'pes_con', label: 'CONCURSOS E SELEÇÕES', iconName: 'UsersRound', type: 'years' },
      { id: 'pes_dia', label: 'DIÁRIAS', iconName: 'CircleDollarSign', type: 'years' },
      { id: 'pes_est', label: 'ESTAGIÁRIOS', iconName: 'UserRound', type: 'months' },
      { id: 'pes_fol', label: 'FOLHA DE PAGAMENTO', iconName: 'FileText', type: 'months' },
      { id: 'pes_ter', label: 'TERCEIRIZADOS', iconName: 'Handshake', type: 'months' }
    ]
  }
];

const DEFAULT_LEGISLACAO_NODES: MenuNode[] = [
  {
    id: 'leg_adm',
    label: 'ADMINISTRATIVA',
    iconName: 'Scale',
    type: 'years'
  },
  {
    id: 'leg_fun',
    label: 'FUNDIÁRIA',
    iconName: 'FileText',
    type: 'parent',
    subItems: [
      { id: 'leg_fun_rur', label: 'RURAL', iconName: 'ShieldCheck', type: 'years' },
      { id: 'leg_fun_urb', label: 'URBANA', iconName: 'ShieldAlert', type: 'years' }
    ]
  },
  {
    id: 'leg_mod',
    label: 'MODELOS DE REQUERIMENTOS',
    iconName: 'FileSignature',
    type: 'years'
  }
];

const availableIconsForSelection = [
  { name: 'FileText', label: 'Documento (Texto)', icon: FileText },
  { name: 'Scale', label: 'Balança (Lei/Justiça)', icon: Scale },
  { name: 'Handshake', label: 'Aperto de Mãos (Contratos/Acordos)', icon: Handshake },
  { name: 'CircleDollarSign', label: 'Moeda/Dinheiro (Financeiro)', icon: CircleDollarSign },
  { name: 'ClipboardList', label: 'Prancheta/Lista (Processos/Requerimentos)', icon: ClipboardList },
  { name: 'Map', label: 'Mapa (Fundiário)', icon: Map },
  { name: 'Home', label: 'Casa (Imóveis/Habitação)', icon: Home },
  { name: 'FileSignature', label: 'Assinatura (Contratos/Avisos)', icon: FileSignature },
  { name: 'Rss', label: 'Sinal/Notificações (Editais)', icon: Rss },
  { name: 'Users', label: 'Pessoas (Equipe/Pessoas)', icon: Users },
  { name: 'UsersRound', label: 'Grupo de Pessoas', icon: UsersRound },
  { name: 'UserRound', label: 'Pessoa Única', icon: UserRound },
  { name: 'ShieldCheck', label: 'Escudo Visto (Vigente/Seguro)', icon: ShieldCheck },
  { name: 'ShieldAlert', label: 'Escudo Alerta (Não Vigente/Restrição)', icon: ShieldAlert },
  { name: 'Calendar', label: 'Calendário', icon: Calendar },
  { name: 'Clock', label: 'Relógio/Período', icon: Clock }
];

const MONTHS = [
  'JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO',
  'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'
];

import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{'list': 'ordered'}, {'list': 'bullet'}],
    ['link'],
    [{ 'color': [] }, { 'background': [] }],
    ['clean']
  ],
};

const stripHtml = (html: string) => {
  if (typeof window === 'undefined') return html.replace(/<[^>]*>?/gm, '');
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || "";
};

const normalizeStr = (str: string | undefined | null) => {
  if (!str) return "";
  return str.trim().toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
};

// Padronização de Imagens de Notícias para 1080 x 1350 px (4:5)
const formatImageTo1080x1350 = (file: File): Promise<File> => {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/')) {
      resolve(file);
      return;
    }

    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const targetWidth = 1080;
      const targetHeight = 1350;
      const targetRatio = targetWidth / targetHeight; // 0.8
      const imgRatio = img.width / img.height;

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      let renderWidth = targetWidth;
      let renderHeight = targetHeight;
      let offsetX = 0;
      let offsetY = 0;

      if (imgRatio > targetRatio) {
        // Imagem mais larga que 4:5: ajusta altura e centraliza corte horizontal
        renderHeight = targetHeight;
        renderWidth = img.width * (targetHeight / img.height);
        offsetX = (targetWidth - renderWidth) / 2;
      } else {
        // Imagem mais alta que 4:5: ajusta largura e centraliza corte vertical
        renderWidth = targetWidth;
        renderHeight = img.height * (targetWidth / img.width);
        offsetY = (targetHeight - renderHeight) / 2;
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(img, offsetX, offsetY, renderWidth, renderHeight);

      canvas.toBlob((blob) => {
        if (blob) {
          const standardizedFile = new (window as any).File([blob], `${file.name.replace(/\.[^.]+$/, '')}-1080x1350.jpg`, {
            type: 'image/jpeg',
            lastModified: Date.now()
          }) as File;
          resolve(standardizedFile);
        } else {
          resolve(file);
        }
      }, 'image/jpeg', 0.92);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
};

// ITERAIMA Portal - v1.0.3 - Triggering sync refresh
export default function App() {
  const [showTransparenciaSub, setShowTransparenciaSub] = useState(false);
  const [openLevel2Menu, setOpenLevel2Menu] = useState<string | null>(null);
  const [openLevel3Menu, setOpenLevel3Menu] = useState<string | null>(null);
  const [openLevel4Menu, setOpenLevel4Menu] = useState<string | null>(null);
  const [showInstitucionalSub, setShowInstitucionalSub] = useState(false);
  const [showLegislacaoSub, setShowLegislacaoSub] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState<'home' | 'news' | 'admin' | 'folder' | 'presidencia' | 'diretorias' | 'galeria' | 'news-detail'>('home');
  const [selectedNews, setSelectedNews] = useState<News | null>(null);
  const [editingNewsId, setEditingNewsId] = useState<number | null>(null);
  const [adminTab, setAdminTab] = useState<'publish' | 'users' | 'documents' | 'settings' | 'regulariza' | 'logs'>('publish');
  const [regularizaStatus, setRegularizaStatus] = useState<RegularizaStatus | null>(null);
  const [isLoadingRegularizaStatus, setIsLoadingRegularizaStatus] = useState(false);
  const [simUrbanos, setSimUrbanos] = useState('2840');
  const [simRurais, setSimRurais] = useState('6120');
  const [simAutorizacoes, setSimAutorizacoes] = useState('1450');
  const [simTermos, setSimTermos] = useState('930');
  const [isSimulating, setIsSimulating] = useState(false);
  const [copiedWebhookUrl, setCopiedWebhookUrl] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<{ label: string, items: any[] } | null>(null);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  React.useEffect(() => {
    setSelectedYear(null);
    setSelectedMonth(null);
  }, [selectedFolder]);
  
  // Institutional State
  const [presidencia, setPresidencia] = useState<Presidencia | null>(null);
  const [diretorias, setDiretorias] = useState<Diretoria[]>([]);
  const [galeria, setGaleria] = useState<GaleriaPresidente[]>([]);
  // News State
  const [newsList, setNewsList] = useState<News[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Transparency Documents State
  const [transparenciaNodes, setTransparenciaNodes] = useState<MenuNode[]>(() => {
    const saved = localStorage.getItem('iteraima_transparencia_nodes');
    return saved ? JSON.parse(saved) : DEFAULT_TRANSPARENCIA_NODES;
  });

  const [legislacaoNodes, setLegislacaoNodes] = useState<MenuNode[]>(() => {
    const saved = localStorage.getItem('iteraima_legislacao_nodes');
    return saved ? JSON.parse(saved) : DEFAULT_LEGISLACAO_NODES;
  });

  const [showAddNodeForm, setShowAddNodeForm] = useState<{
    treeType: 'transparencia' | 'legislacao';
    parentId: string | null;
    parentLabel: string;
  } | null>(null);

  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [newNodeIcon, setNewNodeIcon] = useState('FileText');
  const [newNodeType, setNewNodeType] = useState<'years' | 'months' | 'parent'>('years');

  const getLeafCategoryLabels = (nodes: MenuNode[]): string[] => {
    const labels: string[] = [];
    const traverse = (node: MenuNode) => {
      if (node.type === 'years' || node.type === 'months') {
        labels.push(node.label);
      } else if (node.subItems) {
        node.subItems.forEach(traverse);
      }
    };
    nodes.forEach(traverse);
    return labels;
  };

  const activeTransparencyCategories = [
    ...getLeafCategoryLabels(transparenciaNodes),
    ...getLeafCategoryLabels(legislacaoNodes)
  ];

  const [documents, setDocuments] = useState<TransparencyDocument[]>([]);
  const [isUploadingDocs, setIsUploadingDocs] = useState(false);
  const [uploadCategory, setUploadCategory] = useState('BALANÇO FINANCEIRO');

  React.useEffect(() => {
    if (!activeTransparencyCategories.includes(uploadCategory) && activeTransparencyCategories.length > 0) {
      setUploadCategory(activeTransparencyCategories[0]);
    }
  }, [transparenciaNodes, legislacaoNodes, uploadCategory]);
  const [availableYears, setAvailableYears] = useState<string[]>(() => {
    const saved = localStorage.getItem('iteraima_years');
    return saved ? JSON.parse(saved) : ['2022', '2023', '2024', '2025', '2026'];
  });
  const [uploadYear, setUploadYear] = useState(() => {
    const saved = localStorage.getItem('iteraima_years');
    const years = saved ? JSON.parse(saved) : ['2022', '2023', '2024', '2025', '2026'];
    const sorted = [...years].sort((a, b) => b.localeCompare(a));
    return sorted[0] || '2026';
  });
  const [newYearInput, setNewYearInput] = useState('');
  const [uploadMonth, setUploadMonth] = useState('JANEIRO');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);

  // Admin State
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [coverPhotoUrl, setCoverPhotoUrl] = useState(IMAGES.hero);
  const [logoUrl, setLogoUrl] = useState(IMAGES.logo);
  const [faviconUrl, setFaviconUrl] = useState(IMAGES.logo);
  const [isUpdatingCover, setIsUpdatingCover] = useState(false);
  const [isUpdatingLogo, setIsUpdatingLogo] = useState(false);
  const [isUpdatingFavicon, setIsUpdatingFavicon] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState(false);
  const [passwordChangeError, setPasswordChangeError] = useState('');

  // Institutional Admin State
  const [isUpdatingPresidencia, setIsUpdatingPresidencia] = useState(false);
  const [presName, setPresName] = useState('');
  const [presBio, setPresBio] = useState('');
  const [presPhoto, setPresPhoto] = useState<File | null>(null);

  const [isAddingDiretoria, setIsAddingDiretoria] = useState(false);
  const [dirName, setDirName] = useState('');
  const [dirDirector, setDirDirector] = useState('');
  const [dirPhoto, setDirPhoto] = useState<File | null>(null);

  const [isAddingGaleria, setIsAddingGaleria] = useState(false);
  const [galName, setGalName] = useState('');
  const [galPeriod, setGalPeriod] = useState('');
  const [galPhoto, setGalPhoto] = useState<File | null>(null);

  // Publish State
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('REGULARIZAÇÃO');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [publishError, setPublishError] = useState('');

  // Delete State
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    // Auth state from localStorage
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (savedUser && token) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      if (parsedUser.role === 'viewer') {
        setAdminTab('settings');
      }
    }
    setIsAuthReady(true);

    // Initial data fetch
    const fetchData = async () => {
      try {
        const [news, docs, cover, logo, favicon, pres, dir, gal, menuNodes] = await Promise.all([
          api.getNews().catch(err => { console.error("Error fetching news:", err); return []; }),
          api.getDocuments().catch(err => { console.error("Error fetching documents:", err); return []; }),
          api.getCoverPhoto().catch(err => { console.error("Error fetching cover:", err); return { url: '' }; }),
          api.getLogo().catch(err => { console.error("Error fetching logo:", err); return { url: '' }; }),
          api.getFavicon().catch(err => { console.error("Error fetching favicon:", err); return { url: '' }; }),
          api.getPresidencia().catch(err => { console.error("Error fetching presidencia:", err); return null; }),
          api.getDiretorias().catch(err => { console.error("Error fetching diretorias:", err); return []; }),
          api.getGaleria().catch(err => { console.error("Error fetching galeria:", err); return []; }),
          api.getMenuNodes().catch(err => {
            console.warn("Failed to load database menu nodes, falling back:", err);
            return { transparencia: [], legislacao: [], years: [] };
          })
        ]);
        setNewsList(news);
        setDocuments(docs);
        if (cover && cover.url) setCoverPhotoUrl(cover.url);
        if (logo && logo.url) setLogoUrl(logo.url);
        if (favicon && favicon.url) setFaviconUrl(favicon.url);
        if (pres) setPresidencia(pres);
        setDiretorias(dir);
        setGaleria(gal);
        
        if (menuNodes) {
          if (menuNodes.transparencia && menuNodes.transparencia.length > 0) {
            setTransparenciaNodes(menuNodes.transparencia);
            localStorage.setItem('iteraima_transparencia_nodes', JSON.stringify(menuNodes.transparencia));
          }
          if (menuNodes.legislacao && menuNodes.legislacao.length > 0) {
            setLegislacaoNodes(menuNodes.legislacao);
            localStorage.setItem('iteraima_legislacao_nodes', JSON.stringify(menuNodes.legislacao));
          }
          if (menuNodes.years && menuNodes.years.length > 0) {
            setAvailableYears(menuNodes.years);
            localStorage.setItem('iteraima_years', JSON.stringify(menuNodes.years));
          }
        }
      } catch (error) {
        console.error("Error fetching initial data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    // Poll for updates (simplified replacement for onSnapshot)
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const initializedPres = React.useRef(false);
  useEffect(() => {
    if (presidencia && !initializedPres.current) {
      setPresName(presidencia.name || '');
      setPresBio(presidencia.biography || '');
      initializedPres.current = true;
    }
  }, [presidencia]);

  // Admin: Fetch pending users
  useEffect(() => {
    if (user?.role === 'admin') {
      const fetchPending = async () => {
        try {
          const pending = await api.getPendingUsers();
          setPendingUsers(pending);
        } catch (error) {
          console.error("Error fetching pending users:", error);
        }
      };
      
      const fetchAll = async () => {
        try {
          const users = await api.getUsers();
          setAllUsers(users);
        } catch (error) {
          console.error("Error fetching all users:", error);
        }
      };

      fetchPending();
      fetchAll();
      const interval = setInterval(() => {
        fetchPending();
        fetchAll();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
    if (link) {
      link.href = faviconUrl;
    } else {
      const newLink = document.createElement('link');
      newLink.rel = 'icon';
      newLink.href = faviconUrl;
      document.head.appendChild(newLink);
    }
  }, [faviconUrl]);

  const handleUpdatePresidencia = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || (user.role !== 'admin' && user.role !== 'editor')) return;
    setIsUpdatingPresidencia(true);
    try {
      let photoUrl = presidencia?.photo_url || '';
      if (presPhoto) {
        const res = await api.uploadFile(presPhoto);
        photoUrl = res.url;
      }
      await api.updatePresidencia({ name: presName, photo_url: photoUrl, biography: presBio });
      const updated = await api.getPresidencia();
      setPresidencia(updated);
      toast.success('Informações da presidência atualizadas');
    } catch (err) {
      toast.error('Erro ao atualizar presidência');
    } finally {
      setIsUpdatingPresidencia(false);
    }
  };

  const handleAddDiretoria = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || (user.role !== 'admin' && user.role !== 'editor')) return;
    if (!dirPhoto) return toast.error('Selecione uma foto');
    setIsAddingDiretoria(true);
    try {
      const res = await api.uploadFile(dirPhoto);
      await api.addDiretoria({ name: dirName, director_name: dirDirector, photo_url: res.url });
      const updated = await api.getDiretorias();
      setDiretorias(updated);
      setDirName('');
      setDirDirector('');
      setDirPhoto(null);
      toast.success('Diretoria adicionada com sucesso');
    } catch (err) {
      toast.error('Erro ao adicionar diretoria');
    } finally {
      setIsAddingDiretoria(false);
    }
  };

  const handleDeleteDiretoria = async (id: number) => {
    try {
      await api.deleteDiretoria(id);
      setDiretorias(prev => prev.filter(d => d.id !== id));
      toast.success('Diretoria removida');
    } catch (err) {
      toast.error('Erro ao remover diretoria');
    }
  };

  const handleAddGaleria = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || (user.role !== 'admin' && user.role !== 'editor')) return;
    if (!galPhoto) return toast.error('Selecione uma foto');
    setIsAddingGaleria(true);
    try {
      const res = await api.uploadFile(galPhoto);
      await api.addGaleria({ name: galName, period: galPeriod, photo_url: res.url });
      const updated = await api.getGaleria();
      setGaleria(updated);
      setGalName('');
      setGalPeriod('');
      setGalPhoto(null);
      toast.success('Presidente adicionado à galeria');
    } catch (err) {
      toast.error('Erro ao adicionar à galeria');
    } finally {
      setIsAddingGaleria(false);
    }
  };

  const handleDeleteGaleria = async (id: number) => {
    try {
      await api.deleteGaleria(id);
      setGaleria(prev => prev.filter(g => g.id !== id));
      toast.success('Removido da galeria');
    } catch (err) {
      toast.error('Erro ao remover da galeria');
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const data = await api.login(loginEmail, loginPassword);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      if (data.user.role === 'viewer') {
        setAdminTab('settings');
      } else {
        setAdminTab('publish');
      }
      setLoginEmail('');
      setLoginPassword('');
    } catch (error: any) {
      setLoginError(error.message);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      await api.register(loginEmail, loginPassword);
      setRegisterSuccess(true);
      setLoginEmail('');
      setLoginPassword('');
      setIsRegistering(false);
      setTimeout(() => setRegisterSuccess(false), 5000);
    } catch (error: any) {
      setLoginError(error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore network errors during logout
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const handleApproveUser = async (id: number, role: 'admin' | 'editor' | 'viewer') => {
    try {
      await api.approveUser(id, role);
      setPendingUsers(prev => prev.filter(u => u.id !== id));
      toast.success('Usuário aprovado com sucesso!');
    } catch (error) {
      toast.error('Erro ao aprovar usuário');
    }
  };

  const handleRejectUser = async (id: number) => {
    try {
      await api.rejectUser(id);
      setPendingUsers(prev => prev.filter(u => u.id !== id));
      toast.success('Solicitação rejeitada.');
    } catch (error) {
      toast.error('Erro ao rejeitar usuário');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ITERAIMA - Instituto de Terras e Colonização de Roraima',
          text: 'Confira o portal do ITERAIMA!',
          url: window.location.href,
        });
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          toast.error('Erro ao compartilhar');
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Link copiado para a área de transferência!');
      } catch (err) {
        toast.error('Erro ao copiar link');
      }
    }
  };

  const handleNewsImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      toast.loading('Padronizando imagem para 1080 x 1350...', { id: 'img-padrao' });
      const formatted = await formatImageTo1080x1350(file);
      setNewImageFile(formatted);
      toast.success('Imagem padronizada para 1080 x 1350 px com sucesso!', { id: 'img-padrao' });
    } catch (err) {
      console.error('Erro ao padronizar imagem:', err);
      setNewImageFile(file);
      toast.dismiss('img-padrao');
    }
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsPublishing(true);
    setPublishError('');
    setPublishSuccess(false);
    
    if (!newContent || newContent === '<p><br></p>') {
      setPublishError('O conteúdo da notícia é obrigatório');
      setIsPublishing(false);
      return;
    }

    try {
      let imageUrl = newImageUrl;
      
      if (newImageFile) {
        const uploadRes = await api.uploadFile(newImageFile);
        imageUrl = uploadRes.url;
      }

      if (editingNewsId) {
        await api.updateNews(editingNewsId, {
          title: newTitle,
          content: newContent,
          category: newCategory,
          image_url: imageUrl
        });
        toast.success('Notícia atualizada com sucesso!');
      } else {
        await api.publishNews({
          title: newTitle,
          content: newContent,
          category: newCategory,
          image_url: imageUrl
        });
        toast.success('Notícia publicada com sucesso!');
      }
      
      setNewTitle('');
      setNewContent('');
      setNewImageUrl('');
      setNewImageFile(null);
      setEditingNewsId(null);
      setPublishSuccess(true);
      
      // Refresh news
      const news = await api.getNews();
      setNewsList(news);
      
      setTimeout(() => setPublishSuccess(false), 3000);
    } catch (error) {
      console.error('Erro ao processar notícia:', error);
      setPublishError(error instanceof Error ? error.message : 'Erro ao processar notícia. Verifique sua conexão.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleEditNews = (news: News) => {
    setEditingNewsId(news.id);
    setNewTitle(news.title);
    setNewContent(news.content);
    setNewCategory(news.category);
    setNewImageUrl(news.image_url);
    setAdminTab('publish');
    scrollToTop();
  };

  const handleCancelEdit = () => {
    setEditingNewsId(null);
    setNewTitle('');
    setNewContent('');
    setNewCategory('REGULARIZAÇÃO');
    setNewImageUrl('');
    setNewImageFile(null);
  };

  const handleAddYearFolder = () => {
    const trimmed = newYearInput.trim();
    if (!trimmed) {
      toast.error('Por favor, info o ano.');
      return;
    }
    if (!/^\d{4}$/.test(trimmed)) {
      toast.error('O ano deve conter exatamente 4 números.');
      return;
    }
    if (availableYears.includes(trimmed)) {
      toast.error('Esta pasta de ano já existe.');
      return;
    }
    const nextYears = [...availableYears, trimmed].sort((a, b) => b.localeCompare(a));
    setAvailableYears(nextYears);
    localStorage.setItem('iteraima_years', JSON.stringify(nextYears));
    api.updateMenuNodes(transparenciaNodes, legislacaoNodes, nextYears).catch(err => {
      console.error("Erro ao salvar anos no banco:", err);
    });
    setNewYearInput('');
    toast.success(`Pasta do ano ${trimmed} criada com sucesso em todas as seções do Portal!`);
  };

  const handleRemoveYearFolder = (yr: string) => {
    if (availableYears.length <= 1) {
      toast.error('O sistema precisa de pelo menos uma pasta de ano ativa.');
      return;
    }
    const confirmed = window.confirm(`Deseja realmente remover a pasta do ano ${yr}? Os documentos salvos com este ano continuarão no banco de dados, mas a pasta não aparecerá na navegação.`);
    if (!confirmed) return;

    const nextYears = availableYears.filter(y => y !== yr);
    setAvailableYears(nextYears);
    localStorage.setItem('iteraima_years', JSON.stringify(nextYears));
    api.updateMenuNodes(transparenciaNodes, legislacaoNodes, nextYears).catch(err => {
      console.error("Erro ao salvar anos no banco:", err);
    });
    toast.success(`Pasta do ano ${yr} removida.`);
  };

  const addNodeToTree = (nodes: MenuNode[], parentId: string | null, newNode: MenuNode): MenuNode[] => {
    if (!parentId) {
      return [...nodes, newNode];
    }
    return nodes.map(node => {
      if (node.id === parentId) {
        return {
          ...node,
          subItems: [...(node.subItems || []), newNode]
        };
      }
      if (node.subItems) {
        return {
          ...node,
          subItems: addNodeToTree(node.subItems, parentId, newNode)
        };
      }
      return node;
    });
  };

  const removeNodeFromTree = (nodes: MenuNode[], targetId: string): MenuNode[] => {
    return nodes
      .filter(node => node.id !== targetId)
      .map(node => {
        if (node.subItems) {
          return {
            ...node,
            subItems: removeNodeFromTree(node.subItems, targetId)
          };
        }
        return node;
      });
  };

  const handleCreateNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeLabel.trim()) {
      toast.error('O nome do item é obrigatório.');
      return;
    }

    const uppercaseLabel = newNodeLabel.trim().toUpperCase();
    const nodeId = 'node_' + Date.now();

    const newNode: MenuNode = {
      id: nodeId,
      label: uppercaseLabel,
      iconName: newNodeIcon,
      type: newNodeType,
      subItems: newNodeType === 'parent' ? [] : undefined
    };

    if (showAddNodeForm?.treeType === 'transparencia') {
      const updated = addNodeToTree(transparenciaNodes, showAddNodeForm.parentId, newNode);
      setTransparenciaNodes(updated);
      localStorage.setItem('iteraima_transparencia_nodes', JSON.stringify(updated));
      api.updateMenuNodes(updated, legislacaoNodes, availableYears).catch(err => {
        console.error("Erro ao salvar no banco:", err);
        toast.error("Erro ao salvar as alterações no servidor.");
      });
    } else {
      const updated = addNodeToTree(legislacaoNodes, showAddNodeForm.parentId, newNode);
      setLegislacaoNodes(updated);
      localStorage.setItem('iteraima_legislacao_nodes', JSON.stringify(updated));
      api.updateMenuNodes(transparenciaNodes, updated, availableYears).catch(err => {
        console.error("Erro ao salvar no banco:", err);
        toast.error("Erro ao salvar as alterações no servidor.");
      });
    }

    toast.success(`"${uppercaseLabel}" adicionado com sucesso!`);
    setShowAddNodeForm(null);
    setNewNodeLabel('');
    setNewNodeIcon('FileText');
    setNewNodeType('years');
  };

  const handleDeleteNode = (treeType: 'transparencia' | 'legislacao', id: string, label: string) => {
    if (window.confirm(`Tem certeza que deseja excluir "${label}"? Isso também removerá todos os sub-menus e categorias associados.`)) {
      if (treeType === 'transparencia') {
        const updated = removeNodeFromTree(transparenciaNodes, id);
        setTransparenciaNodes(updated);
        localStorage.setItem('iteraima_transparencia_nodes', JSON.stringify(updated));
        api.updateMenuNodes(updated, legislacaoNodes, availableYears).catch(err => {
          console.error("Erro ao salvar no banco:", err);
          toast.error("Erro ao salvar as alterações no servidor.");
        });
      } else {
        const updated = removeNodeFromTree(legislacaoNodes, id);
        setLegislacaoNodes(updated);
        localStorage.setItem('iteraima_legislacao_nodes', JSON.stringify(updated));
        api.updateMenuNodes(transparenciaNodes, updated, availableYears).catch(err => {
          console.error("Erro ao salvar no banco:", err);
          toast.error("Erro ao salvar as alterações no servidor.");
        });
      }
      toast.success(`"${label}" removido com sucesso.`);
    }
  };

  const renderMenuTreeNodes = (nodes: MenuNode[], treeType: 'transparencia' | 'legislacao', depth = 0) => {
    return (
      <div className={`space-y-2 ${depth > 0 ? 'pl-4 border-l-2 border-primary/10 ml-3.5 mt-2' : ''}`}>
        {nodes.map(node => {
          const NodeIcon = IconMap[node.iconName] || FileText;
          return (
            <div key={node.id} className="space-y-1">
              <div className="flex items-center justify-between bg-surface-container-low border border-primary/5 p-2.5 rounded-xl hover:border-primary/15 transition-all">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary shrink-0">
                    <NodeIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-on-surface block leading-tight">{node.label}</span>
                    <span className="text-[9px] text-secondary font-medium uppercase tracking-wider block mt-0.5">
                      {node.type === 'parent' ? '📂 Sub-menu' : node.type === 'months' ? '📅 Ano + Mês' : '📁 Pastas de Ano'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {node.type === 'parent' && (
                    <button 
                      onClick={() => {
                        setShowAddNodeForm({
                          treeType,
                          parentId: node.id,
                          parentLabel: node.label
                        });
                        setNewNodeLabel('');
                        setNewNodeIcon('FileText');
                        setNewNodeType('years');
                      }}
                      className="p-1 hover:bg-primary/10 text-primary rounded-md transition-colors"
                      title="Adicionar sub-menu ou categoria aqui"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button 
                    onClick={() => handleDeleteNode(treeType, node.id, node.label)}
                    className="p-1 hover:bg-red-50 text-red-500 rounded-md transition-colors"
                    title="Excluir este item"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {node.subItems && node.subItems.length > 0 && (
                renderMenuTreeNodes(node.subItems, treeType, depth + 1)
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const handleDeleteNews = async (id: any) => {
    try {
      await api.deleteNews(id);
      setNewsList(prev => prev.filter(n => n.id !== id));
      setDeletingId(null);
      toast.success('Notícia excluída com sucesso!');
    } catch (error) {
      toast.error('Erro ao excluir notícia');
    }
  };

  const handleUploadDocs = async () => {
    if (selectedFiles.length === 0 || !user) return;
    
    setIsUploadingDocs(true);
    
    try {
      for (const file of selectedFiles) {
        const uploadRes = await api.uploadFile(file);
        await api.uploadDocument({
          name: file.name,
          category: uploadCategory,
          year: uploadYear,
          month: (() => {
            const isMonthlyCategory = (category: string): boolean => {
              let result = false;
              const traverse = (node: MenuNode) => {
                if (node.label === category && node.type === 'months') {
                  result = true;
                } else if (node.subItems) {
                  node.subItems.forEach(traverse);
                }
              };
              transparenciaNodes.forEach(traverse);
              legislacaoNodes.forEach(traverse);
              return result;
            };
            return isMonthlyCategory(uploadCategory);
          })() ? uploadMonth : undefined,
          url: uploadRes.url
        });
      }
      
      // Refresh docs
      const docs = await api.getDocuments();
      setDocuments(docs);
      
      setIsUploadingDocs(false);
      setSelectedFiles([]);
      toast.success(`${selectedFiles.length} documentos enviados com sucesso!`);
    } catch (error) {
      setIsUploadingDocs(false);
      toast.error('Erro ao enviar documentos');
    }
  };

  const handleDeleteDocument = async (id: number) => {
    try {
      await api.deleteDocument(id);
      setDocuments(prev => prev.filter(doc => doc.id !== id));
      toast.success('Documento removido com sucesso!');
    } catch (error) {
      toast.error('Erro ao remover documento');
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordChangeError('As senhas não coincidem');
      return;
    }
    
    setIsChangingPassword(true);
    setPasswordChangeError('');
    setPasswordChangeSuccess(false);
    
    try {
      await api.changePassword(currentPassword, newPassword);
      setPasswordChangeSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordChangeSuccess(false), 3000);
    } catch (error: any) {
      setPasswordChangeError(error.message);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleUpdateCover = async (file: File) => {
    setIsUpdatingCover(true);
    try {
      const uploadRes = await api.uploadFile(file);
      await api.updateCoverPhoto(uploadRes.url);
      setCoverPhotoUrl(uploadRes.url);
      toast.success('Foto de capa atualizada!');
    } catch (error) {
      toast.error('Erro ao atualizar foto de capa');
    } finally {
      setIsUpdatingCover(false);
    }
  };

  const handleUpdateLogo = async (file: File) => {
    setIsUpdatingLogo(true);
    try {
      const uploadRes = await api.uploadFile(file);
      await api.updateLogo(uploadRes.url);
      setLogoUrl(uploadRes.url);
      toast.success('Logo atualizado!');
    } catch (error) {
      toast.error('Erro ao atualizar logo');
    } finally {
      setIsUpdatingLogo(false);
    }
  };

  const handleUpdateFavicon = async (file: File) => {
    setIsUpdatingFavicon(true);
    try {
      const uploadRes = await api.uploadFile(file);
      await api.updateFavicon(uploadRes.url);
      setFaviconUrl(uploadRes.url);
      toast.success('Favicon atualizado!');
    } catch (error) {
      toast.error('Erro ao atualizar favicon');
    } finally {
      setIsUpdatingFavicon(false);
    }
  };

  const fetchRegularizaStatus = async () => {
    setIsLoadingRegularizaStatus(true);
    try {
      const data = await api.getRegularizaStatus();
      setRegularizaStatus(data);
    } catch (error) {
      console.error('Erro ao buscar status do REGULARIZA:', error);
    } finally {
      setIsLoadingRegularizaStatus(false);
    }
  };

  const handleSimulateRegulariza = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSimulating(true);
    try {
      const u = Number(simUrbanos) || 0;
      const r = Number(simRurais) || 0;
      const a = Number(simAutorizacoes) || 0;
      const t = Number(simTermos) || 0;
      await api.simulateRegulariza({
        titulos_urbanos_entregues: u,
        titulos_rurais_entregues: r,
        autorizacoes_ocupacao_entregues: a,
        termos_ocupacao_entregues: t,
        total_entregues: u + r + a + t
      });
      toast.success('Simulação de indicadores gravada com sucesso!');
      await fetchRegularizaStatus();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao simular envio do REGULARIZA');
    } finally {
      setIsSimulating(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getBasicYears = () => {
    return [...availableYears].sort((a, b) => b.localeCompare(a)).map(y => ({ label: y, icon: Calendar }));
  };

  const getMonthlyYears = () => {
    return [...availableYears].sort((a, b) => b.localeCompare(a)).map(y => ({ 
      label: y, 
      icon: Calendar,
      subItems: MONTHS.map(m => ({ label: m, icon: Clock }))
    }));
  };

  const IconMap: { [key: string]: any } = {
    Handshake,
    CircleDollarSign,
    FileText,
    ClipboardList,
    Calendar,
    Clock,
    Map,
    Home,
    FileSignature,
    Rss,
    Users,
    UsersRound,
    UserRound,
    Scale,
    ShieldCheck,
    ShieldAlert,
    Folder,
    Plus,
    X,
    File,
    Menu,
    Search,
    Eye,
    Wallet
  };

  const mapMenuNodesToAppItems = (nodes: MenuNode[]): any[] => {
    return nodes.map(node => {
      const IconComponent = IconMap[node.iconName] || FileText;
      if (node.type === 'years') {
        return {
          label: node.label,
          icon: IconComponent,
          isCategory: true,
          subItems: getBasicYears()
        };
      } else if (node.type === 'months') {
        return {
          label: node.label,
          icon: IconComponent,
          isCategory: true,
          subItems: getMonthlyYears()
        };
      } else {
        return {
          label: node.label,
          icon: IconComponent,
          isCategory: false,
          subItems: node.subItems ? mapMenuNodesToAppItems(node.subItems) : []
        };
      }
    });
  };

  const transparenciaItems = mapMenuNodesToAppItems(transparenciaNodes);

  const governoLinks = [
    { label: 'PORTAL DA TRANSPARÊNCIA', icon: Eye, url: 'https://www.transparencia.rr.gov.br/' },
    { label: 'OUVIDORIA GERAL', icon: HelpCircle, url: 'https://ouvidoria.rr.gov.br/' },
    { label: 'DIÁRIO OFICIAL', icon: Newspaper, url: 'https://www.imprensaoficial.rr.gov.br/app/_inicial/' },
    { label: 'FALA.BR', icon: FileText, url: 'https://falabr.cgu.gov.br/web/home' }
  ];

  const institucionalItems = [
    { label: 'PRESIDÊNCIA', icon: UserRound },
    { label: 'DIRETORIAS', icon: UsersRound },
    { label: 'GALERIA DE PRESIDENTES', icon: Image }
  ];

  const legislacaoItems = mapMenuNodesToAppItems(legislacaoNodes);

  return (
    <div className="min-h-screen bg-background text-on-surface font-body pb-24 overflow-x-hidden w-full max-w-full">
        {/* Painel de Acessibilidade */}
        <AccessibilityPanel onPageChange={setCurrentPage} />

        {/* Sidebar / Drawer */}
        <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 h-full w-[280px] bg-white z-[70] shadow-2xl p-6 flex flex-col"
            >
              <div className="flex items-center justify-between mb-8">
                <img 
                  src={logoUrl} 
                  alt="ITERAIMA Logo" 
                  className="h-8 w-auto object-contain"
                  referrerPolicy="no-referrer"
                />
                <button onClick={() => setIsSidebarOpen(false)} className="p-2 rounded-full hover:bg-primary/5">
                  <X className="text-primary w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6 overflow-y-auto flex-1">
                <div>
                  <div className="flex items-center gap-3 text-primary font-bold text-sm mb-4 px-2">
                    <Eye className="w-5 h-5" />
                    TRANSPARÊNCIA
                  </div>
                  <div className="grid gap-2 pl-4 border-l-2 border-primary/10 ml-4">
                    {transparenciaItems.map((item) => (
                      <div key={item.label}>
                        <button 
                          onClick={() => {
                            if (item.subItems) {
                              if (item.isCategory) {
                                setSelectedFolder({ label: item.label, items: item.subItems });
                                setCurrentPage('folder');
                                setIsSidebarOpen(false);
                                return;
                              }
                              const isOpening = openLevel2Menu !== item.label;
                              setOpenLevel2Menu(isOpening ? item.label : null);
                              if (!isOpening) {
                                setOpenLevel3Menu(null);
                                setOpenLevel4Menu(null);
                              }
                            }
                          }}
                          className="flex items-center justify-between w-full p-3 rounded-xl hover:bg-primary/5 text-primary text-xs font-bold transition-colors text-left"
                        >
                          <div className="flex items-center gap-3">
                            <item.icon className="w-4 h-4 opacity-60" />
                            {item.label}
                          </div>
                          {item.subItems && !item.isCategory && (
                            <ChevronRight className={`w-4 h-4 transition-transform ${openLevel2Menu === item.label ? 'rotate-90' : ''}`} />
                          )}
                        </button>
                        
                        {item.subItems && (
                          <AnimatePresence>
                            {openLevel2Menu === item.label && (
                              <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden grid gap-1 pl-6 border-l border-primary/10 ml-4 mt-1"
                              >
                                {item.subItems.map((sub) => (
                                  <div key={sub.label}>
                                    <button 
                                      onClick={() => {
                                        if (sub.subItems) {
                                          if (sub.isCategory) {
                                            setSelectedFolder({ label: sub.label, items: sub.subItems });
                                            setCurrentPage('folder');
                                            setIsSidebarOpen(false);
                                          } else {
                                            const isOpening = openLevel3Menu !== sub.label;
                                            setOpenLevel3Menu(isOpening ? sub.label : null);
                                            if (!isOpening) {
                                              setOpenLevel4Menu(null);
                                            }
                                          }
                                        }
                                      }}
                                      className="flex items-center justify-between w-full p-2 rounded-lg hover:bg-primary/5 text-primary/70 text-[10px] font-bold transition-colors text-left"
                                    >
                                      <div className="flex items-center gap-3">
                                        <sub.icon className="w-3 h-3 opacity-60" />
                                        {sub.label}
                                      </div>
                                      {sub.subItems && (
                                        <ChevronRight className={`w-3 h-3 transition-transform ${openLevel3Menu === sub.label ? 'rotate-90' : ''}`} />
                                      )}
                                    </button>
                                    
                                    {sub.subItems && (
                                      <AnimatePresence>
                                        {openLevel3Menu === sub.label && (
                                          <motion.div 
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden grid gap-1 pl-6 border-l border-primary/5 ml-2 mt-1"
                                          >
                                            {sub.subItems.map((subItem) => (
                                              <div key={subItem.label}>
                                                <button 
                                                  onClick={() => {
                                                    if (subItem.subItems) {
                                                      if (subItem.isCategory) {
                                                        setSelectedFolder({ label: subItem.label, items: subItem.subItems });
                                                        setCurrentPage('folder');
                                                        setIsSidebarOpen(false);
                                                      } else {
                                                        setOpenLevel4Menu(openLevel4Menu === subItem.label ? null : subItem.label);
                                                      }
                                                    }
                                                  }}
                                                  className="flex items-center justify-between w-full p-1.5 rounded-md hover:bg-primary/5 text-primary/60 text-[9px] font-bold transition-colors text-left"
                                                >
                                                  <div className="flex items-center gap-2">
                                                    <subItem.icon className="w-2.5 h-2.5 opacity-50" />
                                                    {subItem.label}
                                                  </div>
                                                  {subItem.subItems && (
                                                    <ChevronRight className={`w-2.5 h-2.5 transition-transform ${openLevel4Menu === subItem.label ? 'rotate-90' : ''}`} />
                                                  )}
                                                </button>

                                                {subItem.subItems && (
                                                  <AnimatePresence>
                                                    {openLevel4Menu === subItem.label && (
                                                      <motion.div 
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        className="overflow-hidden grid gap-1 pl-4 border-l border-primary/5 ml-2 mt-1"
                                                      >
                                                        {subItem.subItems.map((leaf) => (
                                                          <button 
                                                            key={leaf.label}
                                                            className="flex items-center gap-2 p-1 rounded-md hover:bg-primary/5 text-primary/50 text-[8px] font-bold transition-colors text-left"
                                                          >
                                                            <leaf.icon className="w-2 h-2 opacity-40" />
                                                            {leaf.label}
                                                          </button>
                                                        ))}
                                                      </motion.div>
                                                    )}
                                                  </AnimatePresence>
                                                )}
                                              </div>
                                            ))}
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                    )}
                                  </div>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <a 
                  href="https://iteraimacidadao.rr.gov.br/cadastrousuarioexterno/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-secondary font-bold text-sm w-full p-2 rounded-xl hover:bg-primary/5 transition-colors"
                >
                  <Wallet className="w-5 h-5" />
                  ITERAIMA CIDADÃO
                </a>
                <div>
                  <div 
                    onClick={() => setShowInstitucionalSub(!showInstitucionalSub)}
                    className="flex items-center justify-between gap-3 text-secondary font-bold text-sm w-full p-2 rounded-xl hover:bg-primary/5 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Landmark className="w-5 h-5" />
                      INSTITUCIONAL
                    </div>
                    <ChevronRight className={`w-4 h-4 transition-transform ${showInstitucionalSub ? 'rotate-90' : ''}`} />
                  </div>
                  <AnimatePresence>
                    {showInstitucionalSub && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden grid gap-2 pl-4 border-l-2 border-primary/10 ml-4 mt-2"
                      >
                        {institucionalItems.map((item) => (
                          <button 
                            key={item.label}
                            onClick={() => {
                              if (item.label === 'PRESIDÊNCIA') setCurrentPage('presidencia');
                              if (item.label === 'DIRETORIAS') setCurrentPage('diretorias');
                              if (item.label === 'GALERIA DE PRESIDENTES') setCurrentPage('galeria');
                              setIsSidebarOpen(false);
                            }}
                            className="flex items-center gap-3 p-3 rounded-xl hover:bg-primary/5 text-primary text-xs font-bold transition-colors text-left"
                          >
                            <item.icon className="w-4 h-4 opacity-60" />
                            {item.label}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div>
                  <div 
                    onClick={() => setShowLegislacaoSub(!showLegislacaoSub)}
                    className="flex items-center justify-between gap-3 text-secondary font-bold text-sm w-full p-2 rounded-xl hover:bg-primary/5 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Gavel className="w-5 h-5" />
                      LEGISLAÇÃO
                    </div>
                    <ChevronRight className={`w-4 h-4 transition-transform ${showLegislacaoSub ? 'rotate-90' : ''}`} />
                  </div>
                  <AnimatePresence>
                    {showLegislacaoSub && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden grid gap-2 pl-4 border-l-2 border-primary/10 ml-4 mt-2"
                      >
                        {legislacaoItems.map((item) => (
                          <div key={item.label}>
                            <button 
                              onClick={() => {
                                if (item.subItems) {
                                  if (item.isCategory) {
                                    setSelectedFolder({ label: item.label, items: item.subItems });
                                    setCurrentPage('folder');
                                    setIsSidebarOpen(false);
                                  } else {
                                    const isOpening = openLevel2Menu !== item.label;
                                    setOpenLevel2Menu(isOpening ? item.label : null);
                                    if (!isOpening) {
                                      setOpenLevel3Menu(null);
                                      setOpenLevel4Menu(null);
                                    }
                                  }
                                }
                              }}
                              className="flex items-center justify-between w-full p-3 rounded-xl hover:bg-primary/5 text-primary text-xs font-bold transition-colors text-left"
                            >
                              <div className="flex items-center gap-3">
                                <item.icon className="w-4 h-4 opacity-60" />
                                {item.label}
                              </div>
                              {item.subItems && !item.isCategory && (
                                <ChevronRight className={`w-4 h-4 transition-transform ${openLevel2Menu === item.label ? 'rotate-90' : ''}`} />
                              )}
                            </button>

                            {item.subItems && !item.isCategory && (
                              <AnimatePresence>
                                {openLevel2Menu === item.label && (
                                  <motion.div 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden grid gap-1 pl-6 border-l border-primary/10 ml-4 mt-1"
                                  >
                                    {item.subItems.map((sub) => (
                                      <button 
                                        key={sub.label}
                                        onClick={() => {
                                          if (sub.subItems) {
                                            setSelectedFolder({ label: sub.label, items: sub.subItems });
                                            setCurrentPage('folder');
                                            setIsSidebarOpen(false);
                                          }
                                        }}
                                        className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-primary/5 text-primary/70 text-[10px] font-bold transition-colors text-left"
                                      >
                                        <sub.icon className="w-3 h-3 opacity-60" />
                                        {sub.label}
                                      </button>
                                    ))}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            )}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <button 
                  onClick={() => {
                    setCurrentPage('news');
                    setIsSidebarOpen(false);
                  }}
                  className={`flex items-center gap-3 font-bold text-sm w-full p-2 rounded-xl transition-colors ${currentPage === 'news' ? 'bg-primary text-white' : 'text-secondary hover:bg-primary/5'}`}
                >
                  <Rss className="w-5 h-5" />
                  NOTÍCIAS
                </button>

                {user && (
                  <button 
                    onClick={() => {
                      setCurrentPage('admin');
                      setIsSidebarOpen(false);
                    }}
                    className={`flex items-center gap-3 font-bold text-sm w-full p-2 rounded-xl transition-colors ${currentPage === 'admin' ? 'bg-primary text-white' : 'text-secondary hover:bg-primary/5'}`}
                  >
                    <Plus className="w-5 h-5" />
                    PUBLICAR NOTÍCIA
                  </button>
                )}
              </div>

                <div className="mt-auto pt-6 border-t border-primary/10">
                  <div className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-4 px-2">Links Úteis</div>
                  <div className="grid gap-2">
                    {governoLinks.map((link) => (
                      <a 
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-primary/5 text-secondary text-[10px] font-bold transition-colors"
                      >
                        <link.icon className="w-3.5 h-3.5 opacity-60" />
                        {link.label}
                      </a>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-secondary text-xs font-medium mt-6">
                    <Landmark className="w-4 h-4 opacity-40" />
                    Governo de Roraima
                  </div>
                </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* TopAppBar */}
      <header className="sticky top-0 w-full z-50 bg-background/95 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,34,2,0.06)] flex justify-between items-center px-6 h-16">
        <div 
          onClick={() => setIsSidebarOpen(true)}
          className="flex items-center gap-3 active:scale-95 duration-200 cursor-pointer"
        >
          <Menu className="text-primary w-6 h-6" />
          <img 
            src={logoUrl} 
            alt="ITERAIMA Logo" 
            className="h-10 w-auto object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-full hover:bg-primary/5 transition-colors">
            <Search className="text-primary w-6 h-6" />
          </button>
        </div>
      </header>

      <main className="relative">
        {currentPage === 'home' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Hero Section */}
            <section className="relative min-h-[500px] md:min-h-[560px] w-full flex items-end p-6 md:p-10 pb-24 md:pb-28 overflow-hidden">
              <div className="absolute inset-0 z-0">
                <a href={coverPhotoUrl} target="_blank" rel="noopener noreferrer" className="block w-full h-full group">
                  <img 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    src={coverPhotoUrl} 
                    alt="Aerial view of Roraima rainforest"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/45 to-transparent"></div>
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-white/20 backdrop-blur-md p-2 rounded-full">
                    <ExternalLink className="text-white w-4 h-4" />
                  </div>
                </a>
              </div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 max-w-xl mb-2"
              >
                <span className="inline-block px-3 py-1 bg-primary-container text-on-primary text-[10px] font-bold uppercase tracking-widest rounded-full mb-3 shadow-sm">
                  Governo de Roraima
                </span>
                <h1 className="text-3xl md:text-5xl font-extrabold text-white font-headline leading-tight tracking-tight mb-4 drop-shadow-sm">
                  Instituto de Terras e Colonização de Roraima
                </h1>
                <p className="text-white/95 text-sm md:text-base leading-relaxed max-w-lg drop-shadow-sm font-medium">
                  Trabalhando na regularização fundiária e no desenvolvimento sustentável do nosso estado, garantindo segurança jurídica ao produtor.
                </p>
              </motion.div>
            </section>

            {/* Service Grid */}
            <section className="px-6 -mt-10 md:-mt-12 relative z-20">
              <div className="grid grid-cols-2 gap-4">
                {/* Transparência */}
                <div className="relative">
                  <motion.div 
                    whileHover={{ y: -4 }}
                    onClick={() => setShowTransparenciaSub(!showTransparenciaSub)}
                    className={`bg-surface-container-lowest p-6 rounded-3xl shadow-[0_8px_32px_rgba(0,34,2,0.06)] flex flex-col items-center justify-center text-center gap-3 cursor-pointer transition-all duration-300 ${showTransparenciaSub ? 'ring-2 ring-primary' : ''}`}
                  >
                    <div className="w-14 h-14 bg-surface-container-high rounded-full flex items-center justify-center text-primary">
                      {showTransparenciaSub ? <X className="w-8 h-8" /> : <Eye className="w-8 h-8" />}
                    </div>
                    <span className="font-headline font-bold text-primary text-sm">Transparência</span>
                  </motion.div>

                  <AnimatePresence>
                    {showTransparenciaSub && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 10 }}
                        className="absolute top-full left-0 w-full mt-2 bg-white rounded-3xl shadow-2xl p-4 z-30 grid gap-2"
                      >
                        {transparenciaItems.map((sub) => (
                          <div key={sub.label}>
                            <button 
                              onClick={() => {
                                if (sub.subItems) {
                                  if (sub.isCategory) {
                                    setSelectedFolder({ label: sub.label, items: sub.subItems });
                                    setCurrentPage('folder');
                                    setShowTransparenciaSub(false);
                                    scrollToTop();
                                    return;
                                  }
                                  const isOpening = openLevel2Menu !== sub.label;
                                  setOpenLevel2Menu(isOpening ? sub.label : null);
                                  if (!isOpening) {
                                    setOpenLevel3Menu(null);
                                    setOpenLevel4Menu(null);
                                  }
                                }
                              }}
                              className="flex items-center justify-between w-full p-3 rounded-2xl hover:bg-primary/5 text-primary text-xs font-bold transition-colors text-left"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                  <sub.icon className="w-4 h-4" />
                                </div>
                                {sub.label}
                              </div>
                              {sub.subItems && !sub.isCategory && (
                                <ChevronRight className={`w-4 h-4 transition-transform ${openLevel2Menu === sub.label ? 'rotate-90' : ''}`} />
                              )}
                            </button>
                            
                            {sub.subItems && (
                              <AnimatePresence>
                                {openLevel2Menu === sub.label && (
                                  <motion.div 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden grid gap-1 pl-12 border-l border-primary/10 ml-4 mt-1"
                                  >
                                    {sub.subItems.map((item) => (
                                      <div key={item.label}>
                                        <button 
                                          onClick={() => {
                                            if (item.subItems) {
                                              if (item.isCategory) {
                                                setSelectedFolder({ label: item.label, items: item.subItems });
                                                setCurrentPage('folder');
                                                setShowTransparenciaSub(false);
                                              } else {
                                                const isOpening = openLevel3Menu !== item.label;
                                                setOpenLevel3Menu(isOpening ? item.label : null);
                                                if (!isOpening) {
                                                  setOpenLevel4Menu(null);
                                                }
                                              }
                                            }
                                          }}
                                          className="flex items-center justify-between w-full p-2 rounded-lg hover:bg-primary/5 text-primary/70 text-[10px] font-bold transition-colors text-left"
                                        >
                                          <div className="flex items-center gap-3">
                                            <item.icon className="w-3 h-3 opacity-60" />
                                            {item.label}
                                          </div>
                                          {item.subItems && (
                                            <ChevronRight className={`w-3 h-3 transition-transform ${openLevel3Menu === item.label ? 'rotate-90' : ''}`} />
                                          )}
                                        </button>
                                        
                                        {item.subItems && (
                                          <AnimatePresence>
                                            {openLevel3Menu === item.label && (
                                              <motion.div 
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="overflow-hidden grid gap-1 pl-6 border-l border-primary/5 ml-2 mt-1"
                                              >
                                                {item.subItems.map((subItem) => (
                                                  <div key={subItem.label}>
                                                    <button 
                                                      onClick={() => {
                                                        if (subItem.subItems) {
                                                          if (subItem.isCategory) {
                                                            setSelectedFolder({ label: subItem.label, items: subItem.subItems });
                                                            setCurrentPage('folder');
                                                            setShowTransparenciaSub(false);
                                                          } else {
                                                            setOpenLevel4Menu(openLevel4Menu === subItem.label ? null : subItem.label);
                                                          }
                                                        }
                                                      }}
                                                      className="flex items-center justify-between w-full p-1.5 rounded-md hover:bg-primary/5 text-primary/60 text-[9px] font-bold transition-colors text-left"
                                                    >
                                                      <div className="flex items-center gap-2">
                                                        <subItem.icon className="w-2.5 h-2.5 opacity-50" />
                                                        {subItem.label}
                                                      </div>
                                                      {subItem.subItems && (
                                                        <ChevronRight className={`w-2.5 h-2.5 transition-transform ${openLevel4Menu === subItem.label ? 'rotate-90' : ''}`} />
                                                      )}
                                                    </button>

                                                    {subItem.subItems && (
                                                      <AnimatePresence>
                                                        {openLevel4Menu === subItem.label && (
                                                          <motion.div 
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: 'auto', opacity: 1 }}
                                                            exit={{ height: 0, opacity: 0 }}
                                                            className="overflow-hidden grid gap-1 pl-4 border-l border-primary/5 ml-2 mt-1"
                                                          >
                                                            {subItem.subItems.map((leaf) => (
                                                              <button 
                                                                key={leaf.label}
                                                                className="flex items-center gap-2 p-1 rounded-md hover:bg-primary/5 text-primary/50 text-[8px] font-bold transition-colors text-left"
                                                              >
                                                                <leaf.icon className="w-2 h-2 opacity-40" />
                                                                {leaf.label}
                                                              </button>
                                                            ))}
                                                          </motion.div>
                                                        )}
                                                      </AnimatePresence>
                                                    )}
                                                  </div>
                                                ))}
                                              </motion.div>
                                            )}
                                          </AnimatePresence>
                                        )}
                                      </div>
                                    ))}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            )}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Iteraima Cidadão */}
                <a 
                  href="https://iteraimacidadao.rr.gov.br/cadastrousuarioexterno/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-primary p-6 rounded-3xl shadow-[0_8px_32px_rgba(0,34,2,0.06)] flex flex-col items-center justify-center text-center gap-3 cursor-pointer hover:bg-primary-container transition-all active:scale-95"
                >
                  <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-white">
                    <Wallet className="w-8 h-8" />
                  </div>
                  <span className="font-headline font-bold text-white text-sm">Iteraima Cidadão</span>
                </a>

                {/* Institucional */}
                <div className="col-span-2 relative">
                  <motion.div 
                    whileHover={{ x: 4 }}
                    onClick={() => setShowInstitucionalSub(!showInstitucionalSub)}
                    className={`bg-surface-container-low p-6 rounded-3xl flex items-center justify-between cursor-pointer transition-all duration-300 ${showInstitucionalSub ? 'ring-2 ring-primary' : ''}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm">
                        {showInstitucionalSub ? <X className="w-6 h-6" /> : <Landmark className="w-6 h-6" />}
                      </div>
                      <div className="text-left">
                        <span className="block font-headline font-bold text-primary text-sm">Institucional</span>
                        <span className="text-[10px] text-secondary font-medium uppercase tracking-wider">Conheça o ITERAIMA</span>
                      </div>
                    </div>
                    <ChevronRight className={`text-secondary w-5 h-5 transition-transform ${showInstitucionalSub ? 'rotate-90' : ''}`} />
                  </motion.div>

                  <AnimatePresence>
                    {showInstitucionalSub && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 10 }}
                        className="absolute top-full left-0 w-full mt-2 bg-white rounded-3xl shadow-2xl p-4 z-30 grid gap-2"
                      >
                        {institucionalItems.map((sub) => (
                          <button 
                            key={sub.label}
                            onClick={() => {
                              if (sub.label === 'PRESIDÊNCIA') setCurrentPage('presidencia');
                              if (sub.label === 'DIRETORIAS') setCurrentPage('diretorias');
                              if (sub.label === 'GALERIA DE PRESIDENTES') setCurrentPage('galeria');
                              setShowInstitucionalSub(false);
                              scrollToTop();
                            }}
                            className="flex items-center gap-3 p-3 rounded-2xl hover:bg-primary/5 text-primary text-xs font-bold transition-colors text-left"
                          >
                            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                              <sub.icon className="w-4 h-4" />
                            </div>
                            {sub.label}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Legislação */}
                <div className="relative">
                  <motion.div 
                    whileHover={{ y: -4 }}
                    onClick={() => setShowLegislacaoSub(!showLegislacaoSub)}
                    className={`bg-surface-container-lowest p-6 rounded-3xl shadow-[0_8px_32px_rgba(0,34,2,0.06)] flex flex-col items-center justify-center text-center gap-3 cursor-pointer transition-all duration-300 ${showLegislacaoSub ? 'ring-2 ring-primary' : ''}`}
                  >
                    <div className="w-14 h-14 bg-surface-container-high rounded-full flex items-center justify-center text-primary">
                      {showLegislacaoSub ? <X className="w-8 h-8" /> : <Gavel className="w-8 h-8" />}
                    </div>
                    <span className="font-headline font-bold text-primary text-sm">Legislação</span>
                  </motion.div>

                  <AnimatePresence>
                    {showLegislacaoSub && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 10 }}
                        className="absolute top-full left-0 w-full mt-2 bg-white rounded-3xl shadow-2xl p-4 z-30 grid gap-2"
                      >
                        {legislacaoItems.map((sub) => (
                          <div key={sub.label}>
                            <button 
                              onClick={() => {
                                if (sub.subItems) {
                                  if (sub.isCategory) {
                                    setSelectedFolder({ label: sub.label, items: sub.subItems });
                                    setCurrentPage('folder');
                                    setShowLegislacaoSub(false);
                                    scrollToTop();
                                  } else {
                                    const isOpening = openLevel2Menu !== sub.label;
                                    setOpenLevel2Menu(isOpening ? sub.label : null);
                                    if (!isOpening) {
                                      setOpenLevel3Menu(null);
                                      setOpenLevel4Menu(null);
                                    }
                                  }
                                }
                              }}
                              className="flex items-center justify-between w-full p-3 rounded-2xl hover:bg-primary/5 text-primary text-xs font-bold transition-colors text-left"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                  <sub.icon className="w-4 h-4" />
                                </div>
                                {sub.label}
                              </div>
                              {sub.subItems && !sub.isCategory && (
                                <ChevronRight className={`w-4 h-4 transition-transform ${openLevel2Menu === sub.label ? 'rotate-90' : ''}`} />
                              )}
                            </button>

                            {sub.subItems && !sub.isCategory && (
                              <AnimatePresence>
                                {openLevel2Menu === sub.label && (
                                  <motion.div 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden grid gap-1 pl-12 border-l border-primary/10 ml-4 mt-1"
                                  >
                                    {sub.subItems.map((item) => (
                                      <button 
                                        key={item.label}
                                        onClick={() => {
                                          if (item.subItems) {
                                            setSelectedFolder({ label: item.label, items: item.subItems });
                                            setCurrentPage('folder');
                                            setShowLegislacaoSub(false);
                                            scrollToTop();
                                          }
                                        }}
                                        className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-primary/5 text-primary/70 text-[10px] font-bold transition-colors text-left"
                                      >
                                        <item.icon className="w-3 h-3 opacity-60" />
                                        {item.label}
                                      </button>
                                    ))}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            )}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Notícias */}
                <motion.div 
                  whileHover={{ y: -4 }}
                  onClick={() => setCurrentPage('news')}
                  className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_8px_32px_rgba(0,34,2,0.06)] flex flex-col items-center justify-center text-center gap-3 cursor-pointer"
                >
                  <div className="w-14 h-14 bg-surface-container-high rounded-full flex items-center justify-center text-primary">
                    <Rss className="w-8 h-8" />
                  </div>
                  <span className="font-headline font-bold text-primary text-sm">Notícias</span>
                </motion.div>
              </div>
            </section>

            {/* Painel de Indicadores de Titulação - Sistema REGULARIZA */}
            <IndicadoresRegulariza className="mt-12 px-6" />

            {/* News Section (Destaques) */}
            <section className="mt-12 px-6">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <span className="text-primary font-bold text-xs uppercase tracking-[0.2em]">Fique por dentro</span>
                  <h2 className="text-3xl font-black text-on-surface font-headline leading-none mt-1">Destaques</h2>
                </div>
                <button 
                  onClick={() => setCurrentPage('news')}
                  className="text-primary font-bold text-sm border-b-2 border-primary/20 pb-1"
                >
                  Ver todas
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {isLoading ? (
                  <div className="flex justify-center py-12 col-span-full">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : newsList.length > 0 ? (
                  newsList.slice(0, 3).map((news) => (
                    <article 
                      key={news.id} 
                      onClick={() => {
                        setSelectedNews(news);
                        setCurrentPage('news-detail');
                        scrollToTop();
                      }}
                      className="group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-primary/5 flex flex-col"
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container-low">
                        <img 
                          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105" 
                          src={news.image_url || IMAGES.news1} 
                          alt={news.title}
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-4 left-4">
                          <span className="px-3 py-1 bg-white/90 glass text-primary text-[10px] font-bold rounded-full uppercase tracking-widest">{news.category}</span>
                        </div>
                      </div>
                      <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 text-[10px] text-secondary font-bold uppercase tracking-widest mb-2">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(news.created_at!).toLocaleDateString('pt-BR')}</span>
                          </div>
                          <h3 className="text-xl font-black text-on-surface font-headline leading-tight group-hover:text-primary transition-colors line-clamp-2">
                            {news.title}
                          </h3>
                        </div>
                        <p className="text-sm text-secondary leading-relaxed line-clamp-2">
                          {stripHtml(news.content)}
                        </p>
                      </div>
                    </article>
                  ))
                ) : (
                  <p className="text-center text-secondary py-8 col-span-full">Nenhuma notícia em destaque.</p>
                )}
              </div>
            </section>

          </motion.div>
        )}

        {currentPage === 'news' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-6 py-8"
          >
            <div className="mb-8">
              <span className="text-primary font-bold text-xs uppercase tracking-[0.2em]">Feed de Notícias</span>
              <h2 className="text-3xl font-black text-on-surface font-headline leading-none mt-1">Notícias</h2>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {newsList.map((news) => (
                  <article 
                    key={news.id} 
                    onClick={() => {
                      setSelectedNews(news);
                      setCurrentPage('news-detail');
                      scrollToTop();
                    }}
                    className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-primary/5 group cursor-pointer flex flex-col"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container-low">
                      <img 
                        src={news.image_url || IMAGES.news1} 
                        alt={news.title}
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 bg-primary text-white text-[10px] font-bold rounded-full uppercase">
                          {news.category}
                        </span>
                      </div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2 text-[10px] text-secondary font-medium uppercase tracking-wider">
                            <Calendar className="w-3 h-3" />
                            <span>
                              {new Date(news.created_at).toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                          {user && (user.role === 'admin' || user.role === 'editor') && (
                            <div className="flex items-center gap-2">
                              {deletingId === news.id ? (
                                <div className="flex items-center gap-1">
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteNews(news.id);
                                    }}
                                    className="px-3 py-1 bg-red-500 text-white text-[10px] font-bold rounded-lg hover:bg-red-600 transition-colors"
                                  >
                                    CONFIRMAR
                                  </button>
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDeletingId(null);
                                    }}
                                    className="px-3 py-1 bg-gray-200 text-gray-600 text-[10px] font-bold rounded-lg hover:bg-gray-300 transition-colors"
                                  >
                                    CANCELAR
                                  </button>
                                </div>
                              ) : (
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeletingId(news.id);
                                  }}
                                  className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                  title="Excluir notícia"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-on-surface font-headline mb-3 group-hover:text-primary transition-colors">
                          {news.title}
                        </h3>
                      </div>
                      <div 
                        className="text-sm text-on-surface-variant leading-relaxed line-clamp-3 quill-content"
                        dangerouslySetInnerHTML={{ __html: news.content }}
                      />
                    </div>
                  </article>
                ))}
                {newsList.length === 0 && (
                  <div className="text-center py-20 text-secondary">
                    <Newspaper className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p>Nenhuma notícia publicada ainda.</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {currentPage === 'news-detail' && selectedNews && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-6 py-8"
          >
            <button 
              onClick={() => setCurrentPage('home')}
              className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest mb-8 hover:bg-primary/5 px-4 py-2 rounded-xl transition-all w-fit"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar para Início
            </button>

            <article className="bg-white rounded-[40px] overflow-hidden shadow-2xl shadow-primary/5 border border-primary/5 max-w-4xl mx-auto">
              <div className="relative bg-surface-container-low p-4 sm:p-6 md:p-8 flex items-center justify-center overflow-hidden border-b border-primary/5">
                <div className="relative w-full max-w-md aspect-[4/5] rounded-3xl overflow-hidden shadow-xl border border-primary/10 bg-white">
                  <img 
                    src={selectedNews.image_url || IMAGES.news1} 
                    alt={selectedNews.title}
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-full uppercase tracking-wider shadow-lg">
                      {selectedNews.category}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="p-8 md:p-12 font-main">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-primary/10">
                  <div className="flex items-center gap-3 text-secondary font-medium uppercase tracking-widest text-[10px]">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span>{new Date(selectedNews.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                  </div>

                  <button
                    id="listen-news-btn"
                    onClick={() => {
                      if ('speechSynthesis' in window) {
                        window.speechSynthesis.cancel();
                        const cleanContent = stripHtml(selectedNews.content);
                        const utterance = new SpeechSynthesisUtterance(
                          `${selectedNews.title}. Categoria: ${selectedNews.category}. Conteúdo da notícia: ${cleanContent}`
                        );
                        utterance.lang = 'pt-BR';
                        const voices = window.speechSynthesis.getVoices();
                        const ptVoice = voices.find(v => v.lang.includes('pt-BR') || v.lang.includes('pt_BR'));
                        if (ptVoice) utterance.voice = ptVoice;
                        window.speechSynthesis.speak(utterance);
                        toast.success('Iniciando leitura por áudio da notícia completa.', { id: 'news-audio' });
                      } else {
                        toast.error('Navegador não suporta síntese de voz.');
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/15 text-primary rounded-xl font-bold text-xs uppercase tracking-wider transition-all"
                    title="Ouvir esta notícia completa em áudio"
                  >
                    <Volume2 className="w-4 h-4" />
                    Ouvir Notícia
                  </button>
                </div>
                
                <h1 className="text-3xl md:text-5xl font-black text-on-surface font-headline leading-tight mb-8">
                  {selectedNews.title}
                </h1>
                
                <div 
                  className="prose prose-primary max-w-none text-lg text-on-surface-variant leading-relaxed quill-content"
                  dangerouslySetInnerHTML={{ __html: selectedNews.content }}
                />
              </div>
            </article>
          </motion.div>
        )}

        {currentPage === 'folder' && selectedFolder && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="px-6 py-8 min-h-[60vh]"
          >
            <div className="flex items-center gap-4 mb-8">
              <button 
                onClick={() => {
                  if (selectedMonth) {
                    setSelectedMonth(null);
                  } else if (selectedYear) {
                    setSelectedYear(null);
                  } else {
                    setCurrentPage('home');
                    setSelectedFolder(null);
                  }
                }}
                className="p-3 rounded-2xl bg-primary/10 text-primary hover:bg-primary/20 transition-all active:scale-90"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <span className="text-primary font-bold text-xs uppercase tracking-[0.2em]">
                  {legislacaoItems.some(i => i.label === selectedFolder.label || (i.subItems && i.subItems.some(s => s.label === selectedFolder.label))) ? 'Legislação' : 'Transparência'}
                </span>
                <h2 className="text-3xl font-black text-on-surface font-headline leading-none mt-1">{selectedFolder.label}</h2>
              </div>
            </div>

            {!selectedYear ? (
              <div className="grid grid-cols-2 gap-4">
                {selectedFolder.items.map((item) => (
                  <motion.div
                    key={item.label}
                    onClick={() => setSelectedYear(item.label)}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-white p-8 rounded-[2.5rem] shadow-[0_8px_32px_rgba(0,34,2,0.06)] border border-primary/5 flex flex-col items-center justify-center text-center gap-4 cursor-pointer group hover:border-primary/20 transition-all"
                  >
                    <div className="w-16 h-16 bg-primary/5 rounded-3xl flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors">
                      <Folder className="w-8 h-8" />
                    </div>
                    <span className="font-headline font-bold text-primary text-sm uppercase tracking-wider">{item.label}</span>
                  </motion.div>
                ))}
              </div>
            ) : (selectedFolder.items.find(i => i.label === selectedYear)?.subItems && selectedFolder.items.find(i => i.label === selectedYear)!.subItems!.length > 0 && !selectedMonth) ? (
              <div className="grid grid-cols-2 gap-4">
                {selectedFolder.items.find(i => i.label === selectedYear)?.subItems?.map((month: any) => (
                  <motion.div
                    key={month.label}
                    onClick={() => setSelectedMonth(month.label)}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-white p-6 rounded-[2rem] shadow-[0_8px_32px_rgba(0,34,2,0.06)] border border-primary/5 flex flex-col items-center justify-center text-center gap-3 cursor-pointer group hover:border-primary/20 transition-all"
                  >
                    <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors">
                      <Clock className="w-6 h-6" />
                    </div>
                    <span className="font-headline font-bold text-primary text-xs uppercase tracking-wider">{month.label}</span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-2">
                    <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      Ano: {selectedYear}
                    </span>
                    {selectedMonth && (
                      <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                        Mês: {selectedMonth}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid gap-3">
                  {documents
                    .filter(doc => 
                      normalizeStr(doc.category) === normalizeStr(selectedFolder.label) && 
                      normalizeStr(doc.year) === normalizeStr(selectedYear) &&
                      (!selectedMonth || normalizeStr(doc.month) === normalizeStr(selectedMonth))
                    )
                    .map(doc => (
                      <div key={doc.id} className="bg-white p-4 rounded-2xl border border-primary/5 flex items-center justify-between group hover:border-primary/20 transition-all shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center text-primary">
                            <File className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="block text-sm font-bold text-primary break-words">{doc.name}</span>
                            <span className="text-[10px] text-secondary font-medium uppercase tracking-wider">
                              PDF • {new Date(doc.upload_date).toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <a 
                            href={doc.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="p-2 text-primary hover:bg-primary/5 rounded-full transition-all"
                          >
                            <Download className="w-5 h-5" />
                          </a>
                          {(user?.role === 'admin' || user?.role === 'editor') && (
                            <button 
                              onClick={() => handleDeleteDocument(doc.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-all"
                              title="Excluir Documento"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  {documents.filter(doc => 
                    normalizeStr(doc.category) === normalizeStr(selectedFolder.label) && 
                    normalizeStr(doc.year) === normalizeStr(selectedYear) &&
                    (!selectedMonth || normalizeStr(doc.month) === normalizeStr(selectedMonth))
                  ).length === 0 && (
                    <div className="text-center py-12 bg-surface-container-low rounded-3xl border border-dashed border-primary/20">
                      <File className="w-12 h-12 mx-auto mb-4 opacity-10 text-primary" />
                      <p className="text-xs text-secondary font-medium">Nenhum documento encontrado para este período.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-12 p-6 bg-primary/5 rounded-3xl border border-primary/10">
              <div className="flex items-center gap-3 text-primary mb-2">
                <HelpCircle className="w-5 h-5" />
                <span className="font-bold text-sm uppercase tracking-wider">Informação</span>
              </div>
              <p className="text-xs text-secondary leading-relaxed">
                Selecione o ano desejado para acessar os documentos e relatórios correspondentes à categoria <strong>{selectedFolder.label}</strong>.
              </p>
            </div>
          </motion.div>
        )}

        {currentPage === 'admin' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-6 py-8"
          >
            {!isAuthReady ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
              </div>
            ) : !user ? (
              <div className="max-w-md mx-auto bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
                    {isRegistering ? <UserPlus className="w-8 h-8" /> : <LogIn className="w-8 h-8" />}
                  </div>
                  <h2 className="text-2xl font-black text-primary uppercase tracking-wider font-headline">
                    {isRegistering ? 'Criar Conta' : 'Acesso Restrito'}
                  </h2>
                  <p className="text-xs text-secondary mt-2">
                    {isRegistering 
                      ? 'Cadastre-se para solicitar acesso ao painel administrativo.' 
                      : 'Somente usuários autorizados podem publicar notícias.'}
                  </p>
                </div>

                <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">E-mail</label>
                    <input 
                      type="email" 
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                      placeholder="seu@email.com"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Senha</label>
                    <input 
                      type="password" 
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  
                  {loginError && (
                    <p className="text-red-500 text-xs font-bold text-center">{loginError}</p>
                  )}
                  
                  {registerSuccess && (
                    <p className="text-green-600 text-xs font-bold text-center bg-green-50 p-3 rounded-xl border border-green-100">
                      Cadastro realizado! Aguarde a aprovação de um administrador.
                    </p>
                  )}

                  <button 
                    type="submit"
                    className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/20 active:scale-95 transition-all mt-4"
                  >
                    {isRegistering ? 'SOLICITAR ACESSO' : 'ENTRAR'}
                  </button>

                  <div className="text-center mt-6">
                    <button 
                      type="button"
                      onClick={() => {
                        setIsRegistering(!isRegistering);
                        setLoginError('');
                      }}
                      className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline"
                    >
                      {isRegistering ? 'JÁ TENHO CONTA (ENTRAR)' : 'NÃO TEM CONTA? CADASTRE-SE AGORA'}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-black text-on-surface font-headline leading-none">Painel Administrativo</h2>
                    <p className="text-xs text-secondary mt-2">Olá, {user?.email}</p>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-red-500 font-bold text-xs uppercase tracking-widest hover:bg-red-50 px-4 py-2 rounded-xl transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    Sair
                  </button>
                </div>

                {/* Admin Tabs */}
                {user && (
                  <div className="flex flex-wrap gap-2 mb-8 bg-white p-1.5 rounded-2xl shadow-sm border border-primary/5">
                    {(user.role === 'admin' || user.role === 'editor') && (
                      <button 
                        onClick={() => setAdminTab('publish')}
                        className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-3 px-3 rounded-xl font-bold text-xs transition-all ${adminTab === 'publish' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-secondary hover:bg-primary/5'}`}
                      >
                        <Newspaper className="w-4 h-4" />
                        NOTÍCIAS
                      </button>
                    )}
                    {user.role === 'admin' && (
                      <button 
                        onClick={() => setAdminTab('users')}
                        className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-3 px-3 rounded-xl font-bold text-xs transition-all ${adminTab === 'users' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-secondary hover:bg-primary/5'}`}
                      >
                        <UsersRound className="w-4 h-4" />
                        USUÁRIOS
                        {pendingUsers.length > 0 && (
                          <span className="bg-red-500 text-white text-[8px] px-1.5 py-0.5 rounded-full animate-pulse ml-1">
                            {pendingUsers.length}
                          </span>
                        )}
                      </button>
                    )}
                    {(user.role === 'admin' || user.role === 'editor') && (
                      <button 
                        onClick={() => setAdminTab('documents')}
                        className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-3 px-3 rounded-xl font-bold text-xs transition-all ${adminTab === 'documents' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-secondary hover:bg-primary/5'}`}
                      >
                        <Folder className="w-4 h-4" />
                        DOCUMENTOS
                      </button>
                    )}
                    <button 
                      onClick={() => setAdminTab('settings')}
                      className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-3 px-3 rounded-xl font-bold text-xs transition-all ${adminTab === 'settings' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-secondary hover:bg-primary/5'}`}
                    >
                      <Settings className="w-4 h-4" />
                      CONFIGURAÇÕES
                    </button>
                    {(user.role === 'admin' || user.role === 'editor') && (
                      <button 
                        onClick={() => {
                          setAdminTab('regulariza');
                          fetchRegularizaStatus();
                        }}
                        className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-3 px-3 rounded-xl font-bold text-xs transition-all ${adminTab === 'regulariza' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-secondary hover:bg-primary/5'}`}
                      >
                        <ShieldCheck className="w-4 h-4" />
                        REGULARIZA
                      </button>
                    )}
                    {user.role === 'admin' && (
                      <button 
                        onClick={() => setAdminTab('logs')}
                        className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-3 px-3 rounded-xl font-bold text-xs transition-all ${adminTab === 'logs' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-secondary hover:bg-primary/5'}`}
                      >
                        <Activity className="w-4 h-4" />
                        LOGS
                      </button>
                    )}
                  </div>
                )}

                {adminTab === 'publish' && (
                  <div className="space-y-8">
                    <form onSubmit={handlePublish} className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5 space-y-6">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                            {editingNewsId ? <Settings className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                          </div>
                          <h3 className="text-lg font-black text-on-surface font-headline uppercase tracking-wider">
                            {editingNewsId ? 'Editar Notícia' : 'Nova Notícia'}
                          </h3>
                        </div>
                        {editingNewsId && (
                          <button 
                            type="button"
                            onClick={handleCancelEdit}
                            className="text-xs font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-all"
                          >
                            CANCELAR EDIÇÃO
                          </button>
                        )}
                      </div>
                      <div className="grid gap-6">
                        <div>
                          <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Título da Notícia</label>
                          <input 
                            type="text" 
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                            placeholder="Ex: Novo mutirão de regularização..."
                            required
                          />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Categoria</label>
                            <select 
                              value={newCategory}
                              onChange={(e) => setNewCategory(e.target.value)}
                              className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                            >
                              <option value="REGULARIZAÇÃO">REGULARIZAÇÃO</option>
                              <option value="INSTITUCIONAL">INSTITUCIONAL</option>
                              <option value="PRODUTOR RURAL">PRODUTOR RURAL</option>
                              <option value="AVISO">AVISO</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">
                              Imagem da Notícia (Padrão: 1080 x 1350 px)
                            </label>
                            <div className="relative">
                              <input 
                                type="file" 
                                accept="image/*"
                                onChange={handleNewsImageChange}
                                className="hidden"
                                id="news-image-upload"
                              />
                              <label 
                                htmlFor="news-image-upload"
                                className="w-full flex items-center justify-between bg-surface-container-low border-2 border-dashed border-primary/20 rounded-2xl px-4 py-3 text-sm cursor-pointer hover:bg-primary/5 transition-all"
                              >
                                <span className="text-secondary truncate text-xs">
                                  {newImageFile ? newImageFile.name : (newImageUrl ? 'Imagem atual mantida' : 'Selecionar imagem (1080 x 1350)...')}
                                </span>
                                <Image className="w-4 h-4 text-primary" />
                              </label>
                            </div>
                            <div className="flex items-center justify-between mt-1 px-1">
                              <span className="text-[10px] text-primary/80 font-bold">
                                Formato: 1080 x 1350 px (proporção vertical 4:5)
                              </span>
                              {(newImageFile || newImageUrl) && (
                                <span className="text-[9px] text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full">
                                  1080 x 1350
                                </span>
                              )}
                            </div>
                            {(newImageFile || newImageUrl) && (
                              <div className="mt-2.5 flex items-center gap-3 p-2.5 bg-surface-container-low rounded-2xl border border-primary/10">
                                <div className="w-12 aspect-[4/5] rounded-lg overflow-hidden shadow-sm border border-primary/20 shrink-0 bg-white">
                                  <img 
                                    src={newImageFile ? URL.createObjectURL(newImageFile) : newImageUrl} 
                                    alt="Pré-visualização 1080x1350"
                                    className="w-full h-full object-cover object-center"
                                  />
                                </div>
                                <div className="text-[11px] leading-tight">
                                  <span className="font-bold text-primary block">Prévia Padronizada</span>
                                  <span className="text-[10px] text-secondary">A imagem será salva na proporção 1080 x 1350 px.</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Conteúdo</label>
                          <div className="bg-surface-container-low rounded-2xl overflow-hidden border-none">
                            <ReactQuill 
                              theme="snow"
                              value={newContent}
                              onChange={setNewContent}
                              modules={quillModules}
                              placeholder="Escreva o corpo da notícia aqui..."
                              className="news-editor"
                            />
                          </div>
                        </div>
                      </div>

                      <button 
                        type="submit"
                        disabled={isPublishing}
                        className={`w-full ${isPublishing ? 'bg-gray-400' : 'bg-primary'} text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/20 active:scale-95 transition-all flex items-center justify-center gap-2`}
                      >
                        {isPublishing ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            {editingNewsId ? 'ATUALIZANDO...' : 'PUBLICANDO...'}
                          </>
                        ) : (
                          <>
                            {editingNewsId ? <Settings className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                            {editingNewsId ? 'ATUALIZAR NOTÍCIA' : 'PUBLICAR AGORA'}
                          </>
                        )}
                      </button>

                      {publishSuccess && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-green-50 text-green-600 p-4 rounded-2xl text-center text-sm font-bold border border-green-100 mt-4"
                        >
                          Notícia {editingNewsId ? 'atualizada' : 'publicada'} com sucesso!
                        </motion.div>
                      )}

                      {publishError && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-red-50 text-red-600 p-4 rounded-2xl text-center text-sm font-bold border border-red-100 mt-4"
                        >
                          {publishError}
                        </motion.div>
                      )}
                    </form>

                    {/* News Management List */}
                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                          <Newspaper className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-black text-on-surface font-headline leading-none">Gerenciar Notícias</h3>
                          <p className="text-xs text-secondary mt-1">Edite ou remova notícias publicadas</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {newsList.map((news) => (
                          <div key={news.id} className="bg-surface-container-low p-4 rounded-2xl flex items-center gap-4 border border-primary/5 group">
                            <div className="w-12 aspect-[4/5] rounded-xl overflow-hidden shadow-sm shrink-0 bg-surface-container-high border border-primary/10">
                              <img src={news.image_url} alt="" className="w-full h-full object-cover object-center" referrerPolicy="no-referrer" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-on-surface truncate">{news.title}</h4>
                              <p className="text-[10px] text-secondary uppercase tracking-widest mt-1">
                                {news.category} • {new Date(news.created_at!).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => handleEditNews(news)}
                                className="p-2 text-primary hover:bg-primary/10 rounded-xl transition-all"
                                title="Editar"
                              >
                                <Settings className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteNews(news.id)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                title="Excluir"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                        {newsList.length === 0 && (
                          <p className="text-center text-secondary py-8 italic">Nenhuma notícia publicada.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {adminTab === 'users' && user?.role === 'admin' && (
                  <div className="space-y-8">
                    {/* Pending Users */}
                    {pendingUsers.length > 0 && (
                      <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                        <div className="flex items-center gap-4 mb-8">
                          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                            <UserPlus className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-2xl font-black text-on-surface font-headline leading-none">Aprovações Pendentes</h3>
                            <p className="text-xs text-secondary mt-1">Usuários aguardando acesso ao sistema</p>
                          </div>
                        </div>
                        <div className="grid gap-4">
                          {pendingUsers.map((pendingUser) => (
                            <div key={pendingUser.id} className="bg-surface-container-low p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-primary/5">
                              <div>
                                <p className="font-bold text-on-surface">{pendingUser.email}</p>
                                <p className="text-[10px] text-secondary uppercase tracking-widest mt-1">Solicitado em: {new Date(pendingUser.created_at!).toLocaleDateString()}</p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <button 
                                  onClick={() => handleApproveUser(pendingUser.id, 'viewer')}
                                  className="bg-white text-primary border border-primary/10 px-4 py-2 rounded-xl text-[10px] font-bold hover:bg-primary hover:text-white transition-all shadow-sm"
                                >
                                  APROVAR COMO LEITOR
                                </button>
                                <button 
                                  onClick={() => handleApproveUser(pendingUser.id, 'editor')}
                                  className="bg-white text-primary border border-primary/10 px-4 py-2 rounded-xl text-[10px] font-bold hover:bg-primary hover:text-white transition-all shadow-sm"
                                >
                                  APROVAR COMO EDITOR
                                </button>
                                <button 
                                  onClick={() => handleRejectUser(pendingUser.id)}
                                  className="bg-red-50 text-red-500 px-4 py-2 rounded-xl text-[10px] font-bold hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                >
                                  REJEITAR
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* All Users List */}
                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                          <UsersRound className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-black text-on-surface font-headline leading-none">Todos os Usuários</h3>
                          <p className="text-xs text-secondary mt-1">Gerencie permissões e acessos existentes</p>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-primary/10">
                              <th className="pb-4 text-[10px] font-bold text-secondary uppercase tracking-widest">E-mail</th>
                              <th className="pb-4 text-[10px] font-bold text-secondary uppercase tracking-widest">Função</th>
                              <th className="pb-4 text-[10px] font-bold text-secondary uppercase tracking-widest">Data</th>
                              <th className="pb-4 text-[10px] font-bold text-secondary uppercase tracking-widest text-right">Ações</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-primary/5">
                            {allUsers.filter(u => u.role !== 'pending').map((u) => (
                              <tr key={u.id} className="group">
                                <td className="py-4 text-sm font-medium">{u.email}</td>
                                <td className="py-4">
                                  <span className={`text-[9px] font-bold px-2 py-1 rounded-full uppercase tracking-widest ${
                                    u.role === 'admin' ? 'bg-purple-100 text-purple-600' :
                                    u.role === 'editor' ? 'bg-blue-100 text-blue-600' :
                                    'bg-gray-100 text-gray-600'
                                  }`}>
                                    {u.role}
                                  </span>
                                </td>
                                <td className="py-4 text-xs text-secondary">{new Date(u.created_at!).toLocaleDateString()}</td>
                                <td className="py-4 text-right">
                                  {u.email !== user?.email && (
                                    <div className="flex items-center justify-end gap-2">
                                      <select 
                                        value={u.role}
                                        onChange={(e) => handleApproveUser(u.id, e.target.value as any)}
                                        className="bg-surface-container-low border-none rounded-lg px-2 py-1 text-[10px] font-bold focus:ring-1 focus:ring-primary"
                                      >
                                        <option value="admin">Admin</option>
                                        <option value="editor">Editor</option>
                                        <option value="viewer">Leitor</option>
                                      </select>
                                      <button 
                                        onClick={() => handleRejectUser(u.id)}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                        title="Remover Usuário"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {adminTab === 'documents' && (
                  <div className="space-y-8">
                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5 space-y-8">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                        <Upload className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-black text-on-surface font-headline leading-none">Upload de Documentos</h3>
                        <p className="text-xs text-secondary mt-1">Adicione arquivos ao Portal da Transparência</p>
                      </div>
                    </div>

                    <div className="grid gap-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Categoria</label>
                          <select 
                            value={uploadCategory}
                            onChange={(e) => setUploadCategory(e.target.value)}
                            className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                          >
                            {activeTransparencyCategories.map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Ano</label>
                            <select 
                              value={uploadYear}
                              onChange={(e) => setUploadYear(e.target.value)}
                              className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                            >
                              {[...availableYears].sort((a, b) => b.localeCompare(a)).map(y => (
                                <option key={y} value={y}>{y}</option>
                              ))}
                            </select>
                          </div>
                          {(() => {
                            const isMonthlyCategory = (category: string): boolean => {
                              let result = false;
                              const traverse = (node: MenuNode) => {
                                if (node.label === category && node.type === 'months') {
                                  result = true;
                                } else if (node.subItems) {
                                  node.subItems.forEach(traverse);
                                }
                              };
                              transparenciaNodes.forEach(traverse);
                              legislacaoNodes.forEach(traverse);
                              return result;
                            };
                            return isMonthlyCategory(uploadCategory);
                          })() && (
                            <div>
                              <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Mês</label>
                              <select 
                                value={uploadMonth}
                                onChange={(e) => setUploadMonth(e.target.value)}
                                className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                              >
                                {MONTHS.map(m => (
                                  <option key={m} value={m}>{m}</option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      </div>

                      <div 
                        className="border-2 border-dashed border-primary/10 rounded-3xl p-12 text-center hover:border-primary/5 transition-all cursor-pointer"
                        onClick={() => document.getElementById('file-upload')?.click()}
                      >
                        <input 
                          id="file-upload"
                          type="file" 
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files) {
                              setSelectedFiles(Array.from(e.target.files));
                            }
                          }}
                        />
                        <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
                          <FileText className="w-8 h-8" />
                        </div>
                        <p className="text-sm font-bold text-on-surface">Arraste arquivos ou clique para selecionar</p>
                        <p className="text-xs text-secondary mt-1">PDF, DOCX, XLSX (Máx. 10MB)</p>
                      </div>

                      {selectedFiles.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Arquivos Selecionados ({selectedFiles.length})</p>
                          <div className="grid gap-2">
                            {selectedFiles.map((file, idx) => (
                              <div key={idx} className="bg-surface-container-low p-3 rounded-xl flex items-center justify-between text-xs font-medium">
                                <div className="flex items-center gap-2">
                                  <File className="w-4 h-4 text-primary opacity-60" />
                                  {file.name}
                                </div>
                                <button onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== idx))} className="text-red-500 hover:bg-red-50 p-1 rounded-lg">
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <button 
                        onClick={handleUploadDocs}
                        disabled={isUploadingDocs || selectedFiles.length === 0}
                        className={`w-full ${isUploadingDocs || selectedFiles.length === 0 ? 'bg-gray-400' : 'bg-primary'} text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/20 active:scale-95 transition-all flex items-center justify-center gap-2`}
                      >
                        {isUploadingDocs ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ENVIANDO...
                          </>
                        ) : (
                          <>
                            <Plus className="w-5 h-5" />
                            ENVIAR DOCUMENTOS
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Gerenciamento de Pastas de Anos */}
                  <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5 space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                        <Folder className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-black text-on-surface font-headline leading-none">Gerenciar Pastas de Anos</h3>
                        <p className="text-xs text-secondary mt-1">Adicione ou remova pastas de anos do Portal da Transparência e Legislação</p>
                      </div>
                    </div>

                    <div className="p-4 bg-primary/5 rounded-2xl flex items-start gap-4 border border-primary/10">
                      <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0 animate-pulse" />
                      <p className="text-xs text-secondary leading-relaxed">
                        Ao adicionar um ano aqui, uma nova pasta será <strong>criada automaticamente</strong> em todas as categorias do Portal da Transparência, Legislação Administrativa, Legislação Fundiária e Modelos de Requerimentos. A nova pasta de ano aparecerá tanto na navegação geral para os cidadãos quanto nas opções de upload de documentos para os gestores.
                      </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8 items-start">
                      {/* Formulário de Adição */}
                      <div className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Criar Nova Pasta de Ano</label>
                          <div className="flex gap-2">
                            <input 
                              type="text"
                              maxLength={4}
                              placeholder="Digite o ano (Ex: 2027)"
                              value={newYearInput}
                              onChange={(e) => setNewYearInput(e.target.value.replace(/\D/g, ''))}
                              className="flex-1 bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all font-bold placeholder:font-normal"
                            />
                            <button
                              onClick={handleAddYearFolder}
                              className="bg-primary hover:bg-primary/90 text-white font-bold px-5 py-3 rounded-2xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 duration-100 transition-all flex items-center gap-2 text-xs uppercase tracking-wider"
                            >
                              <Plus className="w-4 h-4" />
                              Criar Pasta
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Lista de Pastas Ativas */}
                      <div className="space-y-3">
                        <span className="block text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Pastas de Ano Ativas</span>
                        <div className="flex flex-wrap gap-2.5 max-h-48 overflow-y-auto p-1">
                          {[...availableYears].sort((a, b) => b.localeCompare(a)).map((yr) => (
                            <div 
                              key={yr} 
                              className="flex items-center gap-2 bg-surface-container-low border border-primary/5 px-4 py-2.5 rounded-xl hover:border-primary/15 transition-all text-sm font-bold text-on-surface group"
                            >
                              <Folder className="w-4 h-4 text-primary opacity-75" />
                              <span>{yr}</span>
                              <button 
                                onClick={() => handleRemoveYearFolder(yr)}
                                className="text-red-500 hover:bg-[#ffebec] p-1 rounded-md opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity ml-1"
                                title={`Remover pasta do ano ${yr}`}
                              >
                                <X className="w-3.5 h-3.5 text-red-600" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Gerenciamento de Categorias e Sub-menus */}
                  <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5 space-y-6 mt-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                        <Plus className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-black text-on-surface font-headline leading-none">Gerenciar Categorias e Sub-menus</h3>
                        <p className="text-xs text-secondary mt-1">Crie, altere ou exclua categorias e sub-menus de navegação no Portal</p>
                      </div>
                    </div>

                    <div className="p-4 bg-primary/5 rounded-2xl flex items-start gap-4 border border-primary/10">
                      <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0 animate-pulse" />
                      <p className="text-xs text-secondary leading-relaxed">
                        Gerencie a estrutura em árvore das seções do portal. Categorias criadas com o tipo <strong>"Pastas de Ano"</strong> ou <strong>"Ano + Mês"</strong> aceitam o envio de arquivos e listam automaticamente as pastas correspondentes. Sub-menus servem para agrupar e organizar outras categorias dentro deles.
                      </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8 items-start">
                      {/* Coluna Portal da Transparência */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-primary/5 pb-2">
                          <span className="text-[11px] font-bold text-primary uppercase tracking-wider">Portal da Transparência</span>
                          <button 
                            onClick={() => {
                              setShowAddNodeForm({
                                treeType: 'transparencia',
                                parentId: null,
                                parentLabel: 'Raiz da Transparência'
                              });
                              setNewNodeLabel('');
                              setNewNodeIcon('FileText');
                              setNewNodeType('years');
                            }}
                            className="text-[10px] font-bold text-primary hover:bg-primary/5 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all uppercase"
                          >
                            <Plus className="w-3.5 h-3.5" /> Adicionar Principal
                          </button>
                        </div>
                        <div className="max-h-[500px] overflow-y-auto pr-1">
                          {renderMenuTreeNodes(transparenciaNodes, 'transparencia')}
                        </div>
                      </div>

                      {/* Coluna Legislação */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-primary/5 pb-2">
                          <span className="text-[11px] font-bold text-primary uppercase tracking-wider">Legislação</span>
                          <button 
                            onClick={() => {
                              setShowAddNodeForm({
                                treeType: 'legislacao',
                                parentId: null,
                                parentLabel: 'Raiz de Legislação'
                              });
                              setNewNodeLabel('');
                              setNewNodeIcon('FileText');
                              setNewNodeType('years');
                            }}
                            className="text-[10px] font-bold text-primary hover:bg-primary/5 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all uppercase"
                          >
                            <Plus className="w-3.5 h-3.5" /> Adicionar Principal
                          </button>
                        </div>
                        <div className="max-h-[500px] overflow-y-auto pr-1">
                          {renderMenuTreeNodes(legislacaoNodes, 'legislacao')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Modal Overlay para Adicionar Categoria/Sub-menu */}
                  {showAddNodeForm && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[80] flex items-center justify-center p-4">
                      <div className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full border border-primary/10 space-y-6">
                        <div>
                          <span className="text-[9px] font-bold text-primary uppercase tracking-widest block mb-1">Adicionando em: {showAddNodeForm.parentLabel}</span>
                          <h4 className="text-xl font-black text-on-surface font-headline leading-tight">Novo Item de Menu</h4>
                        </div>

                        <form onSubmit={handleCreateNode} className="space-y-4">
                          <div>
                            <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Nome do Item / Categoria</label>
                            <input 
                              type="text"
                              required
                              placeholder="EX: BALANÇO FINANCEIRO, RURAL, ETC."
                              value={newNodeLabel}
                              onChange={(e) => setNewNodeLabel(e.target.value)}
                              className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary transition-all text-on-surface"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Tipo do Item</label>
                            <select 
                              value={newNodeType}
                              onChange={(e) => setNewNodeType(e.target.value as any)}
                              className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary transition-all text-on-surface"
                            >
                              <option value="years">📁 Categoria com Pastas de Ano (Básico)</option>
                              <option value="months">📅 Categoria com Pastas de Ano + Mês (Estagiários, Folha, etc.)</option>
                              <option value="parent">📂 Sub-menu (Agrupador/Pai de outras categorias)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Selecione um Ícone</label>
                            <div className="grid grid-cols-4 gap-2 max-h-36 overflow-y-auto p-1 bg-surface-container-low rounded-2xl border border-primary/5">
                              {availableIconsForSelection.map(item => {
                                const IconComponent = item.icon;
                                return (
                                  <button
                                    key={item.name}
                                    type="button"
                                    onClick={() => setNewNodeIcon(item.name)}
                                    className={`p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 transition-all ${newNodeIcon === item.name ? 'bg-primary text-white shadow-md' : 'hover:bg-primary/10 text-secondary'}`}
                                    title={item.label}
                                  >
                                    <IconComponent className="w-5 h-5 shrink-0" />
                                    <span className="text-[7px] truncate max-w-full font-bold">{item.name}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="flex gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() => setShowAddNodeForm(null)}
                              className="flex-1 bg-surface-container-low hover:bg-surface-container-high text-secondary font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition-all"
                            >
                              Cancelar
                            </button>
                            <button
                              type="submit"
                              className="flex-1 bg-primary hover:bg-primary/90 text-white font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider shadow-lg shadow-primary/20 transition-all"
                            >
                              Criar Item
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

                {adminTab === 'settings' && (
                  <div className="space-y-8">
                    {/* Change Password Section */}
                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                          <Lock className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-black text-on-surface font-headline leading-none">Alterar Senha</h3>
                          <p className="text-xs text-secondary mt-1">Mantenha sua conta segura atualizando sua senha</p>
                        </div>
                      </div>

                      <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                        <div>
                          <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Senha Atual</label>
                          <input 
                            type="password" 
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Nova Senha</label>
                          <input 
                            type="password" 
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Confirmar Nova Senha</label>
                          <input 
                            type="password" 
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                            required
                          />
                        </div>

                        {passwordChangeError && (
                          <p className="text-red-500 text-xs font-bold">{passwordChangeError}</p>
                        )}
                        {passwordChangeSuccess && (
                          <p className="text-green-600 text-xs font-bold">Senha alterada com sucesso!</p>
                        )}

                        <button 
                          type="submit"
                          disabled={isChangingPassword}
                          className={`w-full ${isChangingPassword ? 'bg-gray-400' : 'bg-primary'} text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/20 active:scale-95 transition-all flex items-center justify-center gap-2`}
                        >
                          {isChangingPassword ? 'ALTERANDO...' : 'ATUALIZAR SENHA'}
                        </button>
                      </form>
                    </div>

                    {/* Change Cover Photo Section (Admin & Editor) */}
                    {(user?.role === 'admin' || user?.role === 'editor') && (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                          <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                              <Image className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="text-2xl font-black text-on-surface font-headline leading-none">Foto de Capa</h3>
                              <p className="text-xs text-secondary mt-1">Altere a imagem principal da página inicial</p>
                            </div>
                          </div>

                          <div className="space-y-6">
                            <div className="aspect-video w-full rounded-3xl overflow-hidden border border-primary/10 bg-surface-container-low">
                              <img 
                                src={coverPhotoUrl} 
                                alt="Capa Atual" 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>

                            <div className="flex items-center gap-4">
                              <input 
                                type="file" 
                                accept="image/*"
                                id="cover-upload"
                                className="hidden"
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    handleUpdateCover(e.target.files[0]);
                                  }
                                }}
                              />
                              <button 
                                onClick={() => document.getElementById('cover-upload')?.click()}
                                disabled={isUpdatingCover}
                                className={`bg-primary text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-primary/20 active:scale-95 transition-all flex items-center gap-2 text-xs uppercase tracking-widest ${isUpdatingCover ? 'opacity-50 cursor-not-allowed' : ''}`}
                              >
                                {isUpdatingCover ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ATUALIZANDO...
                                  </>
                                ) : (
                                  <>
                                    <Upload className="w-4 h-4" />
                                    ALTERAR FOTO DE CAPA
                                  </>
                                )}
                              </button>
                            </div>
                            <p className="text-[10px] text-secondary font-medium uppercase tracking-widest">Recomendado: 1920x1080px</p>
                          </div>
                        </div>

                        <div className="space-y-8">
                          {/* Logo Upload */}
                          <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                            <div className="flex items-center gap-4 mb-6">
                              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                <Image className="w-5 h-5" />
                              </div>
                              <div>
                                <h3 className="text-lg font-black text-on-surface font-headline leading-none">Logotipo</h3>
                                <p className="text-[10px] text-secondary mt-1">Logo principal do cabeçalho e rodapé</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="w-20 h-20 bg-surface-container-low rounded-2xl flex items-center justify-center p-2 border border-primary/5">
                                <img src={logoUrl} alt="Logo" className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                              </div>
                              <div className="flex-1 space-y-3">
                                <input 
                                  type="file" 
                                  accept="image/*"
                                  id="logo-upload"
                                  className="hidden"
                                  onChange={(e) => {
                                    if (e.target.files?.[0]) {
                                      handleUpdateLogo(e.target.files[0]);
                                    }
                                  }}
                                />
                                <button 
                                  onClick={() => document.getElementById('logo-upload')?.click()}
                                  disabled={isUpdatingLogo}
                                  className="w-full bg-primary/10 text-primary font-bold px-4 py-2.5 rounded-xl hover:bg-primary/20 transition-all text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
                                >
                                  {isUpdatingLogo ? 'ATUALIZANDO...' : 'ALTERAR LOGO'}
                                </button>
                                <p className="text-[9px] text-secondary font-medium uppercase tracking-widest">PNG transparente recomendado</p>
                              </div>
                            </div>
                          </div>

                          {/* Favicon Upload */}
                          <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                            <div className="flex items-center gap-4 mb-6">
                              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                <Settings className="w-5 h-5" />
                              </div>
                              <div>
                                <h3 className="text-lg font-black text-on-surface font-headline leading-none">Favicon</h3>
                                <p className="text-[10px] text-secondary mt-1">Ícone que aparece na aba do navegador</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="w-12 h-12 bg-surface-container-low rounded-xl flex items-center justify-center p-2 border border-primary/5">
                                <img src={faviconUrl} alt="Favicon" className="w-8 h-8 object-contain" referrerPolicy="no-referrer" />
                              </div>
                              <div className="flex-1 space-y-3">
                                <input 
                                  type="file" 
                                  accept="image/*"
                                  id="favicon-upload"
                                  className="hidden"
                                  onChange={(e) => {
                                    if (e.target.files?.[0]) {
                                      handleUpdateFavicon(e.target.files[0]);
                                    }
                                  }}
                                />
                                <button 
                                  onClick={() => document.getElementById('favicon-upload')?.click()}
                                  disabled={isUpdatingFavicon}
                                  className="w-full bg-primary/10 text-primary font-bold px-4 py-2.5 rounded-xl hover:bg-primary/20 transition-all text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
                                >
                                  {isUpdatingFavicon ? 'ATUALIZANDO...' : 'ALTERAR FAVICON'}
                                </button>
                                <p className="text-[9px] text-secondary font-medium uppercase tracking-widest">ICO ou PNG (32x32px)</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Institutional Management (Admin & Editor) */}
                    {(user?.role === 'admin' || user?.role === 'editor') && (
                      <div className="space-y-8">
                        {/* Presidencia Management */}
                        <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                          <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                              <UserRound className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="text-2xl font-black text-on-surface font-headline leading-none">Gerenciar Presidência</h3>
                              <p className="text-xs text-secondary mt-1">Atualize o nome, foto e biografia do presidente atual</p>
                            </div>
                          </div>

                          <form onSubmit={handleUpdatePresidencia} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Nome do Presidente</label>
                                <input 
                                  type="text" 
                                  value={presName}
                                  onChange={(e) => setPresName(e.target.value)}
                                  className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                                  required
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Foto do Presidente</label>
                                <input 
                                  type="file" 
                                  accept="image/*"
                                  onChange={(e) => setPresPhoto(e.target.files?.[0] || null)}
                                  className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all"
                                />
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Biografia</label>
                              <div className="bg-surface-container-low rounded-2xl overflow-hidden border-none">
                                <ReactQuill 
                                  theme="snow"
                                  value={presBio}
                                  onChange={setPresBio}
                                  modules={quillModules}
                                  placeholder="Escreva a biografia do presidente..."
                                  className="news-editor"
                                />
                              </div>
                            </div>

                            <button 
                              type="submit"
                              disabled={isUpdatingPresidencia}
                              className={`w-full ${isUpdatingPresidencia ? 'bg-gray-400' : 'bg-primary'} text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/20 active:scale-95 transition-all flex items-center justify-center gap-2`}
                            >
                              {isUpdatingPresidencia ? 'ATUALIZANDO...' : 'SALVAR ALTERAÇÕES'}
                            </button>
                          </form>
                        </div>

                        {/* Diretorias Management */}
                        <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                          <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                              <UsersRound className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="text-2xl font-black text-on-surface font-headline leading-none">Gerenciar Diretorias</h3>
                              <p className="text-xs text-secondary mt-1">Adicione ou remova diretorias e seus respectivos diretores</p>
                            </div>
                          </div>

                          <form onSubmit={handleAddDiretoria} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 bg-surface-container-low p-6 rounded-[2rem]">
                            <div>
                              <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Nome da Diretoria</label>
                              <input 
                                type="text" 
                                value={dirName}
                                onChange={(e) => setDirName(e.target.value)}
                                placeholder="Ex: Diretoria Fundiária"
                                className="w-full bg-white border-none rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-primary transition-all"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Nome do Diretor</label>
                              <input 
                                type="text" 
                                value={dirDirector}
                                onChange={(e) => setDirDirector(e.target.value)}
                                placeholder="Nome completo"
                                className="w-full bg-white border-none rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-primary transition-all"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Foto</label>
                              <div className="flex gap-2">
                                <input 
                                  type="file" 
                                  accept="image/*"
                                  onChange={(e) => setDirPhoto(e.target.files?.[0] || null)}
                                  className="flex-1 bg-white border-none rounded-xl px-4 py-2 text-[10px] focus:ring-2 focus:ring-primary transition-all"
                                />
                                <button 
                                  type="submit"
                                  disabled={isAddingDiretoria}
                                  className="bg-primary text-white p-2.5 rounded-xl shadow-lg shadow-primary/20 active:scale-95 transition-all"
                                >
                                  {isAddingDiretoria ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Plus className="w-5 h-5" />}
                                </button>
                              </div>
                            </div>
                          </form>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {diretorias.map((dir) => (
                              <div key={dir.id} className="flex items-center gap-4 p-4 bg-surface-container-low rounded-2xl border border-primary/5 group">
                                <img src={dir.photo_url} alt={dir.director_name} className="w-12 h-12 rounded-xl object-cover shadow-sm" referrerPolicy="no-referrer" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-black text-primary uppercase truncate">{dir.director_name}</p>
                                  <p className="text-[10px] font-bold text-secondary uppercase truncate">{dir.name}</p>
                                </div>
                                <button 
                                  onClick={() => handleDeleteDiretoria(dir.id)}
                                  className="p-2 text-red-500 hover:bg-red-50 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Galeria Management */}
                        <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                          <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                              <Image className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="text-2xl font-black text-on-surface font-headline leading-none">Galeria de Presidentes</h3>
                              <p className="text-xs text-secondary mt-1">Adicione ex-presidentes à galeria histórica</p>
                            </div>
                          </div>

                          <form onSubmit={handleAddGaleria} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 bg-surface-container-low p-6 rounded-[2rem]">
                            <div>
                              <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Nome do Presidente</label>
                              <input 
                                type="text" 
                                value={galName}
                                onChange={(e) => setGalName(e.target.value)}
                                placeholder="Nome completo"
                                className="w-full bg-white border-none rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-primary transition-all"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Período</label>
                              <input 
                                type="text" 
                                value={galPeriod}
                                onChange={(e) => setGalPeriod(e.target.value)}
                                placeholder="Ex: 2019 - 2022"
                                className="w-full bg-white border-none rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-primary transition-all"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">Foto</label>
                              <div className="flex gap-2">
                                <input 
                                  type="file" 
                                  accept="image/*"
                                  onChange={(e) => setGalPhoto(e.target.files?.[0] || null)}
                                  className="flex-1 bg-white border-none rounded-xl px-4 py-2 text-[10px] focus:ring-2 focus:ring-primary transition-all"
                                />
                                <button 
                                  type="submit"
                                  disabled={isAddingGaleria}
                                  className="bg-primary text-white p-2.5 rounded-xl shadow-lg shadow-primary/20 active:scale-95 transition-all"
                                >
                                  {isAddingGaleria ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Plus className="w-5 h-5" />}
                                </button>
                              </div>
                            </div>
                          </form>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {galeria.map((p) => (
                              <div key={p.id} className="flex items-center gap-4 p-4 bg-surface-container-low rounded-2xl border border-primary/5 group">
                                <img src={p.photo_url} alt={p.name} className="w-12 h-12 rounded-xl object-cover shadow-sm" referrerPolicy="no-referrer" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-black text-primary uppercase truncate">{p.name}</p>
                                  <p className="text-[10px] font-bold text-secondary uppercase truncate">{p.period}</p>
                                </div>
                                <button 
                                  onClick={() => handleDeleteGaleria(p.id)}
                                  className="p-2 text-red-500 hover:bg-red-50 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {adminTab === 'regulariza' && (
                  <div className="space-y-8">
                    {/* Header Card */}
                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-primary/5">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-sm">
                            <ShieldCheck className="w-7 h-7" />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Integração Externa</span>
                            <h3 className="text-2xl font-black text-on-surface font-headline leading-none mt-0.5">
                              Sistema REGULARIZA
                            </h3>
                            <p className="text-xs text-secondary mt-1">
                              Recepção de indicadores agregados via HTTPS com assinatura HMAC SHA-256
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            Serviço de Recepção Ativo
                          </span>
                        </div>
                      </div>

                      {/* Webhook & Credentials Information */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                        <div className="bg-surface-container-low p-6 rounded-2xl border border-primary/5 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">
                              URL HTTPS de Recebimento
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const url = `${window.location.origin}/api/integracoes/regulariza/indicadores`;
                                navigator.clipboard.writeText(url);
                                setCopiedWebhookUrl(true);
                                setTimeout(() => setCopiedWebhookUrl(false), 2000);
                                toast.success('URL copiada para a área de transferência!');
                              }}
                              className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-container transition-colors"
                            >
                              {copiedWebhookUrl ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedWebhookUrl ? 'Copiado!' : 'Copiar URL'}</span>
                            </button>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-primary/10 font-mono text-xs text-on-surface break-all select-all">
                            {window.location.origin}/api/integracoes/regulariza/indicadores
                          </div>
                          <p className="text-[11px] text-secondary leading-relaxed">
                            Método <strong>POST</strong> com corpo JSON bruto. O servidor aceita requisições HTTPS originadas da rede interna do ITERAIMA sem restrição de IP.
                          </p>
                        </div>

                        <div className="bg-surface-container-low p-6 rounded-2xl border border-primary/5 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">
                              Chave Secreta HMAC (256 bits)
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const secret = regularizaStatus?.fullSecret || "c29d6092b3a0e5f41961e0bb51a94e82b7cf4f5d81bca6e17424ad9938c11e35";
                                navigator.clipboard.writeText(secret);
                                setCopiedSecret(true);
                                setTimeout(() => setCopiedSecret(false), 2000);
                                toast.success('Chave secreta copiada com sucesso!');
                              }}
                              className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-container transition-colors"
                            >
                              {copiedSecret ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedSecret ? 'Copiada!' : 'Copiar Chave'}</span>
                            </button>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-primary/10 font-mono text-xs text-on-surface break-all select-all">
                            {regularizaStatus?.fullSecret || "c29d6092b3a0e5f41961e0bb51a94e82b7cf4f5d81bca6e17424ad9938c11e35"}
                          </div>
                          <p className="text-[11px] text-secondary leading-relaxed">
                            A mesma chave está salva na variável <code className="bg-primary/10 px-1 py-0.5 rounded text-primary">REGULARIZA_WEBHOOK_SECRET</code> no <code className="bg-primary/10 px-1 py-0.5 rounded text-primary">.env</code> do site oficial.
                          </p>
                        </div>
                      </div>

                      {/* Headers Instructions Box */}
                      <div className="mt-6 p-6 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-3">
                        <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs uppercase tracking-wider">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          Especificação dos Cabeçalhos HTTP
                        </div>
                        <ul className="text-xs text-emerald-900/90 space-y-2 list-disc list-inside">
                          <li>
                            <strong className="font-mono">X-Regulariza-Timestamp:</strong> Data/hora no padrão ISO-8601 (ex: <code className="bg-white px-1.5 py-0.5 rounded border border-emerald-200">2026-09-30T10:30:00-04:00</code>). O site recusa requisições com diferença superior a 5 minutos.
                          </li>
                          <li>
                            <strong className="font-mono">X-Regulariza-Signature:</strong> Assinatura HMAC SHA-256 no formato <code className="bg-white px-1.5 py-0.5 rounded border border-emerald-200">sha256=&lt;hash_hexadecimal&gt;</code>, calculada a partir de <code className="bg-white px-1.5 py-0.5 rounded border border-emerald-200">timestamp + "." + corpo_json_exato</code>.
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Simulator and Test Form */}
                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                          <Database className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-black text-on-surface font-headline leading-none">
                            Simular Envio de Indicadores
                          </h3>
                          <p className="text-xs text-secondary mt-1">
                            Envie dados de teste para registrar e verificar a exibição em tempo real nos cartões do portal
                          </p>
                        </div>
                      </div>

                      <form onSubmit={handleSimulateRegulariza} className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">
                              Títulos Urbanos
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={simUrbanos}
                              onChange={(e) => setSimUrbanos(e.target.value)}
                              className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary font-bold"
                              required
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">
                              Títulos Rurais
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={simRurais}
                              onChange={(e) => setSimRurais(e.target.value)}
                              className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary font-bold"
                              required
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">
                              Autorizações de Ocupação
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={simAutorizacoes}
                              onChange={(e) => setSimAutorizacoes(e.target.value)}
                              className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary font-bold"
                              required
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-secondary uppercase tracking-widest mb-1.5 ml-1">
                              Termos de Ocupação
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={simTermos}
                              onChange={(e) => setSimTermos(e.target.value)}
                              className="w-full bg-surface-container-low border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary font-bold"
                              required
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-2xl bg-surface-container-low border border-primary/5">
                          <span className="text-xs font-bold text-secondary uppercase tracking-wider">
                            Total Calculado:
                          </span>
                          <span className="text-xl font-black text-primary font-headline">
                            {((Number(simUrbanos) || 0) + (Number(simRurais) || 0) + (Number(simAutorizacoes) || 0) + (Number(simTermos) || 0)).toLocaleString('pt-BR')} unidades
                          </span>
                        </div>

                        <button
                          type="submit"
                          disabled={isSimulating}
                          className={`w-full ${isSimulating ? 'bg-gray-400' : 'bg-primary'} text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/20 active:scale-95 transition-all flex items-center justify-center gap-2 uppercase tracking-wider text-xs`}
                        >
                          {isSimulating ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              REGISTRANDO NO POSTGRESQL...
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="w-4 h-4" />
                              GRAVAR NO BANCO E ATUALIZAR INDICADORES
                            </>
                          )}
                        </button>
                      </form>
                    </div>

                    {/* History Table */}
                    {regularizaStatus?.history && regularizaStatus.history.length > 0 && (
                      <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/5">
                        <div className="flex items-center justify-between mb-6">
                          <div>
                            <h3 className="text-xl font-black text-on-surface font-headline leading-none">
                              Últimos Registros Gravados no PostgreSQL
                            </h3>
                            <p className="text-xs text-secondary mt-1">Histórico das últimas transmissões recebidas</p>
                          </div>
                          <button
                            type="button"
                            onClick={fetchRegularizaStatus}
                            disabled={isLoadingRegularizaStatus}
                            className="text-xs font-bold text-primary hover:underline"
                          >
                            Recarregar Histórico
                          </button>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-primary/10 text-secondary uppercase text-[10px] tracking-wider">
                                <th className="py-3 px-2">ID</th>
                                <th className="py-3 px-2">Fonte</th>
                                <th className="py-3 px-2">Recebido Em</th>
                                <th className="py-3 px-2">Gerado Em</th>
                                <th className="py-3 px-2 text-right">Urbanos</th>
                                <th className="py-3 px-2 text-right">Rurais</th>
                                <th className="py-3 px-2 text-right">Autorizações</th>
                                <th className="py-3 px-2 text-right">Termos</th>
                                <th className="py-3 px-2 text-right font-black">Total</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-primary/5">
                              {regularizaStatus.history.map((h, i) => (
                                <tr key={h.id || i} className="hover:bg-surface-container-low/50 transition-colors">
                                  <td className="py-3 px-2 font-mono text-primary font-bold">#{h.id}</td>
                                  <td className="py-3 px-2">
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                                      {h.fonte}
                                    </span>
                                  </td>
                                  <td className="py-3 px-2 font-medium">
                                    {h.recebido_em ? new Date(h.recebido_em).toLocaleString('pt-BR') : '-'}
                                  </td>
                                  <td className="py-3 px-2 text-secondary">
                                    {h.gerado_em ? new Date(h.gerado_em).toLocaleString('pt-BR') : '-'}
                                  </td>
                                  <td className="py-3 px-2 text-right font-semibold">{h.titulos_urbanos_entregues.toLocaleString('pt-BR')}</td>
                                  <td className="py-3 px-2 text-right font-semibold">{h.titulos_rurais_entregues.toLocaleString('pt-BR')}</td>
                                  <td className="py-3 px-2 text-right font-semibold">{h.autorizacoes_ocupacao_entregues.toLocaleString('pt-BR')}</td>
                                  <td className="py-3 px-2 text-right font-semibold">{h.termos_ocupacao_entregues.toLocaleString('pt-BR')}</td>
                                  <td className="py-3 px-2 text-right font-black text-primary">{h.total_entregues.toLocaleString('pt-BR')}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {adminTab === 'logs' && user?.role === 'admin' && (
                  <AuditLogsPanel />
                )}
              </div>
            )}
          </motion.div>
        )}
        {currentPage === 'presidencia' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto px-6 py-12"
          >
            {presidencia ? (
              <div className="bg-white rounded-[2.5rem] shadow-xl border border-primary/5 overflow-hidden">
                <div className="md:flex items-start">
                  <div className="md:w-2/5 p-8 lg:p-10 shrink-0">
                    <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-lg border-4 border-primary/10 bg-surface-container-low">
                      <img 
                        src={presidencia.photo_url} 
                        alt={presidencia.name} 
                        className="w-full h-full object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                  <div className="md:w-3/5 p-8 lg:p-10 md:pl-0">
                    <h1 className="text-3xl font-black text-primary font-headline mb-2 uppercase tracking-tight">{presidencia.name}</h1>
                    <div className="h-1.5 w-20 bg-primary rounded-full mb-6" />
                    <div 
                      className="quill-content text-secondary leading-relaxed text-base"
                      dangerouslySetInnerHTML={{ __html: presidencia.biography }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center py-20">
                <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
              </div>
            )}
          </motion.div>
        )}

        {currentPage === 'diretorias' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-6xl mx-auto px-6 py-12"
          >
            <div className="text-center mb-12">
              <h1 className="text-4xl font-black text-primary font-headline mb-4 uppercase">Diretorias</h1>
              <div className="h-1 w-20 bg-primary rounded-full mx-auto" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {diretorias.map((dir) => (
                <div key={dir.id} className="bg-white rounded-[2.5rem] shadow-lg border border-primary/5 overflow-hidden group hover:shadow-2xl transition-all duration-500">
                  <div className="aspect-[4/5] overflow-hidden relative bg-surface-container-low">
                    <img 
                      src={dir.photo_url} 
                      alt={dir.director_name} 
                      className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                  <div className="p-6 text-center">
                    <h3 className="text-xl font-black text-primary font-headline mb-1 uppercase">{dir.director_name}</h3>
                    <p className="text-xs font-bold text-secondary uppercase tracking-widest">{dir.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {currentPage === 'galeria' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-6xl mx-auto px-6 py-12"
          >
            <div className="text-center mb-12">
              <h1 className="text-4xl font-black text-primary font-headline mb-4 uppercase">Galeria de Presidentes</h1>
              <div className="h-1 w-20 bg-primary rounded-full mx-auto" />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {galeria.map((p) => (
                <div key={p.id} className="bg-white rounded-[2rem] shadow-md border border-primary/5 overflow-hidden group hover:shadow-xl transition-all">
                  <div className="aspect-[2/3] overflow-hidden bg-surface-container-low">
                    <img 
                      src={p.photo_url} 
                      alt={p.name} 
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-4 text-center bg-surface-container-low">
                    <h3 className="text-sm font-black text-primary font-headline mb-1 uppercase">{p.name}</h3>
                    <p className="text-[10px] font-bold text-secondary uppercase tracking-tighter">{p.period}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-low border-t border-primary/5 flex flex-col items-center text-center p-8 pb-12 gap-4">
        <div className="font-headline font-black text-primary text-lg uppercase tracking-widest mb-2">ITERAIMA</div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl mb-8">
          {governoLinks.map((link) => (
            <a 
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/50 hover:bg-white transition-all border border-primary/5 group"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                <link.icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-secondary group-hover:text-primary transition-colors leading-tight">
                {link.label}
              </span>
            </a>
          ))}
        </div>

        {/* Ouvidoria ITERAIMA Card */}
        <div id="acc-ouvidoria-box" className="w-full max-w-xl p-6 rounded-[2rem] bg-[#f2faf3] border border-[#00640f]/15 hover:border-[#00640f]/30 transition-all mb-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#0a8019] animate-pulse" />
            <h4 className="text-xs font-headline font-black text-[#00640f] uppercase tracking-widest">Ouvidoria ITERAIMA</h4>
          </div>
          <p className="text-[10px] text-secondary font-medium mb-4 max-w-md mx-auto leading-relaxed">
            Canal direto para denúncias, solicitações, sugestões, reclamações e elogios. Clique nos botões abaixo para falar imediatamente com a nossa equipe.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a 
              href="https://wa.me/5595991773573" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl bg-[#25d366] hover:bg-[#20ba5a] text-white font-bold text-xs uppercase tracking-wider shadow-sm hover:scale-[1.01] transition-all active:scale-95 duration-100"
              title="Falar com a Ouvidoria por WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp: (95) 99177-3573
            </a>
            <a 
              href="mailto:ouvidoriaiteraima@gmail.com"
              className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl bg-[#00640f] hover:bg-[#004e0b] text-white font-bold text-xs uppercase tracking-wider shadow-sm hover:scale-[1.01] transition-all active:scale-95 duration-100"
              title="Mandar e-mail para ouvidoriaiteraima@gmail.com"
            >
              <Mail className="w-4 h-4" />
              ouvidoriaiteraima@gmail.com
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center justify-center gap-2 text-secondary">
            <MapPin className="w-4 h-4" />
            <span className="text-xs">Av. Capitão Júlio Bezerra, 1861, Trinta e um de Março, CEP:69.305-294, Boa Vista/RR</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-secondary">
            <Phone className="w-4 h-4" />
            <span className="text-xs">(95) 98408-0403</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-secondary">
            <Clock className="w-4 h-4" />
            <span className="text-xs">Horário de Funcionamento: 7:30 às 13:30</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-secondary">
            <Mail className="w-4 h-4" />
            <span className="text-xs">E-mail: protoiteraima@gmail.com</span>
          </div>
        </div>
        
        <div className="flex gap-4 mb-8">
          {[
            { Icon: MapPin, href: 'https://www.google.com/maps?cid=2222408489871394770&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=pt-BR&gl=BR&source=embed' },
            { Icon: Mail, href: 'mailto:protoiteraima@gmail.com' },
            { Icon: Share2, onClick: handleShare }
          ].map(({ Icon, href, onClick }, i) => {
            const Component = href ? 'a' : 'button';
            return (
              <Component 
                key={i} 
                href={href}
                onClick={onClick}
                target={href?.startsWith('http') ? "_blank" : undefined}
                rel={href?.startsWith('http') ? "noopener noreferrer" : undefined}
                className="w-10 h-10 rounded-full border border-primary/10 flex items-center justify-center text-primary cursor-pointer hover:bg-primary hover:text-white transition-all"
              >
                <Icon className="w-5 h-5" />
              </Component>
            );
          })}
        </div>

        <button 
          onClick={scrollToTop}
          className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest mb-6 active:scale-95 transition-all"
        >
          <ArrowUp className="w-4 h-4" />
          Voltar ao topo
        </button>
        
        <img 
          src={logoUrl} 
          alt="ITERAIMA Logo" 
          className="h-12 w-auto object-contain mb-6 opacity-80"
          referrerPolicy="no-referrer"
        />
        
        <p className="text-xs leading-relaxed text-secondary">© 2026 ITERAIMA - Governo do Estado de Roraima</p>
        <div className="flex gap-4 mt-2">
          <a href="#" className="underline text-primary text-xs">Privacidade</a>
          <a href="#" className="text-secondary text-xs">Acessibilidade</a>
        </div>
      </footer>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 h-20 bg-background/80 backdrop-blur-xl rounded-t-[1.5rem] border-t border-primary/10 shadow-[0_-8px_32px_rgba(0,34,2,0.06)]">
        <button 
          onClick={() => {
            setCurrentPage('home');
            setSelectedFolder(null);
            setSelectedYear(null);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl px-4 py-1.5 active:scale-90 duration-150 transition-all ${currentPage === 'home' ? 'bg-primary text-white' : 'text-secondary hover:text-primary'}`}
        >
          <Home className="w-6 h-6" />
          <span className="text-[11px] font-medium uppercase tracking-wider mt-1">Início</span>
        </button>
        <a 
          href="https://iteraimacidadao.rr.gov.br/cadastrousuarioexterno/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center text-secondary px-4 py-1.5 hover:text-primary transition-all active:scale-90 duration-150"
        >
          <LayoutGrid className="w-6 h-6" />
          <span className="text-[11px] font-medium uppercase tracking-wider mt-1">Iteraima Cidadão</span>
        </a>
        <button 
          onClick={() => setCurrentPage('news')}
          className={`flex flex-col items-center justify-center rounded-2xl px-4 py-1.5 active:scale-90 duration-150 transition-all ${currentPage === 'news' ? 'bg-primary text-white' : 'text-secondary hover:text-primary'}`}
        >
          <Newspaper className="w-6 h-6" />
          <span className="text-[11px] font-medium uppercase tracking-wider mt-1">Notícias</span>
        </button>
        <button 
          onClick={() => setCurrentPage('admin')}
          className={`flex flex-col items-center justify-center rounded-2xl px-4 py-1.5 active:scale-90 duration-150 transition-all ${currentPage === 'admin' ? 'bg-primary text-white' : 'text-secondary hover:text-primary'}`}
        >
          <UserRound className="w-6 h-6" />
          <span className="text-[11px] font-medium uppercase tracking-wider mt-1">Admin</span>
        </button>
      </nav>
      
      <React.Suspense fallback={null}>
        <AiAssistant 
          news={newsList}
          documents={documents}
          presidencia={presidencia}
          diretorias={diretorias}
          galeria={galeria}
          logoUrl={logoUrl}
        />
      </React.Suspense>
      
      <Toaster position="top-center" richColors />
    </div>
  );
}
