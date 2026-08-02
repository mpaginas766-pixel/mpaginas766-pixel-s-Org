import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  UserRole, 
  PermissionKey, 
  User, 
  ModelProfile, 
  ModelStatus,
  RequiredVipLevel,
  AutoReplyConfig,
  ChatMessage, 
  ActivityEvent, 
  ScreenRecordAlert, 
  ViewBotConfig 
} from '../types';
import { 
  ALL_PERMISSIONS, 
  DEFAULT_ROLE_PERMISSIONS, 
  INITIAL_MODELS, 
  INITIAL_USERS, 
  INITIAL_ACTIVITIES, 
  INITIAL_BOT_CONFIG 
} from '../data/mockData';

export type ActiveTab = 
  | 'age_gate'
  | 'register'
  | 'explore'
  | 'live_room'
  | 'private_chat'
  | 'messages_inbox'
  | 'wallet'
  | 'model_dashboard'
  | 'admin_panel'
  | 'profile'
  | 'broadcast_studio';

export interface AppContextType {
  currentTab: ActiveTab;
  setCurrentTab: (tab: ActiveTab) => void;
  
  currentUser: User;
  setCurrentUser: (user: User) => void;
  switchRole: (role: UserRole) => void;
  registerUser: (data: { name: string; username: string; email: string; role: UserRole; avatar?: string }) => void;
  loginUser: (emailOrUsername: string) => boolean;
  
  models: ModelProfile[];
  selectedModel: ModelProfile | null;
  setSelectedModel: (model: ModelProfile | null) => void;
  
  viewingModelProfile: ModelProfile | null;
  setViewingModelProfile: (model: ModelProfile | null) => void;
  
  // Media Gallery Uploads & Avatar updates
  addModelMultimedia: (item: { type: 'photo' | 'video'; url: string; title: string; isExclusive: boolean; priceCoins?: number }) => void;
  deleteModelMultimedia: (id: string) => void;
  updateUserAvatar: (newAvatarUrl: string) => void;
  updateUserProfile: (data: {
    name?: string;
    username?: string;
    email?: string;
    avatar?: string;
    bio?: string;
    country?: string;
    countryCode?: string;
    age?: number;
    height?: string;
    languages?: string;
    ratePerMin?: number;
  }) => void;
  
  // Model Auto-Reply & Status & Private Mode Management
  updateModelAutoReply: (modelId: string, autoReplyConfig: AutoReplyConfig, statusMode?: ModelStatus) => void;
  updateModelStatus: (modelId: string, status: ModelStatus) => void;
  updateModelPrivateMode: (modelId: string, isPrivate: boolean, requiredVipLevel?: RequiredVipLevel) => void;

  // Stream Broadcasting
  startLiveStream: (title: string, category: string, rateCoins: number) => void;
  endLiveStream: () => void;
  
  users: User[];
  rolePermissions: Record<UserRole, Record<PermissionKey, boolean>>;
  updateRolePermission: (role: UserRole, key: PermissionKey, value: boolean) => void;
  updateUserRole: (userId: string, newRole: UserRole) => void;
  
  // VIP & Coins
  buyVipMembership: () => void;
  buyCoins: (amount: number, bonus?: number) => void;
  sendTip: (coins: number, giftName?: string) => boolean;
  
  // Live Stream & Bots
  liveViewers: number;
  botConfig: ViewBotConfig;
  setBotConfig: React.Dispatch<React.SetStateAction<ViewBotConfig>>;
  toggleViewBot: () => void;
  boostViewers: (amount: number) => void;
  chatMessages: ChatMessage[];
  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  
  // Activities Feed
  activities: ActivityEvent[];
  addActivity: (activity: Omit<ActivityEvent, 'id' | 'timestamp'>) => void;
  
  // Anti-Screen Recording Protection
  screenRecordAlerts: ScreenRecordAlert[];
  triggerScreenRecordAlert: (reason?: string) => void;
  activeRecordingWarningModal: boolean;
  dismissRecordingWarningModal: () => void;
  
  // Model Verification & Payouts
  approveModelVerification: (modelId: string) => void;
  requestPayout: (modelId: string, amountUSD: number) => void;
  payoutRequests: { id: string; modelName: string; amountUSD: number; method: string; date: string; status: 'completed' | 'processing' | 'pending' }[];
  approvePayout: (id: string) => void;
  
