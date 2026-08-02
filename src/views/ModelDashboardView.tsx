import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MediaUploadModal } from '../components/MediaUploadModal';
import { ModelOnboardingTutorial } from '../components/ModelOnboardingTutorial';
import { ModelStatus, RequiredVipLevel } from '../types';
import { pushNotificationService } from '../utils/pushNotificationService';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  LineChart,
  Line,
  ComposedChart,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';

const PERFORMANCE_DATA = [
  { month: 'Ene', suscriptores: 320, nuevosSuscriptores: 95, seguidoresTotales: 1420, nuevosSeguidores: 380, gananciasUSD: 1450, propinas: 380, privados: 620, suscripcionesUSD: 350, ppvUSD: 100 },
  { month: 'Feb', suscriptores: 510, nuevosSuscriptores: 190, seguidoresTotales: 2250, nuevosSeguidores: 830, gananciasUSD: 2180, propinas: 520, privados: 890, suscripcionesUSD: 580, ppvUSD: 190 },
  { month: 'Mar', suscriptores: 780, nuevosSuscriptores: 270, seguidoresTotales: 3400, nuevosSeguidores: 1150, gananciasUSD: 3120, propinas: 750, privados: 1250, suscripcionesUSD: 850, ppvUSD: 270 },
  { month: 'Abr', suscriptores: 1140, nuevosSuscriptores: 360, seguidoresTotales: 5100, nuevosSeguidores: 1700, gananciasUSD: 4450, propinas: 1100, privados: 1800, suscripcionesUSD: 1150, ppvUSD: 400 },
  { month: 'May', suscriptores: 1620, nuevosSuscriptores: 480, seguidoresTotales: 7300, nuevosSeguidores: 2200, gananciasUSD: 5900, propinas: 1450, privados: 2350, suscripcionesUSD: 1520, ppvUSD: 580 },
  { month: 'Jun', suscriptores: 2210, nuevosSuscriptores: 590, seguidoresTotales: 9800, nuevosSeguidores: 2500, gananciasUSD: 7800, propinas: 1950, privados: 3100, suscripcionesUSD: 2000, ppvUSD: 750 },
  { month: 'Jul', suscriptores: 2950, nuevosSuscriptores: 740, seguidoresTotales: 12900, nuevosSeguidores: 3100, gananciasUSD: 9650, propinas: 2400, privados: 3950, suscripcionesUSD: 2350, ppvUSD: 950 },
  { month: 'Ago', suscriptores: 3840, nuevosSuscriptores: 890, seguidoresTotales: 16800, nuevosSeguidores: 3900, gananciasUSD: 12400, propinas: 3100, privados: 4820, suscripcionesUSD: 3280, ppvUSD: 1200 },
];

const LIVE_PERFORMANCE_DATA = [
  { session: 'Live #1', fecha: '05 Jul', titulo: 'Noche de Chat Privado 💃', duracionMin: 45, espectadoresProm: 280, picoEspectadores: 520, propinasUSD: 240, meGusta: 1200 },
  { session: 'Live #2', fecha: '12 Jul', titulo: 'Especial Fin de Semana 🔥', duracionMin: 60, espectadoresProm: 410, picoEspectadores: 890, propinasUSD: 390, meGusta: 2450 },
  { session: 'Live #3', fecha: '19 Jul', titulo: 'Show Acústico & Preguntas VIP 🎤', duracionMin: 75, espectadoresProm: 680, picoEspectadores: 1250, propinasUSD: 620, meGusta: 3800 },
  { session: 'Live #4', fecha: '26 Jul', titulo: 'Fiesta Neón de Medianoche 🌟', duracionMin: 90, espectadoresProm: 950, picoEspectadores: 1820, propinasUSD: 850, meGusta: 5200 },
  { session: 'Live #5', fecha: '02 Ago', titulo: 'Transmisión Exclusiva Aniversario 🎉', duracionMin: 120, espectadoresProm: 1420, picoEspectadores: 2950, propinasUSD: 1380, meGusta: 8900 },
  { session: 'Live #6', fecha: '08 Ago', titulo: 'Celebración Meta de Seguidores 🚀', duracionMin: 110, espectadoresProm: 1890, picoEspectadores: 3600, propinasUSD: 1750, meGusta: 11400 },
];

const REVENUE_PIE_DATA = [
  { name: 'Shows Privados', value: 4820, color: '#8c0eff' },
  { name: 'Suscripciones VIP', value: 3280, color: '#00dbe9' },
  { name: 'Propinas en Vivo', value: 3100, color: '#ff4a8d' },
  { name: 'Venta Contenido PPV', value: 1200, color: '#f59e0b' },
];

