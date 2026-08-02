import React, { useState } from 'react';

interface StepData {
  id: number;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  iconBg: string;
  keyFeatures: { icon: string; title: string; desc: string }[];
  proTip: string;
}

const TUTORIAL_STEPS: StepData[] = [
  {
    id: 1,
    badge: 'PASO 1 DE 5 • ANALÍTICAS Y GANANCIAS',
    title: '¡Bienvenida a tu Panel de Creadora!',
    subtitle: 'Control total de tu negocio, ingresos en tiempo real y solicitudes de retiro.',
    description: 'En tu panel administrativo podrás monitorear tus métricas de suscriptores, ganancias diarias por propinas, compras de contenido PPV y llamadas privadas.',
    icon: 'monitoring',
    iconBg: 'from-[#8c0eff] to-[#5108a3]',
    keyFeatures: [
      {
        icon: 'payments',
        title: 'Ingresos & Retiros Directos',
        desc: 'Monitorea tus ganancias en Monedas/USD y solicita transferencias bancarias o cripto con 1 clic.'
      },
      {
        icon: 'analytics',
        title: 'Gráficos e Historial de Shows',
        desc: 'Analiza tus picos de espectadores, retención de fans y los días con mayores propinas.'
      }
    ],
    proTip: 'Las modelos con transmisiones frecuentes de +45 minutos incrementan sus ingresos en un 180% en su primer mes.'
  },
  {
    id: 2,
    badge: 'PASO 2 DE 5 • SEGURIDAD Y VERIFICACIÓN',
    title: 'Verificación KYC y Sello de Perfil',
    subtitle: 'Protege tu identidad, firma tu contrato digital y activa tu distintivo oficial.',
    description: 'Completa la verificación biométrica y sube tu identificación oficial para obtener el sello de Creadora Verificada, generando máxima confianza entre tus suscriptores.',
    icon: 'verified_user',
    iconBg: 'from-[#00dbe9] to-[#00818a]',
    keyFeatures: [
      {
        icon: 'badge',
        title: 'Sello de Creadora Oficial',
        desc: 'Tu perfil mostrará una insignia de verificación dorada para destacar en el feed global.'
      },
      {
        icon: 'draw',
        title: 'Contrato de Licencia Seguro',
        desc: 'Firma electrónica directa para proteger los derechos de tu contenido y recibir pagos legales.'
      }
    ],
    proTip: 'Un perfil con verificación KYC activa recibe el triple de solicitudes de shows privados.'
  },
  {
    id: 3,
    badge: 'PASO 3 DE 5 • EN VIVO Y CHAT PRIVADO',
    title: 'Broadcast Studio & Tarifas por Minuto',
    subtitle: 'Transmite en alta definición, configura tus precios y activa la moderación inteligente.',
    description: 'Ingresa al estudio de transmisión con marca de agua anti-grabación dinámica. Configura tu tarifa por minuto en monedas para chats 1 a 1 y transmisiones generales.',
    icon: 'videocam',
    iconBg: 'from-[#ff4a8d] to-[#b31b53]',
    keyFeatures: [
      {
        icon: 'shield_lock',
        title: 'Protección Anti-Screen Record',
        desc: 'Sello dinámico con ID de usuario sobre el video para evitar que los fans graben la pantalla.'
      },
      {
        icon: 'psychology',
        title: 'Filtro de Contenido AI',
        desc: 'Moderación automática en vivo que detecta palabras inapropiadas o faltas de respeto en el chat.'
      }
    ],
    proTip: 'Configura propinas mínimas e interactúa con el chat fijado para incentivar regalos masivos.'
  },
  {
    id: 4,
    badge: 'PASO 4 DE 5 • PRIVACIDAD GLOBAL Y EXCLUSIVIDAD',
    title: 'Modo Privado Global & Filtro VIP',
    subtitle: 'Oculta tu presencia y restringe el acceso a tu contenido solo a fans VIP de alto nivel.',
    description: '¿Deseas atención exclusiva? Activa el Modo Privado Global para cambiar automáticamente tu estado a "Oculto" y exigir suscripción VIP Plata, Oro o Diamante para ver tus transmisiones o enviarte mensajes.',
    icon: 'lock',
    iconBg: 'from-[#ff4a8d] via-[#8c0eff] to-[#00dbe9]',
    keyFeatures: [
      {
        icon: 'visibility_off',
        title: 'Estado de Conexión Oculto',
        desc: 'Los usuarios no suscriptores no sabrán cuándo estás en vivo o disponible.'
      },
      {
        icon: 'diamond',
        title: 'Nivel VIP Personalizado',
        desc: 'Elige si requieres VIP Plata, Oro o Diamante según la exclusividad que desees ofrecer.'
      }
    ],
    proTip: 'Activa el Modo Privado cuando desees ofrecer shows VIP ultra-exclusivos con cobros más elevados.'
  },
  {
    id: 5,
    badge: 'PASO 5 DE 5 • AUTOMATIZACIÓN Y VENTAS',
    title: 'Autorespuesta Inteligente y Fans Push',
    subtitle: 'Genera ingresos automáticos incluso cuando estés ausente o fuera de línea.',
    description: 'Configura un mensaje de autorespuesta automática con fotos/videos PPV bloqueados adjuntos. Cuando los fans te escriban mientras estés Ausente o en Show, la IA enviará tu contenido con costo en monedas.',
    icon: 'auto_awesome',
    iconBg: 'from-amber-500 to-rose-600',
    keyFeatures: [
      {
        icon: 'mark_chat_read',
        title: 'Ventas en Piloto Automático',
        desc: 'Adjunta un archivo PPV bloqueado a tu autorespuesta para vender contenido 24/7.'
      },
      {
        icon: 'notifications_active',
        title: 'Notificaciones Push Instantáneas',
        desc: 'Recibe alertas inmediatas en tu navegador cuando un fan te regale una propina alta o pague un privado.'
      }
    ],
    proTip: 'Las autorespuestas con archivos PPV exclusivos adjuntos convierten hasta un 40% de los chats entrantes en ventas.'
  }
];

