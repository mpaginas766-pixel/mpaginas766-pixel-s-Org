import { UserRole, PermissionKey, PermissionDefinition, ModelProfile, User, ActivityEvent, CoinPackage, ViewBotConfig } from '../types';

export const ALL_PERMISSIONS: PermissionDefinition[] = [
  { key: 'view_users', label: 'Ver Usuarios y Listas', description: 'Permite explorar la lista completa de miembros y modelos registrados.' },
  { key: 'manage_users', label: 'Gestionar Usuarios', description: 'Suspender, activar o modificar datos de cuentas de usuario.' },
  { key: 'edit_roles', label: 'Asignar Roles', description: 'Cambiar el rango o nivel jerárquico de administradores y personal.' },
  { key: 'manage_permissions', label: 'Matriz de Permisos', description: 'Ajustar permisos individuales punto por punto para cada rol.' },
  { key: 'approve_payouts', label: 'Aprobar Pagos y Retiros', description: 'Autorizar transferencias bancarias y retiros en USDT a modelos.' },
  { key: 'moderate_chat', label: 'Moderación de Chat en Vivo', description: 'Eliminar comentarios, expulsar o silenciar usuarios en transmisiones.' },
  { key: 'moderate_content', label: 'Moderación de Contenido', description: 'Aprobar o rechazar fotos/videos cargados por las modelos.' },
  { key: 'manage_bots', label: 'Control de Bot de Vistas y Chat', description: 'Configurar multiplicadores de audiencia simulada y comentarios automáticos.' },
  { key: 'view_analytics', label: 'Ver Reportes y Finanzas', description: 'Acceso a balances financieros, ganancias totales y métricas de tráfico.' },
  { key: 'ban_users', label: 'Banear Cuentas', description: 'Prohibir acceso definitivo a cuentas por infracciones de grabación o conducta.' },
  { key: 'configure_vip', label: 'Configurar Planes VIP', description: 'Ajustar precios de membresía, bonos de monedas y beneficios.' }
];

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, Record<PermissionKey, boolean>> = {
  owner: {
    view_users: true,
    manage_users: true,
    edit_roles: true,
    manage_permissions: true,
    approve_payouts: true,
    moderate_chat: true,
    moderate_content: true,
    manage_bots: true,
    view_analytics: true,
    ban_users: true,
    configure_vip: true,
  },
  co_owner: {
    view_users: true,
    manage_users: true,
    edit_roles: true,
    manage_permissions: true,
    approve_payouts: true,
    moderate_chat: true,
    moderate_content: true,
    manage_bots: true,
    view_analytics: true,
    ban_users: true,
    configure_vip: true,
  },
  admin: {
    view_users: true,
    manage_users: true,
    edit_roles: false,
    manage_permissions: false,
    approve_payouts: true,
    moderate_chat: true,
    moderate_content: true,
    manage_bots: true,
    view_analytics: true,
    ban_users: true,
    configure_vip: true,
  },
  supervisor: {
    view_users: true,
    manage_users: false,
    edit_roles: false,
    manage_permissions: false,
    approve_payouts: false,
    moderate_chat: true,
    moderate_content: true,
    manage_bots: true,
    view_analytics: true,
    ban_users: true,
    configure_vip: false,
  },
  moderator: {
    view_users: true,
    manage_users: false,
    edit_roles: false,
    manage_permissions: false,
    approve_payouts: false,
    moderate_chat: true,
    moderate_content: true,
    manage_bots: false,
    view_analytics: false,
    ban_users: true,
    configure_vip: false,
  },
  helper: {
    view_users: true,
    manage_users: false,
    edit_roles: false,
    manage_permissions: false,
    approve_payouts: false,
    moderate_chat: true,
    moderate_content: false,
    manage_bots: false,
    view_analytics: false,
    ban_users: false,
    configure_vip: false,
  },
  model: {
    view_users: false,
    manage_users: false,
    edit_roles: false,
    manage_permissions: false,
    approve_payouts: false,
    moderate_chat: false,
    moderate_content: false,
    manage_bots: false,
    view_analytics: false,
    ban_users: false,
    configure_vip: false,
  },
  user: {
    view_users: false,
    manage_users: false,
    edit_roles: false,
    manage_permissions: false,
    approve_payouts: false,
    moderate_chat: false,
    moderate_content: false,
    manage_bots: false,
    view_analytics: false,
    ban_users: false,
    configure_vip: false,
  }
};

export const INITIAL_MODELS: ModelProfile[] = [];