export const ModelDashboardView: React.FC = () => {
  const { 
    selectedModel, 
    requestPayout, 
    payoutRequests, 
    setCurrentTab, 
    deleteModelMultimedia,
    updateModelAutoReply,
    updateModelStatus,
    updateModelPrivateMode
  } = useApp();
  
  const [activeTab, setActiveTab] = useState<'public' | 'private'>('public');
  const [chartMetric, setChartMetric] = useState<'all' | 'followers' | 'earnings' | 'lives'>('all');
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '6m' | '1y'>('6m');
  const [contractSigned, setContractSigned] = useState(true);
  const [biometricsDone, setBiometricsDone] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState<number>(248.50);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState<boolean>(false);

  // Auto-trigger tutorial on first visit for models
  useEffect(() => {
    const completed = localStorage.getItem('canddysex_model_onboarding_completed');
    const skipped = localStorage.getItem('canddysex_model_onboarding_skip');
    if (!completed && !skipped && selectedModel) {
      setIsTutorialOpen(true);
    }
  }, [selectedModel]);

  // Global Private Mode State
  const [isPrivateMode, setIsPrivateMode] = useState<boolean>(
    selectedModel?.isPrivateMode ?? false
  );
  const [requiredVipLevel, setRequiredVipLevel] = useState<RequiredVipLevel>(
    selectedModel?.requiredVipLevel ?? 'vip_gold'
  );
  const [privateModeToast, setPrivateModeToast] = useState<string | null>(null);

  // Smart Auto-Reply State
  const [autoReplyEnabled, setAutoReplyEnabled] = useState<boolean>(
    selectedModel?.autoReply?.enabled ?? true
  );
  const [modelStatus, setModelStatus] = useState<ModelStatus>(
    selectedModel?.status ?? 'away'
  );
  const [statusMode, setStatusMode] = useState<'away_only' | 'always' | 'busy_only'>(
    selectedModel?.autoReply?.statusMode ?? 'away_only'
  );
  const [replyMessage, setReplyMessage] = useState<string>(
    selectedModel?.autoReply?.message || 
    '¡Hola! 💕 En este momento me encuentro en modo Ausente. Deja tu mensaje y te responderé apenas regrese, o echa un vistazo a mis fotos exclusivas mientras tanto. ✨'
  );
  const [attachLockedMedia, setAttachLockedMedia] = useState<boolean>(
    selectedModel?.autoReply?.attachLockedMedia ?? true
  );
  const [lockedMediaTitle, setLockedMediaTitle] = useState<string>(
    selectedModel?.autoReply?.lockedMediaTitle || 'Foto Exclusiva Inédita 🔥'
  );
  const [lockedMediaPrice, setLockedMediaPrice] = useState<number>(
    selectedModel?.autoReply?.lockedMediaPrice || 80
  );
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Service Worker & Push Notification State
  const [pushPermission, setPushPermission] = useState<NotificationPermission>(
    pushNotificationService.getPermissionStatus()
  );
  const [swActive, setSwActive] = useState<boolean>(false);
  const [notifyMessages, setNotifyMessages] = useState<boolean>(true);
  const [notifyTips, setNotifyTips] = useState<boolean>(true);
  const [notifyVIPs, setNotifyVIPs] = useState<boolean>(true);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [pushToast, setPushToast] = useState<string | null>(null);

  useEffect(() => {
    // Check Service Worker status
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((reg) => {
        if (reg) setSwActive(true);
      }).catch(() => setSwActive(false));
    }
  }, []);

  const handleEnablePush = async () => {
    const perm = await pushNotificationService.requestPermission();
    setPushPermission(perm);
    if (perm === 'granted') {
      setPushToast('¡Notificaciones Push activadas con éxito!');
      pushNotificationService.sendNotification({
        title: '🔔 CANDDYSEX Push Activado',
        body: 'Recibirás alertas en tiempo real de nuevos mensajes privados y propinas aun si estás en otra pestaña.',
        url: '/model_dashboard'
      });
      setTimeout(() => setPushToast(null), 4000);
    } else if (perm === 'denied') {
      setPushToast('Permisos de notificación denegados en el navegador.');
      setTimeout(() => setPushToast(null), 4000);
    }
  };

  const handleInstantTestPush = async () => {
    const sent = await pushNotificationService.sendNotification({
      title: '💬 CANDDYSEX - ¡Nuevo Mensaje Privado Recibido!',
      body: 'CarlosVIP2026 te ha enviado un mensaje privado ($50 USD). Toca para responder.',
      url: '/private_chat',
      tag: 'test-push-instant'
    });
    if (sent) {
      setPushToast('Notificación Push enviada a tu dispositivo.');
    } else {
      setPushToast('Debes permitir las notificaciones del navegador.');
    }
    setTimeout(() => setPushToast(null), 4000);
  };

  const handleSimulateBackgroundPush = () => {
    setCountdown(5);
    setPushToast('⏱️ Cuenta regresiva iniciada. ¡Cambia de pestaña o minimiza el navegador ahora!');
    
    let timer = 5;
    const interval = setInterval(() => {
      timer -= 1;
      if (timer > 0) {
        setCountdown(timer);
      } else {
        clearInterval(interval);
        setCountdown(null);
        pushNotificationService.sendNotification({
          title: '🔥 CANDDYSEX - ¡Propina de $100 USD Recibida!',
          body: 'Has recibido una propina de 1,000 monedas de Alex_S mientras estabas en otra pestaña. 💃',
          url: '/model_dashboard',
          tag: 'test-push-background'
        });
        setPushToast('Notificación enviada en segundo plano via Service Worker.');
        setTimeout(() => setPushToast(null), 4000);
      }
    }, 1000);
  };

  React.useEffect(() => {
    if (selectedModel) {
      if (selectedModel.status) setModelStatus(selectedModel.status);
      if (selectedModel.autoReply) {
        setAutoReplyEnabled(selectedModel.autoReply.enabled);
        setStatusMode(selectedModel.autoReply.statusMode);
        setReplyMessage(selectedModel.autoReply.message);
        setAttachLockedMedia(selectedModel.autoReply.attachLockedMedia);
        setLockedMediaTitle(selectedModel.autoReply.lockedMediaTitle);
        setLockedMediaPrice(selectedModel.autoReply.lockedMediaPrice);
      }
    }
  }, [selectedModel?.id]);

  const handleTogglePrivateMode = (enabled: boolean) => {
    setIsPrivateMode(enabled);
    if (selectedModel) {
      updateModelPrivateMode(selectedModel.id, enabled, requiredVipLevel);
      setPrivateModeToast(
        enabled 
          ? '🔒 Modo Privado Global activado. Tu estado cambió automáticamente a Oculto.' 
          : '🔓 Modo Privado Global desactivado. Tu perfil y transmisiones vuelven a ser públicos.'
      );
      setTimeout(() => setPrivateModeToast(null), 3500);
    }
  };

  const handleUpdateVipLevel = (level: RequiredVipLevel) => {
    setRequiredVipLevel(level);
    if (selectedModel) {
      updateModelPrivateMode(selectedModel.id, isPrivateMode, level);
      setPrivateModeToast(`¡Nivel VIP requerido actualizado con éxito!`);
      setTimeout(() => setPrivateModeToast(null), 3000);
    }
  };

  const handleSaveAutoReply = () => {
    if (!selectedModel) return;
    updateModelAutoReply(
      selectedModel.id,
      {
        enabled: autoReplyEnabled,
        statusMode: statusMode,
        message: replyMessage.trim(),
        attachLockedMedia,
        lockedMediaTitle,
        lockedMediaPrice,
        delaySeconds: 1
      },
      modelStatus
    );
    setSaveToast('¡Ajustes de Autorespuesta Inteligente guardados con éxito!');
    setTimeout(() => setSaveToast(null), 3000);
  };

  const handlePresetSelect = (text: string) => {
    setReplyMessage(text);
  };

  const handleRequestPayout = () => {
    if (!selectedModel) return;
    if (payoutAmount < 20) {
      alert('El monto mínimo para retiro es $20.00 USD.');
      return;
    }
    requestPayout(selectedModel.id, payoutAmount);
    alert(`Solicitud de retiro de $${payoutAmount.toFixed(2)} USD registrada correctamente. Será procesada en 24-48 horas.`);
  };

  const handleSimulateFacialBiometrics = () => {
    alert('Iniciando verificación biométrica facial en 3D...');
    setTimeout(() => {
      setBiometricsDone(true);
      alert('¡Verificación biométrica completada con éxito!');
    }, 1200);
  };

  if (!selectedModel) {
    return (
      <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-24 pb-28 px-4 max-w-xl mx-auto text-center space-y-6">
        <div className="glass-card rounded-3xl p-8 border border-white/10 space-y-4">
          <span className="material-symbols-outlined text-5xl text-[#ff4a8d]">dashboard</span>
          <h2 className="font-['Sora'] font-bold text-xl text-white">Panel de Modelo Inactivo</h2>
          <p className="text-xs text-gray-300 font-['Hanken_Grotesk']">
            Para ver tu panel de analíticas y contenido, inicia sesión o regístrate como modelo.
          </p>
          <div className="flex gap-3 justify-center pt-2">
            <button
              onClick={() => setCurrentTab('register')}
              className="px-5 py-2.5 rounded-xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold text-xs"
            >
              Registrarme como Modelo
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredMultimedia = selectedModel.multimedia.filter(item => 
    activeTab === 'private' ? item.isExclusive : !item.isExclusive
  );

  return (
    <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-20 pb-28 px-4 md:px-8 max-w-5xl mx-auto space-y-6">
      
      {/* Tutorial Modal Component */}
      <ModelOnboardingTutorial
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      {/* Model Welcome & Onboarding Banner */}
      <div className="glass-panel rounded-3xl p-5 border border-[#ff4a8d]/40 bg-gradient-to-r from-[#200d1c] via-[#140813] to-[#000000] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl relative overflow-hidden">
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-[#ff4a8d]/20 border border-[#ff4a8d]/60 flex items-center justify-center text-[#ffb1c4] shadow-lg shadow-[#ff4a8d]/20 shrink-0">
            <span className="material-symbols-outlined text-2xl">school</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-[#ff4a8d]/30 text-[#ffb1c4] font-['JetBrains_Mono'] text-[10px] font-bold px-2 py-0.5 rounded uppercase border border-[#ff4a8d]/50">
                GUÍA INTERACTIVA DE MODELO
              </span>
            </div>
            <h3 className="font-['Sora'] font-bold text-sm text-white mt-0.5">
              Tutorial de Inicio para Creadoras
            </h3>
            <p className="text-xs text-gray-300 font-['Hanken_Grotesk']">
              Aprende a configurar tu perfil, transmisiones, modo privado y autorespuesta inteligente en 5 sencillos pasos.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsTutorialOpen(true)}
          className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#ff4a8d] to-[#8c0eff] hover:opacity-90 text-white font-['Sora'] font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#ff4a8d]/30 shrink-0 transition-all active:scale-95"
        >
          <span className="material-symbols-outlined text-base">play_circle</span>
          <span>Abrir Tutorial</span>
        </button>
      </div>

      {/* Private Messages Inbox Shortcut Card for Models */}
      <div 
        onClick={() => setCurrentTab('messages_inbox')}
        className="glass-panel rounded-3xl p-5 border border-[#8c0eff]/40 bg-gradient-to-r from-[#8c0eff]/20 via-[#18121e] to-transparent flex items-center justify-between cursor-pointer hover:border-[#8c0eff] transition-all shadow-xl group"
      >
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-[#8c0eff]/30 border border-[#8c0eff]/50 flex items-center justify-center text-[#d9b9ff] group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-2xl">forum</span>
            </div>
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#ff4a8d] text-white text-[10px] font-['JetBrains_Mono'] font-bold flex items-center justify-center border border-black animate-pulse">
              3
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-[#00dbe9] font-['JetBrains_Mono'] text-[10px] font-bold tracking-wider uppercase">
                CHAT DE VOZ Y MENSAJES PRIVADOS
              </span>
            </div>
            <h3 className="font-['Sora'] font-bold text-sm text-white mt-0.5">
              Tienes 3 mensajes privados y notas de voz sin leer
            </h3>
            <p className="text-xs text-gray-400 font-['Hanken_Grotesk']">
              Atiende a tus fans VIP por chat privado fuera del en vivo y vende contenido exclusivo.
            </p>
          </div>
        </div>

        <button className="hidden sm:flex px-4 py-2 rounded-xl bg-[#8c0eff] hover:bg-[#8c0eff]/90 text-white font-['Sora'] font-bold text-xs items-center gap-1 shrink-0 shadow-lg shadow-[#8c0eff]/30">
          <span>Abrir Mensajes</span>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
        </button>
      </div>

      {/* Toast Notification for Private Mode */}
      {privateModeToast && (
        <div className="fixed top-20 right-4 z-50 bg-[#ff4a8d]/90 text-white font-['Sora'] text-xs font-bold px-4 py-3 rounded-2xl backdrop-blur-md shadow-2xl border border-white/20 flex items-center gap-2 animate-bounce">
          <span className="material-symbols-outlined text-sm">lock</span>
          <span>{privateModeToast}</span>
        </div>
      )}

      {/* Global Private Mode & VIP Access Control Panel */}
      <div className="glass-panel rounded-3xl p-6 border border-[#ff4a8d]/40 bg-gradient-to-br from-[#200e19] via-[#120710] to-[#000000] space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ff4a8d]/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Panel Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#ff4a8d]/20 border border-[#ff4a8d]/60 flex items-center justify-center text-[#ffb1c4] shadow-lg shadow-[#ff4a8d]/20">
              <span className="material-symbols-outlined text-2xl">security</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-[#ff4a8d]/30 text-[#ffb1c4] font-['JetBrains_Mono'] text-[10px] font-bold px-2 py-0.5 rounded uppercase border border-[#ff4a8d]/50">
                  PRIVACIDAD GLOBAL Y ACCESO VIP
                </span>
                {isPrivateMode ? (
                  <span className="text-xs text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded font-['JetBrains_Mono'] border border-amber-500/30 flex items-center gap-1 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                    🔒 ESTADO: OCULTO
                  </span>
                ) : (
                  <span className="text-xs text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded font-['JetBrains_Mono'] border border-emerald-500/30 font-bold">
                    🟢 ESTADO: PÚBLICO
                  </span>
                )}
              </div>
              <h2 className="font-['Sora'] font-bold text-lg text-white mt-1">
                Modo Privado Global
              </h2>
              <p className="text-xs text-gray-300 font-['Hanken_Grotesk']">
                Oculta tu estado de conexión y restringe el acceso a transmisiones y chat solo para suscriptores VIP autorizados.
              </p>
            </div>
          </div>

          {/* Master Switch Toggle */}
          <div className="flex items-center gap-3 bg-black/60 p-3 rounded-2xl border border-white/10 shrink-0">
            <div className="text-right">
              <span className="text-xs font-['Sora'] font-bold text-white block">
                {isPrivateMode ? '🔒 Modo Privado Activado' : '🌐 Modo Público (Normal)'}
              </span>
              <span className="text-[10px] text-gray-400 font-['JetBrains_Mono'] block">
                {isPrivateMode ? 'Conexión Oculta para no-VIP' : 'Visible para toda la comunidad'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleTogglePrivateMode(!isPrivateMode)}
              className={`w-14 h-7 rounded-full transition-colors relative p-1 ${
                isPrivateMode ? 'bg-[#ff4a8d]' : 'bg-gray-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform shadow-md ${
                  isPrivateMode ? 'translate-x-7' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* VIP Requirement Configuration */}
        <div className="space-y-4 relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <label className="text-xs font-['Sora'] font-bold text-white flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-[#00dbe9]">workspace_premium</span>
              Nivel Mínimo VIP Requerido para Ver Transmisiones y Enviar Mensajes
            </label>
            <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400">
              Aplica únicamente cuando el Modo Privado está activo
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                id: 'any_vip',
                title: 'Cualquier VIP',
                subtitle: 'VIP Plata, Oro o Diamante',
                badge: 'Acceso General VIP',
                icon: 'verified_user'
              },
              {
                id: 'vip_silver',
                title: 'VIP Plata+',
                subtitle: 'Nivel 1 o superior',
                badge: 'Filtro Básico',
                icon: 'star'
              },
              {
                id: 'vip_gold',
                title: 'VIP Oro+',
                subtitle: 'Nivel 2 o superior',
                badge: 'Recomendado Exclusivo',
                icon: 'military_tech'
              },
              {
                id: 'vip_diamond',
                title: 'VIP Diamante',
                subtitle: 'Nivel 3 Máximo',
                badge: 'Ultra Exclusivo',
                icon: 'diamond'
              }
            ].map((option) => {
              const isSelected = requiredVipLevel === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleUpdateVipLevel(option.id as RequiredVipLevel)}
                  className={`p-3.5 rounded-2xl text-left border transition-all flex flex-col justify-between space-y-2 relative ${
                    isSelected
                      ? 'border-[#ff4a8d] bg-[#ff4a8d]/20 shadow-lg shadow-[#ff4a8d]/20 text-white font-bold'
                      : 'border-white/10 bg-black/40 hover:bg-white/5 text-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="material-symbols-outlined text-xl text-[#ff4a8d]">
                      {option.icon}
                    </span>
                    {isSelected && (
                      <span className="material-symbols-outlined text-sm text-[#ff4a8d]">
                        check_circle
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-['Sora'] text-xs font-bold text-white">{option.title}</h4>
                    <p className="text-[10px] text-gray-400 font-['Hanken_Grotesk']">{option.subtitle}</p>
                  </div>
                  <span className="text-[9px] font-['JetBrains_Mono'] px-1.5 py-0.5 rounded bg-white/10 self-start text-gray-300">
                    {option.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Explanation Box */}
          <div className="p-4 rounded-2xl bg-black/50 border border-white/10 text-xs text-gray-300 space-y-2 font-['Hanken_Grotesk']">
            <div className="flex items-center gap-2 font-['Sora'] font-bold text-amber-300">
              <span className="material-symbols-outlined text-sm">info</span>
              <span>¿Cómo funciona el Modo Privado Global?</span>
            </div>
            <p className="leading-relaxed text-gray-300">
              Al activar el Modo Privado, tu estado de presencia en la plataforma cambiará automáticamente a <strong className="text-amber-300">Oculto</strong>. 
              Los usuarios que no tengan la suscripción <strong className="text-[#ff4a8d]">VIP Requerida</strong> verán tu perfil con acceso restringido y no podrán ingresar a tus salas de transmisión en vivo ni enviarte mensajes directos.
            </p>
          </div>
        </div>
      </div>

      {/* Smart Auto-Reply Settings Panel (Autorespuesta Inteligente) */}
      <div className="glass-panel rounded-3xl p-6 border border-[#8c0eff]/40 bg-gradient-to-br from-[#181228] via-[#100d1a] to-[#000000] space-y-6 shadow-2xl">
        
        {/* Panel Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#8c0eff]/30 border border-[#8c0eff]/60 flex items-center justify-center text-[#d9b9ff] shadow-lg shadow-[#8c0eff]/20">
              <span className="material-symbols-outlined text-2xl">smart_toy</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-[#8c0eff]/30 text-[#d9b9ff] font-['JetBrains_Mono'] text-[10px] font-bold px-2 py-0.5 rounded uppercase border border-[#8c0eff]/50">
                  SISTEMA IA INBOX
                </span>
                <span className="text-xs text-gray-400 font-['JetBrains_Mono']">Configuración de Creador</span>
              </div>
              <h2 className="font-['Sora'] font-bold text-lg text-white mt-0.5">
                Autorespuesta Inteligente (Modo Ausente)
              </h2>
              <p className="text-xs text-gray-400 font-['Hanken_Grotesk']">
                Responde automáticamente a los suscriptores cuando te escriban al inbox y estés fuera de línea o ausente.
              </p>
            </div>
          </div>

          {/* Toggle Master Switch */}
          <div className="flex items-center gap-3 bg-black/40 p-2.5 rounded-2xl border border-white/10 shrink-0">
            <span className="text-xs font-['Sora'] font-bold text-white">
              {autoReplyEnabled ? '🟢 Autorespuesta Activa' : '⚪ Desactivada'}
            </span>
            <button
              type="button"
              onClick={() => setAutoReplyEnabled(!autoReplyEnabled)}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                autoReplyEnabled ? 'bg-[#ff4a8d]' : 'bg-gray-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  autoReplyEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Status Mode Selector & Trigger Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Status Selector */}
          <div className="space-y-2">
            <label className="text-xs font-['Sora'] font-bold text-gray-300 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-[#00dbe9]">person_pin</span>
              Tu Estado Actual de Disponibilidad
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setModelStatus('online');
                  if (selectedModel) updateModelStatus(selectedModel.id, 'online');
                }}
                className={`p-2.5 rounded-xl border text-xs font-['Sora'] font-bold flex flex-col items-center gap-1 transition-all ${
                  modelStatus === 'online'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/10'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                }`}
              >
                <span className="text-base">🟢</span>
                <span>En Línea</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setModelStatus('away');
                  if (selectedModel) updateModelStatus(selectedModel.id, 'away');
                }}
                className={`p-2.5 rounded-xl border text-xs font-['Sora'] font-bold flex flex-col items-center gap-1 transition-all ${
                  modelStatus === 'away'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-md shadow-amber-500/10'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                }`}
              >
                <span className="text-base">🌙</span>
                <span>Ausente</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setModelStatus('busy');
                  if (selectedModel) updateModelStatus(selectedModel.id, 'busy');
                }}
                className={`p-2.5 rounded-xl border text-xs font-['Sora'] font-bold flex flex-col items-center gap-1 transition-all ${
                  modelStatus === 'busy'
                    ? 'bg-red-500/20 border-red-500 text-red-300 shadow-md shadow-red-500/10'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                }`}
              >
                <span className="text-base">🔴</span>
                <span>Ocupada</span>
              </button>
            </div>
            <p className="text-[11px] text-gray-400 font-['Hanken_Grotesk']">
              Estado actual: <strong className="text-white uppercase">{modelStatus}</strong>.
            </p>
          </div>

          {/* Trigger Condition Rule */}
          <div className="space-y-2">
            <label className="text-xs font-['Sora'] font-bold text-gray-300 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-[#ff4a8d]">tune</span>
              ¿Cuándo responder automáticamente?
            </label>
            <div className="space-y-1.5 bg-black/30 p-2.5 rounded-xl border border-white/10 text-xs font-['Hanken_Grotesk']">
              <label className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-white/5">
                <input
                  type="radio"
                  name="statusMode"
                  checked={statusMode === 'away_only'}
                  onChange={() => setStatusMode('away_only')}
                  className="accent-[#ff4a8d]"
                />
                <span className="text-gray-200 font-bold">Solo en estado 'Ausente' 🌙</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-white/5">
                <input
                  type="radio"
                  name="statusMode"
                  checked={statusMode === 'busy_only'}
                  onChange={() => setStatusMode('busy_only')}
                  className="accent-[#ff4a8d]"
                />
                <span className="text-gray-200 font-bold">Solo en 'Ocupada' / En Show Privado 🔴</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-white/5">
                <input
                  type="radio"
                  name="statusMode"
                  checked={statusMode === 'always'}
                  onChange={() => setStatusMode('always')}
                  className="accent-[#ff4a8d]"
                />
                <span className="text-gray-200 font-bold">Siempre (A todo mensaje recibido) ⚡</span>
              </label>
            </div>
          </div>
        </div>

        {/* Message Editor & Quick Preset Templates */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-['Sora'] font-bold text-gray-200 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-[#8c0eff]">edit_note</span>
              Mensaje de Autorespuesta Personalizado
            </label>
            <span className="text-[10px] text-gray-400 font-['JetBrains_Mono']">
              {replyMessage.length}/300
            </span>
          </div>

          <textarea
            rows={3}
            maxLength={300}
            value={replyMessage}
            onChange={(e) => setReplyMessage(e.target.value)}
            placeholder="Escribe el mensaje automático que recibirán tus suscriptores..."
            className="w-full bg-[#0d0914] border border-white/15 rounded-2xl p-3.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff4a8d] font-['Hanken_Grotesk'] leading-relaxed shadow-inner"
          />

          {/* Preset Buttons */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-['JetBrains_Mono'] text-gray-400 block">
              💡 PLANTILLAS RÁPIDAS (Haz clic para usar):
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handlePresetSelect('¡Hola fan VIP! 🌙 En este momento me encuentro ausente descansando. Déjame un mensaje lindo y apenas despierte te responderé con mucho cariño 💕.')}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-[#8c0eff]/20 border border-white/10 hover:border-[#8c0eff]/40 text-[11px] text-gray-300 hover:text-white font-['Hanken_Grotesk'] transition-all text-left"
              >
                🌙 Modo Ausente / Descanso
              </button>
              <button
                type="button"
                onClick={() => handlePresetSelect('¡Hola! 🎬 Actualmente me encuentro en un show privado o grabando. Únete a mi sala o déjame una propina para responderte más rápido 🔥.')}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-[#8c0eff]/20 border border-white/10 hover:border-[#8c0eff]/40 text-[11px] text-gray-300 hover:text-white font-['Hanken_Grotesk'] transition-all text-left"
              >
                🎬 Show Privado en Curso
              </button>
              <button
                type="button"
                onClick={() => handlePresetSelect('¡Hola amor! 💕 Gracias por escribirme. Mientras regreso, te dejo una foto inédita exclusiva abajo que puedes desbloquear ahora mismo ✨.')}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-[#8c0eff]/20 border border-white/10 hover:border-[#8c0eff]/40 text-[11px] text-gray-300 hover:text-white font-['Hanken_Grotesk'] transition-all text-left"
              >
                🔥 Venta de Foto Exclusiva
              </button>
            </div>
          </div>
        </div>

        {/* Upsell Exclusive Photo Toggle Section */}
        <div className="glass-card p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-400">lock</span>
              <div>
                <h4 className="font-['Sora'] font-bold text-xs text-white">
                  Monetización Automática: Adjuntar Contenido Exclusivo con Candado
                </h4>
                <p className="text-[10px] text-gray-400 font-['Hanken_Grotesk']">
                  Envía automáticamente una foto o video bloqueado para generar ingresos mientras estás ausente.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAttachLockedMedia(!attachLockedMedia)}
              className={`w-10 h-5 rounded-full transition-colors relative p-0.5 ${
                attachLockedMedia ? 'bg-amber-500' : 'bg-gray-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  attachLockedMedia ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {attachLockedMedia && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10 text-xs">
              <div>
                <label className="text-[11px] font-['Sora'] font-bold text-gray-300 block mb-1">
                  Título del Contenido Exclusivo
                </label>
                <input
                  type="text"
                  value={lockedMediaTitle}
                  onChange={(e) => setLockedMediaTitle(e.target.value)}
                  placeholder="Ej: Set Privado Sin Censura 🔥"
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="text-[11px] font-['Sora'] font-bold text-gray-300 block mb-1">
                  Precio en Monedas (C)
                </label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min={10}
                    max={1000}
                    step={10}
                    value={lockedMediaPrice}
                    onChange={(e) => setLockedMediaPrice(Number(e.target.value))}
                    className="w-full bg-black/60 border border-white/15 rounded-xl p-2 pr-8 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                  />
                  <span className="absolute right-3 text-amber-400 font-bold text-xs">C</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Save Button and Confirmation Toast */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          {saveToast ? (
            <div className="text-xs text-emerald-400 font-['Sora'] font-bold flex items-center gap-1.5 animate-fade-in">
              <span className="material-symbols-outlined text-sm text-emerald-400">check_circle</span>
              <span>{saveToast}</span>
            </div>
          ) : (
            <span className="text-[11px] text-gray-400 font-['Hanken_Grotesk']">
              * Los cambios se aplicarán de inmediato a los nuevos mensajes entrantes.
            </span>
          )}

          <button
            type="button"
            onClick={handleSaveAutoReply}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#8c0eff] hover:bg-[#8c0eff]/90 text-white font-['Sora'] font-bold text-xs shadow-xl shadow-[#8c0eff]/30 flex items-center justify-center gap-2 transition-all active:scale-95 border border-white/20 shrink-0"
          >
            <span className="material-symbols-outlined text-sm">save</span>
            Guardar Autorespuesta Inteligente
          </button>
        </div>

      </div>

      {/* Transmit / Go Live Call to Action Card */}
      <div className="glass-panel rounded-3xl p-6 border border-[#ff4a8d]/40 bg-gradient-to-r from-[#ff4a8d]/20 via-[#8c0eff]/20 to-[#00dbe9]/10 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="w-14 h-14 rounded-2xl bg-[#ff4a8d] flex items-center justify-center text-white shadow-lg shadow-[#ff4a8d]/40 animate-pulse">
            <span className="material-symbols-outlined text-3xl">sensors</span>
          </div>
          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <span className="bg-red-500 text-white font-['JetBrains_Mono'] text-[10px] font-bold px-2 py-0.5 rounded uppercase animate-ping">
                EN VIVO
              </span>
              <h2 className="font-['Sora'] font-extrabold text-xl text-white">Transmitir en Vivo</h2>
            </div>
            <p className="text-xs text-gray-200 font-['Hanken_Grotesk'] max-w-md mt-1">
              Inicia tu show en vivo con tu cámara web o celular, configura tu tarifa por minuto y recibe propinas en tiempo real.
            </p>
          </div>
        </div>

        <button
          onClick={() => setCurrentTab('broadcast_studio')}
          className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold text-xs shadow-xl shadow-[#ff4a8d]/40 flex items-center justify-center gap-2 transition-all active:scale-95 border border-white/20 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-lg">videocam</span>
          ABRIR ESTUDIO Y TRANSMITIR
        </button>
      </div>

      {/* Model Cover Profile Header (Matching Image 5) */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-white/10 p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div className="relative group">
            <img
              src={selectedModel.avatar}
              alt={selectedModel.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-[#ff4a8d] shadow-xl protected-content"
            />
            <button
              onClick={() => setIsMediaModalOpen(true)}
              className="absolute bottom-0 right-0 p-1.5 bg-[#ff4a8d] text-white rounded-full shadow-lg hover:scale-110 transition-transform"
              title="Cambiar Foto de Perfil"
            >
              <span className="material-symbols-outlined text-xs">photo_camera</span>
            </button>
          </div>

          <div className="text-center sm:text-left space-y-1 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h1 className="font-['Sora'] font-bold text-2xl text-white flex items-center justify-center sm:justify-start gap-2">
                {selectedModel.username}
                <span className="material-symbols-outlined text-[#00dbe9] text-xl">verified</span>
                <span className="px-2 py-0.5 rounded bg-black/60 text-[10px] font-['JetBrains_Mono'] border border-white/10">
                  {selectedModel.countryCode}
                </span>
              </h1>
              <div className="flex gap-2 justify-center">
                <button 
                  onClick={() => setIsMediaModalOpen(true)}
                  className="bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold px-4 py-2 rounded-xl text-xs shadow-lg shadow-[#ff4a8d]/30 flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-sm">upload_file</span>
                  Subir Foto de Galería
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-300 font-['Hanken_Grotesk'] max-w-xl leading-relaxed">
              {selectedModel.bio}
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-4 pt-2 text-xs font-['JetBrains_Mono'] text-gray-400">
              <span>EDAD: <strong className="text-white">{selectedModel.age}</strong></span>
              <span>ALTURA: <strong className="text-white">{selectedModel.height}</strong></span>
              <span>IDIOMA: <strong className="text-white">{selectedModel.languages}</strong></span>
              <span>UBIC.: <strong className="text-white">{selectedModel.location}</strong></span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/10 text-center font-['Sora']">
          <div className="glass-card p-3 rounded-xl border border-white/5">
            <span className="font-extrabold text-xl text-white">{(selectedModel.followers/1000).toFixed(1)}k</span>
            <span className="block text-[10px] font-['JetBrains_Mono'] text-gray-400 tracking-wider">SEGUIDORES</span>
          </div>
          <div className="glass-card p-3 rounded-xl border border-white/5">
            <span className="font-extrabold text-xl text-white">{selectedModel.photosCount}</span>
            <span className="block text-[10px] font-['JetBrains_Mono'] text-gray-400 tracking-wider">FOTOS</span>
          </div>
          <div className="glass-card p-3 rounded-xl border border-white/5">
            <span className="font-extrabold text-xl text-white">{selectedModel.videosCount}</span>
            <span className="block text-[10px] font-['JetBrains_Mono'] text-gray-400 tracking-wider">VIDEOS</span>
          </div>
        </div>
      </div>

      {/* Model Earnings Dashboard Cards (Matching Image 4 & 5) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Accumulated Earnings */}
        <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3">
          <span className="font-['JetBrains_Mono'] text-[10px] text-gray-400 tracking-wider uppercase">
            GANANCIAS ACUMULADAS
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-['Sora'] font-extrabold text-3xl text-white">
              ${selectedModel.accumulatedEarningsUSD.toFixed(2)}
            </span>
            <span className="text-[10px] text-gray-400 font-['JetBrains_Mono']">Comisión: 8%</span>
          </div>
          <button
            onClick={handleRequestPayout}
            className="w-full bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold py-2.5 rounded-xl text-xs transition-all active:scale-95 shadow-md shadow-[#ff4a8d]/30"
          >
            Solicitar Retiro
          </button>
        </div>

        {/* Monedas Hoy */}
        <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3">
          <span className="font-['JetBrains_Mono'] text-[10px] text-gray-400 tracking-wider uppercase">
            MONEDAS HOY
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-['Sora'] font-extrabold text-3xl text-[#d9b9ff]">
              {selectedModel.todayCoins.toLocaleString()} C
            </span>
            <span className="text-xs text-emerald-400 font-['JetBrains_Mono'] font-bold">+12% vs ayer</span>
          </div>
          <p className="text-[11px] text-gray-400">Ingresos generados por propinas y chats privados.</p>
        </div>

        {/* Suscripciones Activas */}
        <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3">
          <span className="font-['JetBrains_Mono'] text-[10px] text-gray-400 tracking-wider uppercase">
            SUSCRIPCIONES ACTIVAS
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-['Sora'] font-extrabold text-3xl text-white">
              {selectedModel.activeSubscriptionsCount}
            </span>
            <span className="text-xs text-[#00dbe9] font-['JetBrains_Mono'] font-bold">Fans VIP</span>
          </div>
          <p className="text-[11px] text-gray-400">Suscriptores activos en tu canal exclusivo.</p>
        </div>
      </div>

      {/* Analytics Performance Dashboard with Recharts */}
      <div className="glass-panel rounded-3xl p-6 border border-white/10 bg-[#131314] space-y-6">
        
        {/* Dashboard Header & Controls */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#ff4a8d]">analytics</span>
              <h3 className="font-['Sora'] font-bold text-lg text-white">Panel de Estadísticas Detalladas & Métricas Clave</h3>
            </div>
            <p className="text-xs text-gray-400 font-['Hanken_Grotesk']">
              Monitorización en tiempo real de seguidores, ingresos mensuales y métricas de transmisiones en vivo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Metric Category Switcher */}
            <div className="flex flex-wrap bg-white/5 p-1 rounded-xl border border-white/10 text-xs font-['Sora']">
              <button
                type="button"
                onClick={() => setChartMetric('all')}
                className={`px-3 py-1.5 rounded-lg transition-all ${chartMetric === 'all' ? 'bg-[#ff4a8d] text-white font-bold shadow-md shadow-[#ff4a8d]/30' : 'text-gray-400 hover:text-white'}`}
              >
                Vista General
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('followers')}
                className={`px-3 py-1.5 rounded-lg transition-all ${chartMetric === 'followers' ? 'bg-[#00dbe9] text-black font-bold shadow-md' : 'text-gray-400 hover:text-white'}`}
              >
                👥 Seguidores
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('earnings')}
                className={`px-3 py-1.5 rounded-lg transition-all ${chartMetric === 'earnings' ? 'bg-[#8c0eff] text-white font-bold shadow-md shadow-[#8c0eff]/30' : 'text-gray-400 hover:text-white'}`}
              >
                💰 Ingresos USD
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('lives')}
                className={`px-3 py-1.5 rounded-lg transition-all ${chartMetric === 'lives' ? 'bg-amber-400 text-black font-bold shadow-md' : 'text-gray-400 hover:text-white'}`}
              >
                📡 Shows En Vivo
              </button>
            </div>

            {/* Timeframe Selector */}
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="bg-[#1c1b1c] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#ff4a8d] font-['JetBrains_Mono']"
            >
              <option value="7d">Últimos 7 días</option>
              <option value="30d">Últimos 30 días</option>
              <option value="6m">Últimos 6 Meses</option>
              <option value="1y">1 Año Completo</option>
            </select>
          </div>
        </div>

        {/* Top Key Metrics Banner Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] text-gray-400 font-['JetBrains_Mono'] uppercase block">Total Seguidores</span>
            <div className="flex items-baseline justify-between">
              <span className="font-['Sora'] font-extrabold text-xl text-[#00dbe9]">16.8k</span>
              <span className="text-[10px] text-emerald-400 font-bold font-['JetBrains_Mono']">+30.2%</span>
            </div>
            <span className="text-[10px] text-gray-400 block">+3,900 este último mes</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] text-gray-400 font-['JetBrains_Mono'] uppercase block">Ingreso Mensual Reciente</span>
            <div className="flex items-baseline justify-between">
              <span className="font-['Sora'] font-extrabold text-xl text-[#d9b9ff]">$12,400</span>
              <span className="text-[10px] text-emerald-400 font-bold font-['JetBrains_Mono']">+28.5%</span>
            </div>
            <span className="text-[10px] text-gray-400 block">Record histórico en Agosto</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] text-gray-400 font-['JetBrains_Mono'] uppercase block">Pico Espectadores Live</span>
            <div className="flex items-baseline justify-between">
              <span className="font-['Sora'] font-extrabold text-xl text-[#ff4a8d]">3,600</span>
              <span className="text-[10px] text-[#00dbe9] font-bold font-['JetBrains_Mono']">Online</span>
            </div>
            <span className="text-[10px] text-gray-400 block">Prom. 1,890 por transmisión</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] text-gray-400 font-['JetBrains_Mono'] uppercase block">Propinas en Transmisiones</span>
            <div className="flex items-baseline justify-between">
              <span className="font-['Sora'] font-extrabold text-xl text-amber-300">$3,100</span>
              <span className="text-[10px] text-amber-400 font-bold font-['JetBrains_Mono']">6 Lives</span>
            </div>
            <span className="text-[10px] text-gray-400 block">~$516 USD prom/show</span>
          </div>
        </div>

        {/* Detailed Recharts Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* CHART 1: FOLLOWER GROWTH (Crecimiento de Seguidores) */}
          {(chartMetric === 'all' || chartMetric === 'followers') && (
            <div className="glass-card p-4.5 rounded-2xl border border-white/10 space-y-3 bg-black/40">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div>
                  <h4 className="font-['Sora'] font-bold text-sm text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00dbe9]"></span>
                    Crecimiento de Seguidores & Suscriptores
                  </h4>
                  <span className="text-[10px] text-gray-400 font-['JetBrains_Mono']">Evolución acumulada total vs. nuevos seguidores</span>
                </div>
                <span className="text-xs text-emerald-400 font-['JetBrains_Mono'] font-bold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                  +16.8k Total
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={PERFORMANCE_DATA} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSeguidores" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00dbe9" stopOpacity={0.6}/>
                        <stop offset="95%" stopColor="#00dbe9" stopOpacity={0.05}/>
                      </linearGradient>
                      <linearGradient id="colorNuevos" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ff4a8d" stopOpacity={0.5}/>
                        <stop offset="95%" stopColor="#ff4a8d" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" />
                    <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181b', borderColor: '#ffffff20', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Area type="monotone" dataKey="seguidoresTotales" name="Seguidores Acumulados" stroke="#00dbe9" strokeWidth={3} fillOpacity={1} fill="url(#colorSeguidores)" />
                    <Area type="monotone" dataKey="nuevosSeguidores" name="Nuevos Seguidores/Mes" stroke="#ff4a8d" strokeWidth={2} fillOpacity={1} fill="url(#colorNuevos)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-[11px] text-gray-300 font-['Hanken_Grotesk'] flex items-center justify-between">
                <span>💡 Tasa promedio de conversión de visitante a seguidor: <strong className="text-[#00dbe9]">24.8%</strong></span>
                <span className="text-emerald-400 font-bold">+3.9k en Ago</span>
              </div>
            </div>
          )}

          {/* CHART 2: MONTHLY REVENUE BREAKDOWN (Ingresos Generados por Mes) */}
          {(chartMetric === 'all' || chartMetric === 'earnings') && (
            <div className="glass-card p-4.5 rounded-2xl border border-white/10 space-y-3 bg-black/40">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div>
                  <h4 className="font-['Sora'] font-bold text-sm text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8c0eff]"></span>
                    Ingresos Generados por Mes (USD)
                  </h4>
                  <span className="text-[10px] text-gray-400 font-['JetBrains_Mono']">Desglose por Privados, Propinas, Suscripciones y PPV</span>
                </div>
                <span className="text-xs text-emerald-400 font-['JetBrains_Mono'] font-bold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                  +$12,400 USD
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={PERFORMANCE_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" />
                    <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <Tooltip 
                      formatter={(val: number) => [`$${val.toLocaleString()} USD`, '']}
                      contentStyle={{ backgroundColor: '#18181b', borderColor: '#ffffff20', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Bar dataKey="privados" name="Chats/Shows Privados ($)" fill="#8c0eff" stackId="a" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="suscripcionesUSD" name="Suscripciones VIP ($)" fill="#00dbe9" stackId="a" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="propinas" name="Propinas en Vivo ($)" fill="#ff4a8d" stackId="a" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="ppvUSD" name="Venta Contenido PPV ($)" fill="#f59e0b" stackId="a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-['Hanken_Grotesk'] text-gray-300 pt-1">
                <div className="p-2 rounded-lg bg-white/5 border border-white/10 flex justify-between">
                  <span>Mayor Fuente:</span>
                  <strong className="text-[#8c0eff]">Shows Privados (38.8%)</strong>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/10 flex justify-between">
                  <span>ARPU Estimado:</span>
                  <strong className="text-[#00dbe9]">$3.22 / Seguidor</strong>
                </div>
              </div>
            </div>
          )}

          {/* CHART 3: REVENUE DISTRIBUTION DONUT CHART */}
          {(chartMetric === 'earnings') && (
            <div className="glass-card p-4.5 rounded-2xl border border-white/10 space-y-3 bg-black/40">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div>
                  <h4 className="font-['Sora'] font-bold text-sm text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                    Distribución Porcentual de Fuentes de Ingreso
                  </h4>
                  <span className="text-[10px] text-gray-400 font-['JetBrains_Mono']">Análisis del mes actual (Agosto 2026)</span>
                </div>
              </div>

              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={REVENUE_PIE_DATA}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {REVENUE_PIE_DATA.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val: number) => [`$${val.toLocaleString()} USD`, 'Monto']}
                      contentStyle={{ backgroundColor: '#18181b', borderColor: '#ffffff20', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* CHART 4: LIVE STREAM PERFORMANCE (Rendimiento de Transmisiones en Vivo) */}
          {(chartMetric === 'all' || chartMetric === 'lives') && (
            <div className={`glass-card p-4.5 rounded-2xl border border-white/10 space-y-3 bg-black/40 ${chartMetric === 'lives' ? 'lg:col-span-2' : ''}`}>
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div>
                  <h4 className="font-['Sora'] font-bold text-sm text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ff4a8d]"></span>
                    Rendimiento de Transmisiones en Vivo (Live Streams)
                  </h4>
                  <span className="text-[10px] text-gray-400 font-['JetBrains_Mono']">Espectadores promedio, pico de audiencia y propinas obtenidas por sesión</span>
                </div>
                <span className="text-xs text-amber-300 font-['JetBrains_Mono'] font-bold bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/30">
                  🔥 Record 3,600 Viewers
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={LIVE_PERFORMANCE_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" />
                    <XAxis dataKey="fecha" stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <YAxis yAxisId="left" stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <YAxis yAxisId="right" orientation="right" stroke="#ff4a8d" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181b', borderColor: '#ffffff20', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Bar yAxisId="right" dataKey="propinasUSD" name="Propinas Recibidas ($)" fill="#ff4a8d" radius={[4, 4, 0, 0]} opacity={0.8} />
                    <Line yAxisId="left" type="monotone" dataKey="picoEspectadores" name="Pico de Espectadores" stroke="#00dbe9" strokeWidth={3} dot={{ r: 4 }} />
                    <Line yAxisId="left" type="monotone" dataKey="espectadoresProm" name="Prom. Espectadores" stroke="#d9b9ff" strokeWidth={2} strokeDasharray="5 5" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              {/* Stream Breakdown Table */}
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left text-xs font-['Hanken_Grotesk'] border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-400 font-['JetBrains_Mono'] text-[10px] uppercase">
                      <th className="py-2 px-2">Sesión / Título</th>
                      <th className="py-2 px-2">Duración</th>
                      <th className="py-2 px-2">Prom. Audiencia</th>
                      <th className="py-2 px-2">Pico Max.</th>
                      <th className="py-2 px-2 text-right">Propinas USD</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {LIVE_PERFORMANCE_DATA.map((live, idx) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="py-2.5 px-2 font-bold text-white flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-xs text-[#ff4a8d]">videocam</span>
                          <span>{live.titulo}</span>
                        </td>
                        <td className="py-2.5 px-2 text-gray-300 font-['JetBrains_Mono']">{live.duracionMin} min</td>
                        <td className="py-2.5 px-2 text-gray-300">{live.espectadoresProm.toLocaleString()}</td>
                        <td className="py-2.5 px-2 text-[#00dbe9] font-bold">{live.picoEspectadores.toLocaleString()}</td>
                        <td className="py-2.5 px-2 text-right text-emerald-400 font-bold font-['JetBrains_Mono']">+${live.propinasUSD} USD</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Service Worker & Real-Time Push Notifications Panel */}
      <div className="glass-panel rounded-2xl p-6 border border-[#ff4a8d]/40 bg-[#ff4a8d]/5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#ff4a8d]/20 border border-[#ff4a8d] flex items-center justify-center text-[#ff4a8d] shrink-0">
              <span className="material-symbols-outlined text-2xl">notifications_active</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-['JetBrains_Mono'] text-[10px] text-[#ff4a8d] font-bold uppercase tracking-widest block">
                  REAL-TIME BACKGROUND NOTIFICATIONS
                </span>
                <span className={`text-[10px] font-['JetBrains_Mono'] font-bold px-2 py-0.5 rounded-full border ${
                  swActive ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                }`}>
                  {swActive ? '🟢 Service Worker Activo (sw.js)' : '⚡ Registrando Service Worker...'}
                </span>
              </div>
              <h3 className="font-['Sora'] font-bold text-xl text-white">
                Notificaciones Push en Segundo Plano
              </h3>
              <p className="text-xs text-gray-300 font-['Hanken_Grotesk']">
                Recibe alertas sonoras y emergentes en tiempo real sobre nuevos mensajes de chat, propinas y solicitudes VIP aun cuando tengas la pestaña inactiva o minimizada.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {pushPermission === 'granted' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold font-['JetBrains_Mono']">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                Permiso Otorgado
              </span>
            ) : (
              <button
                type="button"
                onClick={handleEnablePush}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#ff4a8d] to-[#8c0eff] hover:opacity-90 text-white font-['Sora'] font-bold text-xs shadow-lg shadow-[#ff4a8d]/25 transition-all flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-sm">notifications</span>
                Activar Notificaciones Push
              </button>
            )}
          </div>
        </div>

        {pushToast && (
          <div className="p-3 rounded-xl bg-[#00dbe9]/10 border border-[#00dbe9]/30 text-[#00dbe9] text-xs font-['Hanken_Grotesk'] font-bold flex items-center justify-between animate-fade-in">
            <span>{pushToast}</span>
            {countdown !== null && (
              <span className="font-['JetBrains_Mono'] bg-[#00dbe9] text-black px-2 py-0.5 rounded-md">
                Disparando en {countdown}s...
              </span>
            )}
          </div>
        )}

        {/* Configuration Toggles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-['Sora'] font-bold text-xs text-white block">💬 Chats Privados</span>
              <span className="text-[10px] text-gray-400 block">Alertar sobre nuevos mensajes en privado</span>
            </div>
            <button
              type="button"
              onClick={() => setNotifyMessages(!notifyMessages)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors ${notifyMessages ? 'bg-[#ff4a8d]' : 'bg-white/20'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifyMessages ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-['Sora'] font-bold text-xs text-white block">💰 Propinas & Tokens</span>
              <span className="text-[10px] text-gray-400 block">Alertar cuando un usuario te envíe una propina</span>
            </div>
            <button
              type="button"
              onClick={() => setNotifyTips(!notifyTips)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors ${notifyTips ? 'bg-[#ff4a8d]' : 'bg-white/20'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifyTips ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-['Sora'] font-bold text-xs text-white block">⭐ Solicitudes VIP</span>
              <span className="text-[10px] text-gray-400 block">Alertar sobre compras de contenido exclusivo</span>
            </div>
            <button
              type="button"
              onClick={() => setNotifyVIPs(!notifyVIPs)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors ${notifyVIPs ? 'bg-[#ff4a8d]' : 'bg-white/20'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifyVIPs ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        {/* Action Testing Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={handleInstantTestPush}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-['Sora'] text-xs font-semibold transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm text-[#00dbe9]">bolt</span>
            Probar Notificación Instantánea
          </button>

          <button
            type="button"
            onClick={handleSimulateBackgroundPush}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 font-['Sora'] text-xs font-semibold transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm text-amber-400">timer</span>
            Simular Alerta Pestaña Inactiva (5s)
          </button>
          
          <span className="text-[11px] text-gray-400 font-['Hanken_Grotesk'] italic">
            *Al hacer clic en "Simular Alerta (5s)", cambia de pestaña para comprobar el recibimiento en segundo plano.
          </span>
        </div>
      </div>

      {/* Model Verification Checklist & Sello Blue (Matching Image 8) */}
      <div className="glass-panel rounded-2xl p-6 border border-[#00dbe9]/40 bg-[#00dbe9]/5 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#00dbe9]/20 border border-[#00dbe9] flex items-center justify-center text-[#00dbe9]">
            <span className="material-symbols-outlined text-2xl">verified</span>
          </div>
          <div>
            <span className="font-['JetBrains_Mono'] text-[10px] text-[#00dbe9] font-bold uppercase tracking-widest block">
              ESTATUS DE PRESTIGIO
            </span>
            <h3 className="font-['Sora'] font-bold text-xl text-white">
              Sello de Verificación Blue
            </h3>
            <p className="text-xs text-gray-300">
              Los perfiles verificados obtienen un 45% más de visibilidad en el feed global y acceso a salas privadas VIP.
            </p>
          </div>
        </div>

        {/* Verification Checklist Steps */}
        <div className="space-y-3">
          <div className="glass-card p-4 rounded-xl border border-emerald-500/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-emerald-400">badge</span>
              <div>
                <p className="font-['Sora'] font-bold text-xs text-white">Documento de Identidad</p>
                <p className="text-[10px] text-gray-400">Carga de DNI, Pasaporte o Licencia vigente.</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-['JetBrains_Mono'] font-bold border border-emerald-500/30">
              COMPLETADO
            </span>
          </div>

          <div className="glass-card p-4 rounded-xl border border-amber-500/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-amber-400">assignment</span>
              <div>
                <p className="font-['Sora'] font-bold text-xs text-white">Contrato Digital</p>
                <p className="text-[10px] text-gray-400">Aceptación de términos y condiciones de contenido.</p>
              </div>
            </div>
            <button
              onClick={() => {
                setContractSigned(true);
                alert('Contrato Digital firmado exitosamente con firma electrónica.');
              }}
              className="px-3 py-1.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[10px] font-['JetBrains_Mono'] font-bold border border-amber-500/30 transition-all"
            >
              {contractSigned ? '✓ Firmado' : 'Firmar Ahora'}
            </button>
          </div>

          <div className="glass-card p-4 rounded-xl border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#00dbe9]">face</span>
              <div>
                <p className="font-['Sora'] font-bold text-xs text-white">Reconocimiento Facial Biométrico</p>
                <p className="text-[10px] text-gray-400">Validación biométrica en tiempo real por IA.</p>
              </div>
            </div>
            <button
              onClick={handleSimulateFacialBiometrics}
              className={`px-3 py-1.5 rounded text-[10px] font-['JetBrains_Mono'] font-bold transition-all ${
                biometricsDone
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-[#00dbe9]/20 hover:bg-[#00dbe9]/30 text-[#00dbe9] border border-[#00dbe9]/30'
              }`}
            >
              {biometricsDone ? '✓ Biometría Validada' : 'Iniciar Biometría'}
            </button>
          </div>
        </div>
      </div>

      {/* Multimedia Gallery Uploader & Grid (Matching Image 5) */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-white/10 pb-2">
          <div className="flex gap-4 text-sm font-['Sora'] font-bold">
            <button
              onClick={() => setActiveTab('public')}
              className={`pb-2 transition-all ${activeTab === 'public' ? 'text-[#ff4a8d] border-b-2 border-[#ff4a8d]' : 'text-gray-400'}`}
            >
              Público ({selectedModel.multimedia.filter(m => !m.isExclusive).length})
            </button>
            <button
              onClick={() => setActiveTab('private')}
              className={`pb-2 transition-all flex items-center gap-1 ${activeTab === 'private' ? 'text-[#ff4a8d] border-b-2 border-[#ff4a8d]' : 'text-gray-400'}`}
            >
              <span>Privado Exclusivo ({selectedModel.multimedia.filter(m => m.isExclusive).length})</span>
              <span className="material-symbols-outlined text-sm">lock</span>
            </button>
          </div>

          <button 
            onClick={() => setIsMediaModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] text-xs font-bold flex items-center gap-1.5 active:scale-95 shadow-md shadow-[#ff4a8d]/30"
          >
            <span className="material-symbols-outlined text-sm">add_a_photo</span>
            Subir Fotos / Videos de Galería
          </button>
        </div>

        {/* Gallery Grid */}
        {filteredMultimedia.length === 0 ? (
          <div className="text-center py-12 glass-card rounded-2xl border border-white/5 space-y-3">
            <span className="material-symbols-outlined text-4xl text-gray-500">photo_library</span>
            <p className="text-xs text-gray-400">No hay elementos en este álbum. ¡Sube fotos desde tu galería!</p>
            <button
              onClick={() => setIsMediaModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-['Sora'] text-xs font-bold border border-white/10"
            >
              Abrir Galería del Dispositivo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {filteredMultimedia.map((item) => (
              <div key={item.id} className="relative rounded-2xl overflow-hidden glass-card border border-white/10 aspect-[3/4] group">
                {item.type === 'video' ? (
                  <video src={item.url} className="w-full h-full object-cover protected-content" />
                ) : (
                  <img src={item.url} alt={item.title} className="w-full h-full object-cover protected-content group-hover:scale-105 transition-transform" />
                )}
                
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                
                {item.isExclusive && (
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-amber-300 font-['JetBrains_Mono'] text-[10px] font-bold border border-amber-400/40 flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">lock</span>
                    {item.priceCoins} C
                  </div>
                )}

                <button
                  onClick={() => deleteModelMultimedia(item.id)}
                  className="absolute top-2 left-2 p-1.5 bg-black/70 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-md border border-white/20"
                  title="Eliminar contenido"
                >
                  <span className="material-symbols-outlined text-xs">delete</span>
                </button>

                <div className="absolute bottom-2 left-2 right-2 text-xs font-['Hanken_Grotesk'] text-white">
                  <p className="font-bold truncate">{item.title}</p>
                  <span className="text-[10px] text-gray-400 flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs text-[#ff4a8d]">favorite</span>
                    {item.likes}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Render Media Upload Modal */}
      <MediaUploadModal 
        isOpen={isMediaModalOpen} 
        onClose={() => setIsMediaModalOpen(false)} 
      />

      {/* Historial de Retiros */}
      <div className="space-y-3 pt-4 border-t border-white/10">
        <h4 className="font-['JetBrains_Mono'] text-xs text-gray-400 tracking-wider uppercase">
          HISTORIAL DE RETIROS
        </h4>

        <div className="glass-panel rounded-2xl p-4 border border-white/10 space-y-3 text-xs font-['Hanken_Grotesk']">
          {payoutRequests.map((po) => (
            <div key={po.id} className="flex items-center justify-between pb-3 border-b border-white/5 last:border-none last:pb-0">
              <div>
                <p className="font-bold text-white">${po.amountUSD.toFixed(2)} USD</p>
                <p className="text-[10px] text-gray-400">{po.method} • {po.date}</p>
              </div>
              <span className={`px-2.5 py-1 rounded text-[10px] font-['JetBrains_Mono'] font-bold border uppercase ${
                po.status === 'completed' 
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                  : po.status === 'processing'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
              }`}>
                {po.status === 'completed' ? 'COMPLETADO' : po.status === 'processing' ? 'PROCESANDO' : 'PENDIENTE'}
              </span>
            </div>
          ))}
        </div>

        {/* Commission Notice */}
        <div className="glass-card rounded-xl p-4 border border-white/5 text-xs text-gray-400 space-y-1">
          <p className="font-bold text-gray-200">Comisión de Plataforma Transparente (8%)</p>
          <p>Solo cobramos un 8% por transacción, permitiéndote conservar el 92% de tus ingresos netos. Retiro mínimo: $20.00 USD (proceso en 24-48h).</p>
        </div>
      </div>
    </div>
  );
};