interface ModelOnboardingTutorialProps {
  isOpen: boolean;
  onClose: () => void;
  onGoToSettings?: () => void;
}

export const ModelOnboardingTutorial: React.FC<ModelOnboardingTutorialProps> = ({
  isOpen,
  onClose,
  onGoToSettings
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  if (!isOpen) return null;

  const step = TUTORIAL_STEPS[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === TUTORIAL_STEPS.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      handleComplete();
    } else {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirstStep) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    if (dontShowAgain) {
      localStorage.setItem('canddysex_model_onboarding_skip', 'true');
    } else {
      localStorage.setItem('canddysex_model_onboarding_completed', 'true');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-2xl bg-[#130a17] border border-[#ff4a8d]/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Background Decorative Glows */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#ff4a8d]/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#8c0eff]/15 rounded-full blur-3xl pointer-events-none"></div>

        {/* Modal Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between relative z-10 bg-black/40">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${step.iconBg} flex items-center justify-center text-white shadow-lg shadow-[#ff4a8d]/20 shrink-0`}>
              <span className="material-symbols-outlined text-2xl">{step.icon}</span>
            </div>
            <div>
              <span className="text-[10px] font-['JetBrains_Mono'] font-bold text-[#ffb1c4] bg-[#ff4a8d]/20 px-2.5 py-0.5 rounded uppercase border border-[#ff4a8d]/30">
                {step.badge}
              </span>
              <h2 className="font-['Sora'] font-extrabold text-lg text-white mt-1">
                {step.title}
              </h2>
            </div>
          </div>

          <button
            onClick={handleComplete}
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white flex items-center justify-center transition-all border border-white/10"
            title="Cerrar Tutorial"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="w-full bg-white/5 h-1.5 relative">
          <div
            className="bg-gradient-to-r from-[#ff4a8d] via-[#8c0eff] to-[#00dbe9] h-full transition-all duration-300"
            style={{ width: `${((currentStepIndex + 1) / TUTORIAL_STEPS.length) * 100}%` }}
          />
        </div>

        {/* Scrollable Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 relative z-10 custom-scrollbar flex-1">
          
          {/* Step Main Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-white/5 to-white/0 border border-white/10 space-y-2">
            <h3 className="font-['Sora'] font-bold text-sm text-amber-300 flex items-center gap-2">
              <span className="material-symbols-outlined text-base">stars</span>
              {step.subtitle}
            </h3>
            <p className="text-xs text-gray-300 font-['Hanken_Grotesk'] leading-relaxed">
              {step.description}
            </p>
          </div>

          {/* Key Features List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {step.keyFeatures.map((feat, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2 hover:border-[#ff4a8d]/40 transition-colors"
              >
                <div className="flex items-center gap-2 text-[#ff4a8d]">
                  <span className="material-symbols-outlined text-xl">{feat.icon}</span>
                  <h4 className="font-['Sora'] font-bold text-xs text-white">{feat.title}</h4>
                </div>
                <p className="text-[11px] text-gray-400 font-['Hanken_Grotesk'] leading-normal">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Pro Tip Box */}
          <div className="p-4 rounded-2xl bg-[#8c0eff]/15 border border-[#8c0eff]/40 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#8c0eff]/30 border border-[#8c0eff] flex items-center justify-center text-[#ffb1c4] shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-base">lightbulb</span>
            </div>
            <div>
              <span className="font-['Sora'] font-bold text-xs text-[#ffb1c4] block">
                💡 CONSEJO PRO DE CREADORA
              </span>
              <p className="text-xs text-gray-200 font-['Hanken_Grotesk'] mt-0.5">
                {step.proTip}
              </p>
            </div>
          </div>

          {/* Step Selector Dots */}
          <div className="flex items-center justify-center gap-2 pt-2">
            {TUTORIAL_STEPS.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setCurrentStepIndex(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === currentStepIndex
                    ? 'w-8 bg-[#ff4a8d]'
                    : 'w-2.5 bg-white/20 hover:bg-white/40'
                }`}
                title={`Ir al Paso ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="p-6 border-t border-white/10 bg-black/60 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10 shrink-0">
          
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="w-4 h-4 rounded border-gray-600 text-[#ff4a8d] focus:ring-[#ff4a8d] bg-black/50"
            />
            <span className="text-xs text-gray-400 font-['Hanken_Grotesk']">
              No mostrar automáticamente de nuevo
            </span>
          </label>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            {!isFirstStep && (
              <button
                type="button"
                onClick={handlePrev}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-['Sora'] font-bold text-xs border border-white/10 transition-all"
              >
                Anterior
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#ff4a8d] to-[#8c0eff] hover:opacity-90 text-white font-['Sora'] font-bold text-xs shadow-lg shadow-[#ff4a8d]/30 flex items-center gap-2 transition-all active:scale-95"
            >
              <span>{isLastStep ? '🎉 Entendido, ¡Comenzar!' : 'Siguiente Paso'}</span>
              <span className="material-symbols-outlined text-base">
                {isLastStep ? 'check_circle' : 'arrow_forward'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