export const INITIAL_USERS: User[] = [
  {
    id: 'u_curr',
    name: 'Alex VIP User',
    username: 'Alex_VIP',
    email: 'alex_vip@canddysex.com',
    role: 'user',
    customPermissions: DEFAULT_ROLE_PERMISSIONS.user,
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    coins: 1240,
    isVip: true,
    vipExpiresAt: '2026-08-31T23:59:59Z',
    autoRenewVip: true,
    status: 'active',
    createdAt: '2026-01-15'
  },
  {
    id: 'u_owner',
    name: 'CANDDYSEX Admin',
    username: 'Owner_Master',
    email: 'owner@canddysex.com',
    role: 'owner',
    customPermissions: DEFAULT_ROLE_PERMISSIONS.owner,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    coins: 99999,
    isVip: true,
    status: 'active',
    createdAt: '2026-01-01'
  },
  {
    id: 'u_coowner',
    name: 'Subdueño General',
    username: 'CoOwner_Sub',
    email: 'subdueno@canddysex.com',
    role: 'co_owner',
    customPermissions: DEFAULT_ROLE_PERMISSIONS.co_owner,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    coins: 50000,
    isVip: true,
    status: 'active',
    createdAt: '2026-01-05'
  },
  {
    id: 'u_admin',
    name: 'Administrador Pagos',
    username: 'Admin_Payments',
    email: 'admin@canddysex.com',
    role: 'admin',
    customPermissions: DEFAULT_ROLE_PERMISSIONS.admin,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    coins: 15000,
    isVip: true,
    status: 'active',
    createdAt: '2026-01-10'
  },
  {
    id: 'u_supervisor',
    name: 'Supervisor Turno',
    username: 'Super_Control',
    email: 'supervisor@canddysex.com',
    role: 'supervisor',
    customPermissions: DEFAULT_ROLE_PERMISSIONS.supervisor,
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
    coins: 2000,
    isVip: false,
    status: 'active',
    createdAt: '2026-02-01'
  },
  {
    id: 'u_mod',
    name: 'Sofía Moderadora',
    username: 'Sofia_Mod',
    email: 'sofia_mod@canddysex.com',
    role: 'moderator',
    customPermissions: DEFAULT_ROLE_PERMISSIONS.moderator,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    coins: 500,
    isVip: false,
    status: 'active',
    createdAt: '2026-02-15'
  },
  {
    id: 'u_helper',
    name: 'Ayudante Soporte',
    username: 'Ayudante_Live',
    email: 'ayudante@canddysex.com',
    role: 'helper',
    customPermissions: DEFAULT_ROLE_PERMISSIONS.helper,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    coins: 100,
    isVip: false,
    status: 'active',
    createdAt: '2026-03-01'
  }
];

export const INITIAL_ACTIVITIES: ActivityEvent[] = [
  {
    id: 'act1',
    type: 'gift',
    title: 'Regalo VIP enviado',
    description: 'Alex_VIP envió un "Cóctel VIP" (200 C) a Valentina_XXX',
    timestamp: 'Hace 2 min',
    badgeColor: 'bg-primary/20 text-primary border-primary/30'
  },
  {
    id: 'act2',
    type: 'vip_purchase',
    title: 'Membresía VIP Desbloqueada',
    description: 'Carlos_MX se ha suscrito a VIP por 30 días (+700 Monedas acreditadas)',
    timestamp: 'Hace 5 min',
    badgeColor: 'bg-secondary/20 text-secondary border-secondary/30'
  },
  {
    id: 'act3',
    type: 'bot_boost',
    title: 'Bot de Vistas Automático',
    description: 'Impulso de audiencia activado en la sala de Luna Silver (+1,200 espectadores)',
    timestamp: 'Hace 12 min',
    badgeColor: 'bg-tertiary/20 text-tertiary border-tertiary/30'
  },
  {
    id: 'act4',
    type: 'screen_record_alert',
    title: '⚠️ Aviso de Seguridad',
    description: 'Intento de captura o grabación de pantalla bloqueado para usuario @Guest_9281 en sala privada.',
    timestamp: 'Hace 25 min',
    badgeColor: 'bg-error/20 text-error border-error/30'
  },
  {
    id: 'act5',
    type: 'payout_approved',
    title: 'Solicitud de Retiro Aprobada',
    description: 'El Administrador aprobó el pago de $1,200.00 USD por transferencia local a Lexi_Vibe.',
    timestamp: 'Hace 1 hora',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  }
];

export const COIN_PACKAGES: CoinPackage[] = [
  {
    id: 'cp1',
    coins: 500,
    priceUSD: 4.99,
    label: 'Paquete Inicial'
  },
  {
    id: 'cp2',
    coins: 2000,
    priceUSD: 19.99,
    label: 'Más Ahorro'
  },
  {
    id: 'cp3',
    coins: 5000,
    bonusCoins: 500,
    priceUSD: 49.99,
    popular: true,
    label: 'MÁS POPULAR'
  }
];

export const INITIAL_BOT_CONFIG: ViewBotConfig = {
  enabled: true,
  multiplier: 1.5,
  baseBoost: 1200,
  commentBotEnabled: true,
  commentIntervalSeconds: 4,
  targetModelId: 'm1',
  commentTemplates: [
    '¡Hola hermosa! Saludos desde México ❤️',
    '😍 ¡Qué guapa te ves hoy!',
    'Alex_VIP envió un regalito ✨',
    '¿Vas a hacer show privado luego?',
    'Love your outfit! 🔥',
    '¡Esa sonrisa ilumina la noche!',
    'Top 1% indiscutible 💎',
    '¿Hablas inglés también?'
  ]
};
