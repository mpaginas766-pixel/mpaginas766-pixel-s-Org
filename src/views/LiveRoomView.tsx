import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { HighTipConfirmModal } from '../components/HighTipConfirmModal';
import { moderateChatMessage } from '../utils/contentFilter';
import { checkVipAccess } from '../utils/vipAccess';

export const LiveRoomView: React.FC = () => {
  const { 
    selectedModel, 
    liveViewers, 
    botConfig, 
    toggleViewBot, 
    boostViewers, 
    chatMessages, 
    addChatMessage, 
    sendTip, 
    triggerScreenRecordAlert, 
    setCurrentTab,
    hasPermission,
    currentUser,
    setViewingModelProfile
  } = useApp();

  const [inputMessage, setInputMessage] = useState('');
  const [moderationWarning, setModerationWarning] = useState<string | null>(null);
  const [selectedGift, setSelectedGift] = useState<{ name: string; coins: number; icon: string } | null>(null);
  const [pendingTip, setPendingTip] = useState<{ coins: number; name: string } | null>(null);

  const gifts = [
    { name: 'Corazón', coins: 10, icon: 'favorite' },
    { name: 'Rosa Neón', coins: 50, icon: 'local_florist' },
    { name: 'Trago VIP', coins: 100, icon: 'local_bar' },
    { name: 'Cóctel VIP', coins: 200, icon: 'wine_bar' },
    { name: 'Corona VIP', coins: 500, icon: 'military_tech' }
  ];

  const vipCheck = checkVipAccess(currentUser, selectedModel);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    if (!vipCheck.hasAccess) {
      setModerationWarning(`🔒 Modo Privado Activo: Se requiere suscripción ${vipCheck.requiredLevelName} para enviar mensajes.`);
      return;
    }

    const modResult = moderateChatMessage(inputMessage);
    if (modResult.isBlocked) {
      setModerationWarning(modResult.userWarning || 'Mensaje bloqueado por el filtro inteligente de contenido.');
      return;
    }

    setModerationWarning(null);

    addChatMessage({
      senderName: currentUser?.username || 'Alex_VIP',
      isVip: true,
      text: modResult.messageText
    });
    setInputMessage('');
  };

  const handleSendGift = (gift: { name: string; coins: number; icon: string }) => {
    if (gift.coins >= 100) {
      setPendingTip({ coins: gift.coins, name: gift.name });
    } else {
      executeSendGift(gift.coins, gift.name);
    }
  };

  const executeSendGift = (coins: number, giftName: string) => {
    const success = sendTip(coins, giftName);
    if (!success) {
      alert('Saldo insuficiente de monedas. Recarga en la Billetera.');
      setCurrentTab('wallet');
    } else {
      setSelectedGift(null);
      setPendingTip(null);
    }
  };

  if (!selectedModel) {
    return (
      <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-24 pb-28 px-4 max-w-xl mx-auto text-center space-y-6">
        <div className="glass-card rounded-3xl p-8 border border-white/10 space-y-4">
          <span className="material-symbols-outlined text-5xl text-[#ff4a8d]">videocam_off</span>
          <h2 className="font-['Sora'] font-bold text-xl text-white">No hay modelo seleccionada</h2>
          <p className="text-xs text-gray-300 font-['Hanken_Grotesk']">
            Selecciona una modelo en la pestaña Explorar o regístrate como modelo para transmitir en vivo.
          </p>
          <div className="flex gap-3 justify-center pt-2">
            <button
              onClick={() => setCurrentTab('explore')}
              className="px-5 py-2.5 rounded-xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold text-xs"
            >
              Explorar Modelos
            </button>
            <button
              onClick={() => setCurrentTab('register')}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-['Sora'] font-bold text-xs border border-white/10"
            >
              Registrarme como Modelo
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-18 pb-28 px-2 md:px-6 max-w-5xl mx-auto space-y-4">
      
      {/* Stream Video Container */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-gray-900 via-black to-black border border-white/10 shadow-2xl aspect-video md:aspect-[16/9] flex items-center justify-center">
        {/* Background Simulated Video Image */}
        <img
          src={selectedModel.coverImage || selectedModel.avatar}
          alt={selectedModel.name}
          className="absolute inset-0 w-full h-full object-cover opacity-80 protected-content"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/60"></div>

        {/* Private Mode Locked Video Screen Overlay */}
        {selectedModel.isPrivateMode && !vipCheck.hasAccess && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 text-center bg-black/85 backdrop-blur-md space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-[#ff4a8d]/20 border border-[#ff4a8d]/60 flex items-center justify-center text-[#ff4a8d] shadow-2xl shadow-[#ff4a8d]/30 animate-pulse">
              <span className="material-symbols-outlined text-3xl">lock</span>
            </div>
            <div className="space-y-2 max-w-md">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4a8d]/20 text-[#ffb1c4] border border-[#ff4a8d]/40 font-['JetBrains_Mono'] text-xs font-bold uppercase">
                🔒 Transmisión en Modo Privado Global
              </div>
              <h3 className="font-['Sora'] font-extrabold text-xl text-white">
                Acceso Restringido a la Transmisión
              </h3>
              <p className="text-xs text-gray-300 font-['Hanken_Grotesk'] leading-relaxed">
                {selectedModel.name} ha activado el Modo Privado Global con estado <strong className="text-amber-300">Oculto</strong>. Para ver este show en vivo se requiere el nivel de suscripción <strong className="text-[#ff4a8d]">{vipCheck.requiredLevelName}</strong>.
              </p>
            </div>
            <button
              onClick={() => setCurrentTab('wallet')}
              className="px-6 py-3 rounded-2xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold text-xs shadow-xl shadow-[#ff4a8d]/40 flex items-center gap-2 transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-base">workspace_premium</span>
              Obtener {vipCheck.requiredLevelName}
            </button>
          </div>
        )}

        {/* Anti-Screen Recording Dynamic Moving Watermark Overlay */}
        <div className="absolute top-1/2 left-1/3 text-[10px] font-['JetBrains_Mono'] text-white/20 select-none pointer-events-none rotate-[-12deg] tracking-widest bg-black/30 px-3 py-1 rounded">
          PROTEGIDO POR CANDDYSEX • ID: #98412 • NO GRABAR
        </div>

        {/* Top Stream Overlay Bar (Matching Image 2) */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20">
          <div 
            onClick={() => setViewingModelProfile(selectedModel)}
            className="flex items-center gap-2.5 bg-black/70 hover:bg-black/90 backdrop-blur-md p-1.5 pr-4 rounded-full border border-white/10 cursor-pointer transition-all"
            title="Ver Perfil Completo de la Modelo"
          >
            <img
              src={selectedModel.avatar}
              alt={selectedModel.name}
              className="w-10 h-10 rounded-full object-cover border-2 border-[#ff4a8d]"
            />
            <div>
              <div className="flex items-center gap-1 font-['Sora'] font-bold text-white text-sm">
                <span>{selectedModel.name}</span>
                <span className="material-symbols-outlined text-xs text-[#00dbe9]">verified</span>
              </div>
              <div className="flex items-center gap-2 font-['JetBrains_Mono'] text-[10px] text-gray-300">
                <span className="bg-[#ff4a8d] text-white px-1.5 py-0.2 rounded font-bold">LIVE</span>
                <span className="text-[#00dbe9]">Ver Perfil</span>
              </div>
            </div>
          </div>

          <button 
            onClick={() => setCurrentTab('wallet')}
            className="bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold px-4 py-2 rounded-full text-xs shadow-lg shadow-[#ff4a8d]/40 transition-all active:scale-95"
          >
            SUSCRIBIRSE
          </button>
        </div>

        {/* Center Request Private Chat Card (Matching Image 2) */}
        <div className="absolute inset-x-4 top-18 z-20 max-w-lg mx-auto">
          <div className="glass-panel rounded-2xl p-4 border border-[#00dbe9]/40 bg-black/70 backdrop-blur-xl shadow-2xl space-y-3">
            <div className="flex justify-between items-center text-xs font-['JetBrains_Mono']">
              <span className="text-[#00dbe9] font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">lock</span>
                CHAT PRIVADO
              </span>
              <span className="text-white font-bold">{selectedModel.ratePerMin} C / min</span>
            </div>
            <p className="text-xs text-gray-200">
              Desbloquea una sesión privada 1-a-1 con {selectedModel.name} ahora mismo.
            </p>
            <button
              onClick={() => setCurrentTab('private_chat')}
              className="w-full bg-[#00dbe9] hover:bg-[#00dbe9]/90 text-black font-['Sora'] font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-[#00dbe9]/30 transition-all active:scale-95"
            >
              <span>Solicitar Privado</span>
              <span className="material-symbols-outlined text-sm">bolt</span>
            </button>
          </div>
        </div>

        {/* Bottom Stream Action Controls */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            <button className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-white/20">
              <span className="material-symbols-outlined text-lg">mic</span>
            </button>
            <button className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-white/20">
              <span className="material-symbols-outlined text-lg">videocam</span>
            </button>
          </div>

          <div className="flex gap-2">
            {/* Anti-Screen Recording Test Button */}
            <button
              onClick={() => triggerScreenRecordAlert('Demostración manual de prueba de anti-grabación')}
              className="px-3 py-2 rounded-full bg-red-600/80 hover:bg-red-600 text-white font-['JetBrains_Mono'] text-xs font-bold border border-red-500/50 flex items-center gap-1.5 shadow-lg active:scale-95 transition-all"
              title="Simular detección de captura de pantalla"
            >
              <span className="material-symbols-outlined text-sm">shield</span>
              <span className="hidden sm:inline">Probar Anti-Grabación</span>
            </button>

            <button className="px-4 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white font-['Hanken_Grotesk'] text-xs font-semibold flex items-center gap-1.5 hover:bg-white/20">
              <span className="material-symbols-outlined text-sm">share</span>
              Compartir
            </button>
          </div>
        </div>
      </div>

      {/* Bot Controls Panel (For view bot & comments control) */}
      {(hasPermission('manage_bots') || currentUser.role === 'owner' || currentUser.role === 'admin' || currentUser.role === 'supervisor') && (
        <div className="glass-card rounded-2xl p-3 border border-[#00dbe9]/30 bg-[#00dbe9]/5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00dbe9]">smart_toy</span>
            <div>
              <span className="font-['Sora'] font-bold text-white block">Bot de Vistas y Comentarios</span>
              <span className="text-[10px] text-gray-400">Multiplicador: {botConfig.multiplier}x (+{botConfig.baseBoost} vistas)</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleViewBot}
              className={`px-3 py-1.5 rounded-lg font-['JetBrains_Mono'] text-[11px] font-bold border transition-all ${
                botConfig.enabled 
                  ? 'bg-[#00dbe9]/20 text-[#00dbe9] border-[#00dbe9]/40' 
                  : 'bg-gray-800 text-gray-400 border-gray-700'
              }`}
            >
              {botConfig.enabled ? '✓ Bot de Vistas Activo' : 'Pausado'}
            </button>

            <button
              onClick={() => boostViewers(1000)}
              className="px-3 py-1.5 rounded-lg bg-[#8c0eff]/30 hover:bg-[#8c0eff]/50 text-[#d9b9ff] border border-[#8c0eff]/40 font-['JetBrains_Mono'] text-[11px] font-bold active:scale-95"
            >
              +1,000 Vistas Bot
            </button>
          </div>
        </div>
      )}

      {/* Live Chat Component (Matching Image 2) */}
      <div className="glass-panel rounded-2xl p-4 border border-white/10 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <h3 className="font-['Sora'] font-bold text-white text-sm">CHAT EN VIVO</h3>
          <span className="material-symbols-outlined text-gray-400 text-sm">settings</span>
        </div>

        {/* Chat Feed Messages */}
        <div className="h-48 overflow-y-auto space-y-2.5 pr-2 font-['Hanken_Grotesk'] text-xs">
          {chatMessages.map((msg) => (
            <div key={msg.id} className="space-y-0.5 animate-fade-in">
              {msg.gift ? (
                /* Gift Announcement Bubble */
                <div className="p-2.5 rounded-xl bg-gradient-to-r from-[#ff4a8d]/20 to-[#8c0eff]/20 border border-[#ff4a8d]/30 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#ff4a8d] text-lg">favorite</span>
                  <p className="text-white">
                    <strong className="text-[#ffb1c4]">{msg.senderName}</strong> envió{' '}
                    <span className="text-[#00dbe9] font-bold">{msg.text}</span>
                  </p>
                </div>
              ) : (
                /* Regular Chat Message */
                <div className="flex items-start gap-2">
                  {msg.isVip && (
                    <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-['JetBrains_Mono'] font-bold border border-amber-500/30">
                      VIP
                    </span>
                  )}
                  {msg.isModel && (
                    <span className="px-1.5 py-0.2 rounded bg-[#ff4a8d]/20 text-[#ff4a8d] text-[9px] font-['JetBrains_Mono'] font-bold border border-[#ff4a8d]/30">
                      MODELO
                    </span>
                  )}
                  <p className="text-gray-200">
                    <strong className={msg.isModel ? 'text-[#ff4a8d]' : msg.isVip ? 'text-amber-300' : 'text-gray-400'}>
                      {msg.senderName}:
                    </strong>{' '}
                    <span>{msg.text}</span>
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Moderation Warning Toast */}
        {moderationWarning && (
          <div className="p-2.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-[11px] font-['Hanken_Grotesk'] flex items-center justify-between gap-2 shadow-md mb-2 animate-fade-in">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-red-400 shrink-0">block</span>
              <span>{moderationWarning}</span>
            </div>
            <button
              type="button"
              onClick={() => setModerationWarning(null)}
              className="text-gray-400 hover:text-white text-xs font-bold px-1"
            >
              ✕
            </button>
          </div>
        )}

        {/* Chat Input */}
        <form onSubmit={handleSendMessage} className="relative flex items-center">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={`Dile algo a ${selectedModel.name}...`}
            className="w-full bg-[#1c1b1c] border border-white/10 rounded-full py-3 pl-4 pr-12 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff4a8d]"
          />
          <button
            type="submit"
            className="absolute right-2 p-2 text-[#ff4a8d] hover:text-[#ffb1c4]"
          >
            <span className="material-symbols-outlined text-lg">send</span>
          </button>
        </form>

        {/* Gifts Tray */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400 tracking-wider uppercase block">
            ENVIAR REGALOS EN VIVO
          </span>
          <div className="grid grid-cols-5 gap-2">
            {gifts.map(g => (
              <button
                key={g.name}
                onClick={() => handleSendGift(g)}
                className="glass-card p-2 rounded-xl border border-white/5 hover:border-[#ff4a8d] hover:bg-[#ff4a8d]/10 flex flex-col items-center gap-1 transition-all group active:scale-95"
              >
                <span className="material-symbols-outlined text-lg text-[#ff4a8d] group-hover:scale-110 transition-transform">
                  {g.icon}
                </span>
                <span className="text-[10px] font-['Hanken_Grotesk'] text-gray-200 truncate w-full text-center">
                  {g.name}
                </span>
                <span className="text-[9px] font-['JetBrains_Mono'] text-[#ffb1c4] font-bold">
                  {g.coins} C
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* High Tip Animated Confirmation Modal */}
      <HighTipConfirmModal
        isOpen={Boolean(pendingTip)}
        coins={pendingTip?.coins || 0}
        giftName={pendingTip?.name}
        recipientName={selectedModel?.name || 'la Creadora'}
        userBalance={currentUser.coins}
        onConfirm={() => {
          if (pendingTip) {
            executeSendGift(pendingTip.coins, pendingTip.name);
          }
        }}
        onCancel={() => setPendingTip(null)}
      />
    </div>
  );
};
