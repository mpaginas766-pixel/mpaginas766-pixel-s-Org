import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { COIN_PACKAGES } from '../data/mockData';

export const WalletView: React.FC = () => {
  const { currentUser, buyCoins, buyVipMembership } = useApp();
  const [invitedCode, setInvitedCode] = useState('');
  const [codeSuccess, setCodeSuccess] = useState(false);

  const handleApplyCode = () => {
    if (invitedCode.trim()) {
      buyCoins(100, 0); // 100 bonus coins for referral
      setCodeSuccess(true);
      setInvitedCode('');
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-20 pb-28 px-4 md:px-8 max-w-4xl mx-auto space-y-6">
      
      {/* Current Balance Card (Matching Image 4 & 10) */}
      <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#8c0eff]/10 blur-[100px] pointer-events-none"></div>

        <div className="flex justify-between items-start">
          <div>
            <span className="font-['JetBrains_Mono'] text-xs text-gray-400 tracking-wider uppercase">
              BALANCE ACTUAL
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-['Sora'] font-extrabold text-4xl md:text-5xl text-white">
                {currentUser.coins.toLocaleString()}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#ff4a8d]/20 text-[#ffb1c4] font-['JetBrains_Mono'] text-xs font-bold border border-[#ff4a8d]/30">
                MONEDAS
              </span>
            </div>
            <p className="font-['JetBrains_Mono'] text-xs text-gray-400 mt-1">
              ≈ ${(currentUser.coins * 0.01).toFixed(2)} USD
            </p>
          </div>

          <button 
            onClick={() => {
              const code = prompt('Ingresa tu código de invitación:');
              if (code) {
                buyCoins(100, 0);
                alert('¡Código canjeado con éxito! Recibiste +100 Monedas de regalo.');
              }
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1c1b1c] hover:bg-white/10 border border-white/10 text-xs font-['Hanken_Grotesk'] text-gray-200 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[#00dbe9] text-base">card_giftcard</span>
            Código Invitado
          </button>
        </div>

        {codeSuccess && (
          <p className="text-xs text-emerald-400 font-['JetBrains_Mono']">
            ✓ ¡Código de invitado canjeado con éxito! (+100 Monedas bonificadas)
          </p>
        )}
      </div>

      {/* VIP Subscription Section (As specifically requested in prompt: 700 monedas, $19.99/30 días, renovación aut.) */}
      <div className="glass-panel rounded-3xl p-6 border-2 border-[#8c0eff] bg-gradient-to-b from-[#8c0eff]/20 via-[#131314] to-[#131314] space-y-5 shadow-[0_0_40px_rgba(140,14,255,0.25)] relative overflow-hidden">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-[#d9b9ff]">
            <span className="material-symbols-outlined text-2xl">verified</span>
            <span className="font-['Sora'] font-bold text-lg text-white">Suscripción VIP</span>
          </div>
          {currentUser.isVip && (
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-['JetBrains_Mono'] text-xs font-bold border border-emerald-500/40">
              ✓ ACTIVA (30 Días)
            </span>
          )}
        </div>

        <div className="space-y-2">
          <h3 className="font-['Sora'] font-extrabold text-2xl text-white">
            Membresía VIP Exclusiva
          </h3>
          <p className="text-xs text-gray-300 font-['Hanken_Grotesk']">
            30 días de beneficios sin límites + <strong className="text-[#ffb1c4]">700 Monedas de Regalo instantáneas</strong> con renovación automática mensual.
          </p>
        </div>

        {/* Benefits List */}
        <div className="space-y-2 text-xs font-['Hanken_Grotesk'] text-gray-200">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00dbe9] text-sm">check_circle</span>
            <span><strong className="text-[#ffb1c4]">700 Monedas de Regalo</strong> abonadas al instante</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00dbe9] text-sm">check_circle</span>
            <span>Acceso exclusivo a contenido premium y salas privadas VIP</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00dbe9] text-sm">check_circle</span>
            <span>Navegación 100% libre de anuncios</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00dbe9] text-sm">check_circle</span>
            <span>Insignia distintiva especial de perfil VIP en chats y transmisiones</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00dbe9] text-sm">check_circle</span>
            <span>15% de descuento directo en propinas y regalos en vivo</span>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10">
          <div>
            <span className="font-['Sora'] font-black text-3xl text-white">$19.99</span>
            <span className="font-['JetBrains_Mono'] text-xs text-gray-400 ml-2">POR 30 DÍAS</span>
            <p className="text-[10px] text-gray-500 font-['JetBrains_Mono']">Renovación automática mensual. Cancela cuando quieras.</p>
          </div>

          <button
            onClick={() => {
              buyVipMembership();
              alert('¡Felicidades! Has activado la Membresía VIP por 30 días. Se han añadido 700 Monedas a tu saldo.');
            }}
            className="w-full sm:w-auto bg-[#8c0eff] hover:bg-[#8c0eff]/90 text-white font-['Sora'] font-bold px-8 py-4 rounded-2xl active:scale-[0.98] transition-all shadow-lg shadow-[#8c0eff]/40 text-sm whitespace-nowrap"
          >
            {currentUser.isVip ? 'Renovar VIP (+700 C)' : 'Ser VIP Ahora ($19.99)'}
          </button>
        </div>
      </div>

      {/* Recargar Monedas Section (Matching Image 4 & 10) */}
      <div className="space-y-3">
        <h3 className="font-['Sora'] font-bold text-lg text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-[#ff4a8d]">bolt</span>
          Recargar Monedas
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COIN_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className={`glass-panel rounded-2xl p-5 border flex flex-col justify-between space-y-4 transition-all hover:border-[#ff4a8d] relative ${
                pkg.popular 
                  ? 'border-[#ff4a8d] bg-gradient-to-b from-[#ff4a8d]/15 to-[#1c1b1c]' 
                  : 'border-white/10 bg-[#1c1b1c]'
              }`}
            >
              {pkg.popular && (
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#ff4a8d] text-white font-['JetBrains_Mono'] text-[9px] font-bold tracking-wider">
                  MÁS POPULAR
                </span>
              )}

              <div className="space-y-1">
                <span className="font-['Sora'] font-extrabold text-2xl text-white">
                  {pkg.coins.toLocaleString()} C
                </span>
                {pkg.bonusCoins && (
                  <span className="block text-xs font-['JetBrains_Mono'] text-[#00dbe9] font-bold">
                    +{pkg.bonusCoins} C de Bono Gratuito
                  </span>
                )}
                <span className="text-xs text-gray-400 block">{pkg.label}</span>
              </div>

              <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                <span className="font-['Sora'] font-bold text-lg text-white">
                  ${pkg.priceUSD.toFixed(2)}
                </span>
                <button
                  onClick={() => {
                    buyCoins(pkg.coins, pkg.bonusCoins || 0);
                    alert(`¡Recarga exitosa! Se han acreditado +${pkg.coins + (pkg.bonusCoins || 0)} Monedas a tu cuenta.`);
                  }}
                  className="bg-white text-black hover:bg-gray-200 font-['Sora'] font-bold px-4 py-2 rounded-xl text-xs transition-all active:scale-95"
                >
                  Comprar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Métodos de Pago */}
      <div className="space-y-3 pt-2">
        <h4 className="font-['JetBrains_Mono'] text-xs text-gray-400 tracking-wider uppercase">
          MÉTODOS DE PAGO SEGUROS
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-['Hanken_Grotesk']">
          <div className="glass-card p-4 rounded-xl border border-white/10 flex items-center justify-between hover:border-[#ff4a8d] cursor-pointer">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#ff4a8d]">credit_card</span>
              <span>Tarjetas Débito / Crédito</span>
            </div>
            <span className="material-symbols-outlined text-gray-500">chevron_right</span>
          </div>

          <div className="glass-card p-4 rounded-xl border border-white/10 flex items-center justify-between hover:border-[#ff4a8d] cursor-pointer">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#8c0eff]">currency_bitcoin</span>
              <span>Criptomonedas (BTC / USDT)</span>
            </div>
            <span className="material-symbols-outlined text-gray-500">chevron_right</span>
          </div>

          <div className="glass-card p-4 rounded-xl border border-white/10 flex items-center justify-between hover:border-[#ff4a8d] cursor-pointer">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#00dbe9]">account_balance</span>
              <span>Transferencia Local</span>
            </div>
            <span className="material-symbols-outlined text-gray-500">chevron_right</span>
          </div>
        </div>
      </div>

      {/* Historial Reciente */}
      <div className="space-y-3 pt-2">
        <div className="flex justify-between items-center">
          <h4 className="font-['JetBrains_Mono'] text-xs text-gray-400 tracking-wider uppercase">
            HISTORIAL RECIENTE DE MONEDAS
          </h4>
          <span className="text-xs text-[#ff4a8d] cursor-pointer hover:underline">Ver todo</span>
        </div>

        <div className="glass-panel rounded-2xl p-4 border border-white/10 space-y-3 text-xs font-['Hanken_Grotesk']">
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <div>
              <p className="font-semibold text-white">Suscripción Membresía VIP 30 Días</p>
              <p className="text-[10px] text-gray-500">Visa **** 4429 • Hoy 14:20</p>
            </div>
            <span className="font-['JetBrains_Mono'] font-bold text-emerald-400">+700 C (VIP)</span>
          </div>

          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <div>
              <p className="font-semibold text-white">Recarga Pack 2,000C</p>
              <p className="text-[10px] text-gray-500">Visa **** 4429 • Hoy 12:10</p>
            </div>
            <span className="font-['JetBrains_Mono'] font-bold text-emerald-400">+2,000 C</span>
          </div>

          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <div>
              <p className="font-semibold text-white">Propina Private Show Luna Silver</p>
              <p className="text-[10px] text-gray-500">ID: #49204 • Ayer 23:45</p>
            </div>
            <span className="font-['JetBrains_Mono'] font-bold text-[#ff4a8d]">-150 C</span>
          </div>

          <div className="flex justify-between items-center">
            <div>
              <p className="font-semibold text-white">Bono por Registro Inicial</p>
              <p className="text-[10px] text-gray-500">Recompensa de bienvenida</p>
            </div>
            <span className="font-['JetBrains_Mono'] font-bold text-[#00dbe9]">+100 C</span>
          </div>
        </div>
      </div>
    </div>
  );
};
