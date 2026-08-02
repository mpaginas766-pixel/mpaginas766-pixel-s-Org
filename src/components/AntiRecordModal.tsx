import React from 'react';
import { useApp } from '../context/AppContext';

export const AntiRecordModal: React.FC = () => {
  const { activeRecordingWarningModal, dismissRecordingWarningModal, selectedModel } = useApp();

  if (!activeRecordingWarningModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-3xl animate-fade-in">
      {/* Flashing border glow */}
      <div className="relative w-full max-w-lg glass-panel rounded-2xl p-6 md:p-8 border-2 border-red-500/80 shadow-[0_0_50px_rgba(239,68,68,0.5)] text-center space-y-6">
        
        {/* Security Shield Animated Icon */}
        <div className="mx-auto w-20 h-20 rounded-full bg-red-500/20 border border-red-500/50 flex items-center justify-center text-red-500 animate-bounce">
          <span className="material-symbols-outlined text-5xl">shield_locked</span>
        </div>

        <div className="space-y-2">
          <div className="inline-block px-3 py-1 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 font-['JetBrains_Mono'] text-xs font-bold tracking-widest uppercase">
            ALERTA DE SEGURIDAD INTERCEPTADA
          </div>
          <h2 className="font-['Sora'] text-2xl font-bold text-white">
            Captura o Grabación de Pantalla Detectada
          </h2>
          <p className="text-gray-300 font-['Hanken_Grotesk'] text-sm leading-relaxed">
            Por estrictas políticas de privacidad y protección de los derechos de imagen de <strong className="text-[#ffb1c4]">{selectedModel?.name || 'las modelos'}</strong>, está prohibido grabar, transmitir o tomar capturas de pantalla del contenido.
          </p>
        </div>

        {/* Warning details card */}
        <div className="glass-card rounded-xl p-4 border border-red-500/30 text-left space-y-2 text-xs font-['JetBrains_Mono'] text-red-300/90 bg-red-950/20">
          <div className="flex justify-between">
            <span>• Dirección IP y Sesión:</span>
            <span className="text-white">REGISTRADA Y CIFRADA</span>
          </div>
          <div className="flex justify-between">
            <span>• Estado de Cuenta:</span>
            <span className="text-amber-400 font-bold">AVISO GENERADO (1/3)</span>
          </div>
          <div className="flex justify-between">
            <span>• Acción tomada:</span>
            <span className="text-red-400">Notificación al Panel Admin</span>
          </div>
        </div>

        <div className="pt-2">
          <button
            onClick={dismissRecordingWarningModal}
            className="w-full bg-gradient-to-r from-red-600 to-[#ff4a8d] hover:from-red-500 hover:to-[#ff4a8d] text-white font-['Sora'] font-semibold py-3.5 rounded-xl active:scale-[0.98] transition-all shadow-lg shadow-red-600/30"
          >
            Entendido, Acepto la Política de Privacidad
          </button>
        </div>

        <p className="text-[11px] text-gray-500">
          La reiteración de esta infracción provocará la suspensión permanente de la cuenta sin derecho a reembolso de monedas.
        </p>
      </div>
    </div>
  );
};