  // Helper permission checker
  hasPermission: (key: PermissionKey) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTab, setCurrentTab] = useState<ActiveTab>('explore');
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]); // Alex_VIP
  const [models, setModels] = useState<ModelProfile[]>(INITIAL_MODELS);
  const [selectedModel, setSelectedModel] = useState<ModelProfile | null>(null);
  const [viewingModelProfile, setViewingModelProfile] = useState<ModelProfile | null>(null);
  
  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, Record<PermissionKey, boolean>>>(
    DEFAULT_ROLE_PERMISSIONS
  );
  
  const [activities, setActivities] = useState<ActivityEvent[]>(INITIAL_ACTIVITIES);
  const [botConfig, setBotConfig] = useState<ViewBotConfig>(INITIAL_BOT_CONFIG);
  const [liveViewers, setLiveViewers] = useState<number>(0);
  
  const [activeRecordingWarningModal, setActiveRecordingWarningModal] = useState<boolean>(false);
  const [screenRecordAlerts, setScreenRecordAlerts] = useState<ScreenRecordAlert[]>([]);

  const [payoutRequests, setPayoutRequests] = useState<{ id: string; modelName: string; amountUSD: number; method: string; date: string; status: 'completed' | 'processing' | 'pending' }[]>([]);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Handle bot comments stream simulation
  useEffect(() => {
    if (!botConfig.commentBotEnabled) return;

    const interval = setInterval(() => {
      const randomText = botConfig.commentTemplates[Math.floor(Math.random() * botConfig.commentTemplates.length)];
      const botNames = ['CyberFan_88', 'NeonLover', 'VipMember_99', 'Gamer_Pro', 'MidnightUser', 'Aura_Secret'];
      const randomName = botNames[Math.floor(Math.random() * botNames.length)];
      const isVipRandom = Math.random() > 0.4;

      const newMsg: ChatMessage = {
        id: `bot_msg_${Date.now()}_${Math.random()}`,
        senderName: randomName,
        isVip: isVipRandom,
        isBot: true,
        text: randomText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => [...prev.slice(-25), newMsg]);
    }, botConfig.commentIntervalSeconds * 1000);

    return () => clearInterval(interval);
  }, [botConfig.commentBotEnabled, botConfig.commentIntervalSeconds, botConfig.commentTemplates]);

  // Handle view bot multiplier updates
  useEffect(() => {
    const base = selectedModel?.viewers || 0;
    if (botConfig.enabled) {
      setLiveViewers(Math.floor(base * botConfig.multiplier) + botConfig.baseBoost);
    } else {
      setLiveViewers(base);
    }
  }, [botConfig, selectedModel?.viewers]);

  // Anti-screen recording event listener detection
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // PrintScreen key or Cmd+Shift+3/4/5 or Ctrl+Shift+S or F12 / DevTools
      if (
        e.key === 'PrintScreen' || 
        (e.metaKey && e.shiftKey && (e.key === '3' || e.key === '4' || e.key === '5')) ||
        (e.ctrlKey && e.shiftKey && e.key === 'S')
      ) {
        e.preventDefault();
        triggerScreenRecordAlert('Atajo de teclado de captura detectado');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentUser]);

  const triggerScreenRecordAlert = (reason = 'Intento de grabación o captura de pantalla detectado') => {
    setActiveRecordingWarningModal(true);
    const newAlert: ScreenRecordAlert = {
      id: `alert_${Date.now()}`,
      username: currentUser.username,
      modelName: selectedModel?.name || 'Canddysex Stream',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      deviceInfo: `${navigator.userAgent.substring(0, 40)}... (${reason})`,
      actionTaken: 'alert_sent'
    };
    setScreenRecordAlerts(prev => [newAlert, ...prev]);

    addActivity({
      type: 'screen_record_alert',
      title: '⚠️ Intento de Grabación Interceptado',
      description: `Protección de pantalla activada para ${currentUser.username}.`,
      badgeColor: 'bg-error/20 text-error border-error/30'
    });
  };

  const dismissRecordingWarningModal = () => {
    setActiveRecordingWarningModal(false);
  };

  // Helper to ensure currentUser with 'model' role has a ModelProfile
  const ensureModelProfile = (user: User): ModelProfile => {
    let existing = models.find(m => m.id === user.id || m.username === user.username);
    if (!existing) {
      existing = {
        id: user.id,
        name: user.name,
        username: user.username,
        country: 'Colombia',
        countryCode: '🇨🇴',
        avatar: user.avatar,
        coverImage: user.avatar,
        isLive: false,
        status: 'away',
        autoReply: {
          enabled: true,
          statusMode: 'away_only',
          message: '¡Hola! 💕 En este momento me encuentro en modo Ausente. Deja tu mensaje y te responderé apenas regrese, o echa un vistazo a mis fotos exclusivas mientras tanto. ✨',
          attachLockedMedia: true,
          lockedMediaPrice: 80,
          lockedMediaTitle: 'Foto Exclusiva Inédita 🔥',
          delaySeconds: 1
        },
        viewers: 0,
        ratePerMin: 150,
        bio: `¡Hola a todos! Soy ${user.name}. Creadora en transmisión directa por Canddysex ✨`,
        age: 21,
        height: '1.65m',
        languages: 'Español',
        location: 'Medellín',
        followers: 1,
        photosCount: 0,
        videosCount: 0,
        verifiedBlue: true,
        biometricsDone: true,
        contractSigned: true,
        accumulatedEarningsUSD: 0,
        todayCoins: 0,
        activeSubscriptionsCount: 0,
        multimedia: [],
        verificationStatus: {
          identityDoc: 'completed',
          digitalContract: 'completed',
          facialBiometrics: 'completed',
          overall: 'approved'
        }
      };
      setModels(prev => [existing!, ...prev]);
    }
    return existing;
  };

  // Switch role for quick testing
  const switchRole = (role: UserRole) => {
    const found = users.find(u => u.role === role);
    let targetUser = found;
    if (!targetUser) {
      targetUser = {
        id: `u_${role}_${Date.now()}`,
        name: `Usuario ${role.toUpperCase()}`,
        username: `@${role}_user`,
        email: `${role}@canddysex.com`,
        role: role,
        customPermissions: rolePermissions[role],
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        coins: 1000,
        isVip: role === 'owner' || role === 'co_owner' || role === 'admin',
        status: 'active',
        createdAt: new Date().toISOString().split('T')[0]
      };
      setUsers(prev => [...prev, targetUser!]);
    }
    setCurrentUser(targetUser);

    if (role === 'model') {
      const modelProf = ensureModelProfile(targetUser);
      setSelectedModel(modelProf);
      setCurrentTab('broadcast_studio');
    }
  };

  const registerUser = (data: { name: string; username: string; email: string; role: UserRole; avatar?: string }) => {
    const cleanUsername = data.username.trim().startsWith('@') ? data.username.trim() : `@${data.username.trim()}`;
    const newUser: User = {
      id: `user_${Date.now()}`,
      name: data.name.trim() || data.username.trim(),
      username: cleanUsername,
      email: data.email.trim(),
      role: data.role,
      customPermissions: rolePermissions[data.role] || {},
      avatar: data.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      coins: 200, // Regalo de bienvenida 200 monedas
      isVip: false,
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0]
    };

    setUsers(prev => [newUser, ...prev]);
    setCurrentUser(newUser);

    if (data.role === 'model') {
      const newModel = ensureModelProfile(newUser);
      setSelectedModel(newModel);
      setCurrentTab('broadcast_studio'); // Entra directo al estudio para transmitir
    } else {
      setCurrentTab('explore');
    }

    addActivity({
      type: 'user_registered',
      title: '🎉 Nuevo Registro en la Plataforma',
      description: `¡Bienvenido a Canddysex, ${newUser.name} (${newUser.username})!`,
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    });
  };

  const loginUser = (emailOrUsername: string): boolean => {
    const query = emailOrUsername.trim().toLowerCase();
    const cleanQuery = query.startsWith('@') ? query : `@${query}`;
    const found = users.find(
      u => u.email.toLowerCase() === query || 
           u.username.toLowerCase() === query ||
           u.username.toLowerCase() === cleanQuery ||
           u.name.toLowerCase() === query
    );
    if (found) {
      setCurrentUser(found);
      if (found.role === 'model') {
        const modelProf = ensureModelProfile(found);
        setSelectedModel(modelProf);
        setCurrentTab('broadcast_studio');
      } else {
        setCurrentTab('explore');
      }
      return true;
    }
    return false;
  };

  const hasPermission = (key: PermissionKey): boolean => {
    if (currentUser.role === 'owner') return true;
    const userPerm = currentUser.customPermissions?.[key];
    if (userPerm !== undefined) return userPerm;
    return rolePermissions[currentUser.role]?.[key] ?? false;
  };

  const updateRolePermission = (role: UserRole, key: PermissionKey, value: boolean) => {
    setRolePermissions(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [key]: value
      }
    }));
  };

  const updateUserRole = (userId: string, newRole: UserRole) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          role: newRole,
          customPermissions: rolePermissions[newRole]
        };
      }
      return u;
    }));
    if (currentUser.id === userId) {
      const updatedUser = {
        ...currentUser,
        role: newRole,
        customPermissions: rolePermissions[newRole]
      };
      setCurrentUser(updatedUser);
      if (newRole === 'model') {
        const modelProf = ensureModelProfile(updatedUser);
        setSelectedModel(modelProf);
        setCurrentTab('broadcast_studio');
      }
    }
  };

  // VIP Membership purchase with EXACT 700 Coins bonus requirement
  const buyVipMembership = () => {
    const VIP_COIN_GRANT = 700;
    setCurrentUser(prev => ({
      ...prev,
      isVip: true,
      coins: prev.coins + VIP_COIN_GRANT,
      vipExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      autoRenewVip: true
    }));

    addActivity({
      type: 'vip_purchase',
      title: 'Membresía VIP Activada',
      description: `${currentUser.username} se ha suscrito a VIP 30 Días y ha recibido +700 Monedas de regalo 🎉`,
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/30'
    });
  };

  const buyCoins = (amount: number, bonus = 0) => {
    const total = amount + bonus;
    setCurrentUser(prev => ({
      ...prev,
      coins: prev.coins + total
    }));

    addActivity({
      type: 'gift',
      title: 'Recarga de Monedas',
      description: `${currentUser.username} ha comprado +${total} Monedas CANDDY (+$${((amount/100)).toFixed(2)} USD)`,
      badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    });
  };

  const sendTip = (coins: number, giftName = 'Propina Directa'): boolean => {
    if (currentUser.coins < coins) return false;

    setCurrentUser(prev => ({
      ...prev,
      coins: prev.coins - coins
    }));

    addChatMessage({
      senderName: currentUser.username,
      isVip: currentUser.isVip,
      text: `envió ${giftName} (${coins}C)`,
      gift: { name: giftName, coins, icon: 'favorite' }
    });

    addActivity({
      type: 'gift',
      title: 'Regalo Enviado',
      description: `${currentUser.username} envió ${giftName} (${coins} C) a ${selectedModel?.name || 'la modelo'}`,
      badgeColor: 'bg-primary/20 text-primary border-primary/30'
    });

    return true;
  };

  const toggleViewBot = () => {
    setBotConfig(prev => ({ ...prev, enabled: !prev.enabled }));
  };

  const boostViewers = (amount: number) => {
    setBotConfig(prev => ({ ...prev, baseBoost: prev.baseBoost + amount }));
  };

  const addChatMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: `msg_${Date.now()}_${Math.random()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, newMsg]);
  };

  const addActivity = (act: Omit<ActivityEvent, 'id' | 'timestamp'>) => {
    const newAct: ActivityEvent = {
      ...act,
      id: `act_${Date.now()}`,
      timestamp: 'Ahora mismo'
    };
    setActivities(prev => [newAct, ...prev.slice(0, 19)]);
  };

  const approveModelVerification = (modelId: string) => {
    setModels(prev => prev.map(m => {
      if (m.id === modelId) {
        return {
          ...m,
          isVerified: true,
          verifiedBlue: true,
          verificationStatus: { ...m.verificationStatus, overall: 'approved' }
        };
      }
      return m;
    }));
  };

  const requestPayout = (modelId: string, amountUSD: number) => {
    const model = models.find(m => m.id === modelId) || selectedModel;
    if (!model) return;
    const newReq = {
      id: `po_${Date.now()}`,
      modelName: model.name,
      amountUSD,
      method: 'Transferencia Bancaria Local',
      date: 'Hoy, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending' as const
    };
    setPayoutRequests(prev => [newReq, ...prev]);

    addActivity({
      type: 'payout_approved',
      title: 'Nueva Solicitud de Retiro',
      description: `${model.name} solicitó un retiro de $${amountUSD.toFixed(2)} USD. Pendiente de aprobación.`,
      badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30'
    });
  };

  const approvePayout = (id: string) => {
    setPayoutRequests(prev => prev.map(p => p.id === id ? { ...p, status: 'completed' as const } : p));
  };

  const addModelMultimedia = (item: { type: 'photo' | 'video'; url: string; title: string; isExclusive: boolean; priceCoins?: number }) => {
    const currentM = selectedModel || (currentUser.role === 'model' ? ensureModelProfile(currentUser) : null);
    if (!currentM) return;

    const newItem = {
      id: `media_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      type: item.type,
      url: item.url,
      title: item.title,
      isExclusive: item.isExclusive,
      priceCoins: item.priceCoins || 50,
      likes: 0
    };

    const updatedM = {
      ...currentM,
      photosCount: item.type === 'photo' ? currentM.photosCount + 1 : currentM.photosCount,
      videosCount: item.type === 'video' ? currentM.videosCount + 1 : currentM.videosCount,
      multimedia: [newItem, ...currentM.multimedia]
    };

    setSelectedModel(updatedM);

    setModels(prev => {
      const exists = prev.some(m => m.id === updatedM.id);
      if (exists) {
        return prev.map(m => m.id === updatedM.id ? updatedM : m);
      }
      return [updatedM, ...prev];
    });

    addActivity({
      type: 'gift',
      title: 'Nuevo Contenido Publicado',
      description: `${currentM.name} ha subido una nueva ${item.type === 'photo' ? 'foto' : 'video'} a su galería personal.`,
      badgeColor: 'bg-[#ff4a8d]/20 text-[#ff4a8d] border-[#ff4a8d]/30'
    });
  };

  const deleteModelMultimedia = (mediaId: string) => {
    if (!selectedModel) return;
    const updatedM = {
      ...selectedModel,
      multimedia: selectedModel.multimedia.filter(m => m.id !== mediaId)
    };
    setSelectedModel(updatedM);
    setModels(prev => prev.map(m => m.id === selectedModel.id ? updatedM : m));
  };

  const updateUserAvatar = (newAvatarUrl: string) => {
    setCurrentUser(prev => ({ ...prev, avatar: newAvatarUrl }));
    if (selectedModel) {
      const updated = { ...selectedModel, avatar: newAvatarUrl };
      setSelectedModel(updated);
      setModels(prev => prev.map(m => m.id === selectedModel.id ? updated : m));
    }
  };

  const updateUserProfile = (data: {
    name?: string;
    username?: string;
    email?: string;
    avatar?: string;
    bio?: string;
    country?: string;
    countryCode?: string;
    age?: number;
    height?: string;
    languages?: string;
    ratePerMin?: number;
  }) => {
    const cleanUsername = data.username ? (data.username.trim().startsWith('@') ? data.username.trim() : `@${data.username.trim()}`) : undefined;

    setCurrentUser(prev => ({
      ...prev,
      name: data.name?.trim() || prev.name,
      username: cleanUsername || prev.username,
      email: data.email?.trim() || prev.email,
      avatar: data.avatar || prev.avatar,
    }));

    setUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) {
        return {
          ...u,
          name: data.name?.trim() || u.name,
          username: cleanUsername || u.username,
          email: data.email?.trim() || u.email,
          avatar: data.avatar || u.avatar,
        };
      }
      return u;
    }));

    // Update model profile if currentUser is a model or matching model profile exists
    if (currentUser.role === 'model' || selectedModel) {
      const currentM = selectedModel || ensureModelProfile(currentUser);
      const updatedM = {
        ...currentM,
        name: data.name?.trim() || currentM.name,
        username: cleanUsername || currentM.username,
        avatar: data.avatar || currentM.avatar,
        bio: data.bio !== undefined ? data.bio : currentM.bio,
        country: data.country !== undefined ? data.country : currentM.country,
        countryCode: data.countryCode !== undefined ? data.countryCode : currentM.countryCode,
        age: data.age !== undefined ? data.age : currentM.age,
        height: data.height !== undefined ? data.height : currentM.height,
        languages: data.languages !== undefined ? data.languages : currentM.languages,
        ratePerMin: data.ratePerMin !== undefined ? data.ratePerMin : currentM.ratePerMin,
      };

      setSelectedModel(updatedM);
      setModels(prev => {
        const exists = prev.some(m => m.id === updatedM.id);
        if (exists) {
          return prev.map(m => m.id === updatedM.id ? updatedM : m);
        }
        return [updatedM, ...prev];
      });
    }

    addActivity({
      type: 'user_registered',
      title: 'Perfil Actualizado',
      description: `${data.name || currentUser.name} ha actualizado la información de su perfil.`,
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    });
  };

  const updateModelAutoReply = (modelId: string, autoReplyConfig: AutoReplyConfig, statusMode?: ModelStatus) => {
    setModels(prev => prev.map(m => {
      if (m.id === modelId) {
        return {
          ...m,
          status: statusMode || m.status || 'away',
          autoReply: autoReplyConfig
        };
      }
      return m;
    }));

    if (selectedModel && selectedModel.id === modelId) {
      setSelectedModel(prev => prev ? {
        ...prev,
        status: statusMode || prev.status || 'away',
        autoReply: autoReplyConfig
      } : null);
    }
  };

  const updateModelStatus = (modelId: string, status: ModelStatus) => {
    setModels(prev => prev.map(m => {
      if (m.id === modelId) {
        return { ...m, status };
      }
      return m;
    }));

    if (selectedModel && selectedModel.id === modelId) {
      setSelectedModel(prev => prev ? { ...prev, status } : null);
    }
  };

  const updateModelPrivateMode = (modelId: string, isPrivate: boolean, requiredVipLevel?: RequiredVipLevel) => {
    const newStatus: ModelStatus = isPrivate ? 'offline' : 'online';
    const reqLevel = requiredVipLevel || 'vip_gold';

    setModels(prev => prev.map(m => {
      if (m.id === modelId) {
        return {
          ...m,
          isPrivateMode: isPrivate,
          requiredVipLevel: reqLevel,
          status: isPrivate ? 'offline' : m.status
        };
      }
      return m;
    }));

    if (selectedModel && selectedModel.id === modelId) {
      setSelectedModel(prev => prev ? {
        ...prev,
        isPrivateMode: isPrivate,
        requiredVipLevel: reqLevel,
        status: isPrivate ? 'offline' : prev.status
      } : null);
    }

    addActivity({
      type: 'private_session',
      title: isPrivate ? '🔒 Modo Privado Global Activado' : '🔓 Modo Privado Desactivado',
      description: isPrivate 
        ? `Estado cambiado a Oculto. Acceso restringido a nivel VIP (${reqLevel.toUpperCase()}).`
        : `Estado restablecido a Púbico. Transmisión visible para la comunidad.`,
      badgeColor: isPrivate ? 'bg-[#ff4a8d]/20 text-[#ff4a8d] border-[#ff4a8d]/30' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    });
  };

  const startLiveStream = (title: string, category: string, rateCoins: number) => {
    let currentM = selectedModel;
    if (!currentM || currentUser.role === 'model') {
      currentM = ensureModelProfile(currentUser);
    }

    const updatedM = {
      ...currentM,
      isLive: true,
      ratePerMin: rateCoins
    };

    setSelectedModel(updatedM);

    setModels(prev => {
      const exists = prev.some(m => m.id === updatedM.id);
      if (exists) {
        return prev.map(m => m.id === updatedM.id ? updatedM : m);
      }
      return [updatedM, ...prev];
    });

    addActivity({
      type: 'live_start',
      title: '🔴 Transmisión en Vivo Iniciada',
      description: `¡${updatedM.name} ha iniciado un nuevo show en vivo! "${title}"`,
      badgeColor: 'bg-[#ff4a8d] text-white border-[#ff4a8d]'
    });
  };

  const endLiveStream = () => {
    if (!selectedModel) return;
    const updated = { ...selectedModel, isLive: false };
    setSelectedModel(updated);
    setModels(prev => prev.map(m => m.id === selectedModel.id ? updated : m));
  };

  return (
    <AppContext.Provider
      value={{
        currentTab,
        setCurrentTab,
        currentUser,
        setCurrentUser,
        switchRole,
        registerUser,
        loginUser,
        models,
        selectedModel,
        setSelectedModel,
        viewingModelProfile,
        setViewingModelProfile,
        addModelMultimedia,
        deleteModelMultimedia,
        updateUserAvatar,
        updateUserProfile,
        updateModelAutoReply,
        updateModelStatus,
        updateModelPrivateMode,
        startLiveStream,
        endLiveStream,
        users,
        rolePermissions,
        updateRolePermission,
        updateUserRole,
        buyVipMembership,
        buyCoins,
        sendTip,
        liveViewers,
        botConfig,
        setBotConfig,
        toggleViewBot,
        boostViewers,
        chatMessages,
        addChatMessage,
        activities,
        addActivity,
        screenRecordAlerts,
        triggerScreenRecordAlert,
        activeRecordingWarningModal,
        dismissRecordingWarningModal,
        approveModelVerification,
        requestPayout,
        payoutRequests,
        approvePayout,
        hasPermission
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
