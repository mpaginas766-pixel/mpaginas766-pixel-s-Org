import React from 'react';

export interface HighTipConfirmModalProps {
  isOpen: boolean;
  coins: number;
  giftName?: string;
  recipientName?: string;
  userBalance: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export const HighTipConfirmModal: React.FC<HighTipConfirmModalProps> = ({
  isOpen,
  coins,
  giftName = 'Propina Especial',
  recipientName = 'la Creadora',
  userBalance,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  const remainingBalance = userBalance - coins;
  const isBalanceEnough = userBalance >= coins;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-[#131018]/95 border-2 border-[#ff4a8d] rounded-3xl p-6 text-[#e5e2e3] shadow-[0_0_40px_rgba(255,74,141,0.35)] transform transition-all duration-300 scale-100 animate-bounce-short space-y-5">
        
        {/* Animated Glow Halo Background */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-32 h-32 bg-gradient-to-tr from-[#ff4a8d]/30 to-[#8c0eff]/30 rounded-full blur-2xl pointer-events-none"></div>

        {/* Modal Header */}
        <div className="flex items-start justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#ff4a8d]/20 to-[#8c0eff]/20 border border-[#ff4a8d]/50 flex items-center justify-center text-[#ff4a8d] shadow-lg shrink-0">
              <span className="material-symbols-outlined text-2xl animate-pulse">security</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-['JetBrains_Mono'] font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20 w-fit mb-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                SEGURIDAD DE TRANSACCIÓN
              </div>
              <h3 className="font-['Sora'] font-extrabold text-lg text-white">
                Confirmar Propina Alta
              </h3>
            </div>
          </div>

          <button
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white flex items-center justify-center transition-colors border border-white/10 shrink-0"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        {/* Message Notice */}
        <p className="text-xs text-gray-300 font-['Hanken_Grotesk'] leading-relaxed relative z-10">
          Estás a punto de enviar un regalo o propina de alto valor. Por favor confirma los detalles a continuación para evitar transacciones accidentales.
        </p>

        {/* Transaction Summary Card */}
        <div className="bg-black/50 border border-white/10 rounded-2xl p-4 space-y-3 relative z-10 font-['Hanken_Grotesk']">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="text-xs text-gray-400">Regalo / Concepto:</span>
            <span className="font-['Sora'] font-bold text-xs text-white flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-[#ff4a8d]">card_giftcard</span>
              {giftName}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="text-xs text-gray-400">Destinataria:</span>
            <span className="font-['Sora'] font-bold text-xs text-[#00dbe9]">
              {recipientName}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="text-xs text-gray-400">Monto a Enviar:</span>
            <span className="font-['JetBrains_Mono'] font-extrabold text-base text-[#ff4a8d] flex items-center gap-1">
              <span className="material-symbols-outlined text-base">monetization_on</span>
              {coins} Monedas
            </span>
          </div>

          {/* User Balance Breakdown */}
          <div className="pt-1 space-y-1.5 text-[11px] font-['JetBrains_Mono']">
            <div className="flex justify-between text-gray-400">
              <span>Tu Saldo Actual:</span>
              <span className="text-white font-bold">{userBalance} C</span>
            </div>
            <div className="flex justify-between">
              <span>Saldo Estimado Tras Envío:</span>
              <span className={`font-bold ${isBalanceEnough ? 'text-emerald-400' : 'text-red-400'}`}>
                {isBalanceEnough ? `${remainingBalance} C` : 'Saldo Insuficiente'}
              </span>
            </div>
          </div>
        </div>

        {/* Insufficient Balance Alert */}
        {!isBalanceEnough && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-['Hanken_Grotesk'] flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-red-400 shrink-0">error</span>
            <span>No posees suficientes monedas. Por favor recarga en tu billetera.</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2 relative z-10">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-['Sora'] font-semibold text-xs border border-white/10 transition-all active:scale-95"
          >
            Cancelar
          </button>

          <button
            type="button"
            disabled={!isBalanceEnough}
            onClick={() => {
              if (isBalanceEnough) {
                onConfirm();
              }
            }}
            className={`flex-1 py-3 rounded-xl font-['Sora'] font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all active:scale-95 ${
              isBalanceEnough
                ? 'bg-gradient-to-r from-[#ff4a8d] to-[#8c0eff] hover:opacity-90 text-white shadow-[#ff4a8d]/30'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
            }`}
          >
            <span className="material-symbols-outlined text-base">check_circle</span>
            <span>Confirmar Envío</span>
          </button>
        </div>
      </div>
    </div>
  );
};
