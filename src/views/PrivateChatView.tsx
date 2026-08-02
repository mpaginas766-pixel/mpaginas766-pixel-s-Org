import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { HighTipConfirmModal } from '../components/HighTipConfirmModal';
import { moderateChatMessage } from '../utils/contentFilter';
import { checkVipAccess } from '../utils/vipAccess';

export const PrivateChatView: React.FC = () => {
  const { selectedModel, currentUser, sendTip, setCurrentTab, setViewingModelProfile } = useApp();
  const [messages, setMessages] = useState<Array<{
    id: string;
    sender: string;
    text?: string;
    isLockedMedia?: boolean;
    price?: number;
    unlocked?: boolean;
    mediaUrl?: string;
    time: string;
  }>>([]);

  const [inputMsg, setInputMsg] = useState('');
  const [moderationWarning, setModerationWarning] = useState<string | null>(null);
  const [pendingTip, setPendingTip] = useState<{ coins: number; label: string; action: () => void } | null>(null);

  React.useEffect(() => {
    if (selectedModel && messages.length === 0) {
      setMessages([
        {
          id: `p_init_${selectedModel.id}`,
          sender: 'model',
          text: `¡Hola! Soy ${selectedModel.name}. Hablemos por aquí en privado ✨`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [selectedModel]);

  const vipCheck = checkVipAccess(currentUser, selectedModel);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    if (!vipCheck.hasAccess) {
      setModerationWarning(`🔒 Modo Privado Activo: Se requiere nivel ${vipCheck.requiredLevelName} para enviar mensajes.`);
      return;
    }

    // Smart Content Moderation check
    const modResult = moderateChatMessage(inputMsg);
    if (modResult.isBlocked) {
      setModerationWarning(modResult.userWarning || 'Mensaje bloqueado por incumplir las normas del chat.');
      return;
    }

    setModerationWarning(null);

    // Direct message costs 15 coins
    const success = sendTip(15, 'Mensaje Privado');
    if (!success) {
      alert('Necesitas 15 monedas para enviar un mensaje privado. Recarga en tu billetera.');
      setCurrentTab('wallet');
      return;
    }

    const newM = {
      id: `pm_${Date.now()}`,
      sender: 'user',
      text: modResult.messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, newM]);
    setInputMsg('');

    // Trigger Smart Auto-Reply if selectedModel has autoReply enabled
    if (selectedModel && selectedModel.autoReply?.enabled) {
      const config = selectedModel.autoReply;
      const status = selectedModel.status || 'away';

      const shouldTrigger =
        config.statusMode === 'always' ||
        (config.statusMode === 'away_only' && status === 'away') ||
        (config.statusMode === 'busy_only' && status === 'busy');

      if (shouldTrigger) {
        setTimeout(() => {
          const autoReplyText = config.message || '¡Hola! 💕 En este momento me encuentro ausente. Deja tu mensaje y te responderé apenas regrese ✨.';

          const autoMsg = {
            id: `msg_auto_${Date.now()}`,
            sender: 'model',
            text: `🤖 [Autorespuesta Inteligente]: ${autoReplyText}`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };

          const newItems: any[] = [autoMsg];

          if (config.attachLockedMedia) {
            newItems.push({
              id: `msg_locked_auto_${Date.now()}`,
              sender: 'model',
              isLockedMedia: true,
              mediaUrl: selectedModel.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
              price: config.lockedMediaPrice || 80,
              unlocked: false,
              text: config.lockedMediaTitle || 'Foto Exclusiva Inédita 🔥',
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });
          }

          setMessages(prev => [...prev, ...newItems]);
        }, (config.delaySeconds || 1) * 1000);
      }
    }
  };

  const handleUnlockMedia = (msgId: string, price: number) => {
    const executeUnlock = () => {
      const success = sendTip(price, 'Contenido Exclusivo');
      if (!success) {
        alert(`Necesitas ${price} monedas para desbloquear esta foto. Recarga tu saldo.`);
        setCurrentTab('wallet');
        return;
      }
      setMessages(prev => prev.map(m => m.id === msgId ? { ...m, unlocked: true } : m));
      setPendingTip(null);
    };

    if (price >= 100) {
      setPendingTip({ coins: price, label: 'Desbloquear Foto Exclusiva', action: executeUnlock });
    } else {
      executeUnlock();
    }
  };

  const handleSendDirectTip = (coins: number, label: string) => {
    const executeTip = () => {
      const success = sendTip(coins, label);
      if (!success) {
        alert('Saldo insuficiente de monedas. Recarga en tu billetera.');
        setCurrentTab('wallet');
      } else {
        setMessages(prev => [
          ...prev,
          {
            id: `gift_sent_${Date.now()}`,
            sender: 'system_gift',
            text: `${label} (${coins} Monedas)`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
      setPendingTip(null);
    };

    if (coins >= 100) {
      setPendingTip({ coins, label, action: executeTip });
    } else {
      executeTip();
    }
  };

  if (!selectedModel) {
    return (
      <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-24 pb-28 px-4 max-w-xl mx-auto text-center space-y-6">
        <div className="glass-card rounded-3xl p-8 border border-white/10 space-y-4">
          <span className="material-symbols-outlined text-5xl text-[#ff4a8d]">forum</span>
          <h2 className="font-['Sora'] font-bold text-xl text-white">No hay modelo seleccionada</h2>
          <p className="text-xs text-gray-300 font-['Hanken_Grotesk']">
            Elige una modelo en la sección Explorar para iniciar un chat privado.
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
    <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-20 pb-28 px-3 md:px-6 max-w-3xl mx-auto space-y-4">
      
      {/* Top Header */}
      <div className="glass-panel rounded-2xl p-3 border border-white/10 flex items-center justify-between">
        <div 
          onClick={() => setViewingModelProfile(selectedModel)}
          className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity"
          title="Ver Perfil Completo"
        >
          <img
            src={selectedModel.avatar}
            alt={selectedModel.name}
            className="w-11 h-11 rounded-full object-cover border-2 border-[#ff4a8d]"
          />
          <div>
            <h2 className="font-['Sora'] font-bold text-white text-base flex items-center gap-1">
              {selectedModel.username}
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            </h2>
            <p className="text-[10px] font-['JetBrains_Mono'] text-emerald-400 flex items-center gap-1">
              EN LÍNEA • VER PERFIL COMPLETO
            </p>
          </div>
        </div>

        <button 
          onClick={() => setCurrentTab('live_room')}
          className="px-3 py-1.5 rounded-full bg-[#00dbe9]/20 text-[#00dbe9] border border-[#00dbe9]/40 font-['JetBrains_Mono'] text-xs font-bold flex items-center gap-1 hover:bg-[#00dbe9]/30"
        >
          <span className="material-symbols-outlined text-sm">videocam</span>
          Show Vivo
        </button>
      </div>

      {/* Rate Notice Banner */}
      <div className="glass-card rounded-xl p-2.5 text-center border border-white/5 text-xs text-gray-400 font-['Hanken_Grotesk'] flex items-center justify-center gap-2">
        <span className="material-symbols-outlined text-sm text-[#ffb1c4]">info</span>
        <span>El chat privado consume <strong className="text-[#ffb1c4]">15 monedas</strong> por mensaje</span>
      </div>

      {/* Messages Thread (Matching Image 9) */}
      <div className="space-y-4 font-['Hanken_Grotesk'] text-sm">
        {messages.map((m) => (
          <div key={m.id}>
            {m.sender === 'model' && !m.isLockedMedia && (
              <div className="flex flex-col items-start space-y-1">
                {m.text?.includes('Autorespuesta') && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 mb-1 rounded-full bg-[#8c0eff]/30 text-[#d9b9ff] font-['JetBrains_Mono'] text-[10px] font-bold border border-[#8c0eff]/50 shadow-sm animate-fade-in">
                    🤖 Autorespuesta Inteligente
                  </span>
                )}
                <div className="bg-[#1b1523] border border-[#8c0eff]/35 rounded-2xl rounded-tl-sm p-4 max-w-[85%] text-slate-100 font-medium leading-relaxed shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
                  {m.text?.replace('🤖 [Autorespuesta Inteligente]: ', '')}
                </div>
                <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400 ml-1">{m.time}</span>
              </div>
            )}

            {m.isLockedMedia && (
              <div className="flex flex-col items-start space-y-1">
                <div className="relative rounded-2xl overflow-hidden bg-[#181324] border-2 border-[#ff4a8d]/60 p-4 w-72 text-center space-y-3 shadow-[0_6px_25px_rgba(255,74,141,0.25)]">
                  {m.unlocked ? (
                    <img src={m.mediaUrl} alt="Unlocked media" className="w-full rounded-xl object-cover h-48 protected-content border border-white/10" />
                  ) : (
                    <>
                      <div className="h-44 bg-gradient-to-b from-gray-950 to-black rounded-xl flex flex-col items-center justify-center space-y-2 border border-white/10">
                        <span className="material-symbols-outlined text-4xl text-[#ff4a8d] drop-shadow-[0_0_10px_#ff4a8d]">lock</span>
                        <span className="font-['Sora'] font-bold text-xs text-white">Contenido Exclusivo</span>
                      </div>
                      <button
                        onClick={() => handleUnlockMedia(m.id, m.price || 50)}
                        className="w-full bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold py-2.5 rounded-xl text-xs active:scale-[0.98] transition-all shadow-lg shadow-[#ff4a8d]/40"
                      >
                        DESBLOQUEAR {m.price} C
                      </button>
                    </>
                  )}
                </div>
                <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400 ml-1">{m.time}</span>
              </div>
            )}

            {m.sender === 'user' && (
              <div className="flex flex-col items-end space-y-1">
                <div className="bg-gradient-to-r from-[#ff3a83] to-[#e61265] text-white font-medium leading-relaxed border border-[#ff80b0]/40 rounded-2xl rounded-tr-sm p-4 max-w-[85%] shadow-[0_4px_18px_rgba(255,58,131,0.25)]">
                  {m.text}
                </div>
                <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400 mr-1">{m.time}</span>
              </div>
            )}

            {m.sender === 'system_gift' && (
              <div className="flex flex-col items-center space-y-1 my-2">
                <div className="bg-[#8c0eff]/25 border border-[#a855f7]/60 text-white font-medium rounded-xl px-4 py-2 text-xs font-['Hanken_Grotesk'] flex items-center gap-2 shadow-[0_2px_15px_rgba(140,14,255,0.3)]">
                  <span className="material-symbols-outlined text-[#d9b9ff] text-base">card_giftcard</span>
                  <span>¡Regalo enviado! {m.text}</span>
                </div>
                <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400">{m.time}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Direct Gift Quick Row */}
      <div className="flex gap-2 justify-center pt-2">
        <button 
          type="button"
          onClick={() => handleSendDirectTip(100, 'Propina Directa 100C')}
          className="px-4 py-2 rounded-full glass-panel border border-[#ff4a8d]/40 text-[#ffb1c4] text-xs font-['Hanken_Grotesk'] font-bold hover:bg-[#ff4a8d]/20 transition-all active:scale-95"
        >
          💖 Propina 100C
        </button>
        <button 
          type="button"
          onClick={() => handleSendDirectTip(200, 'Cóctel VIP 200C')}
          className="px-4 py-2 rounded-full glass-panel border border-[#8c0eff]/40 text-[#d9b9ff] text-xs font-['Hanken_Grotesk'] font-bold hover:bg-[#8c0eff]/20 transition-all active:scale-95"
        >
          🍹 Regalo VIP 200C
        </button>
      </div>

      {/* Moderation Warning Toast */}
      {moderationWarning && (
        <div className="p-3 rounded-2xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-['Hanken_Grotesk'] flex items-center justify-between gap-2 shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-red-400 shrink-0">block</span>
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

      {/* VIP Lock Bar if Private Mode is active & user lacks access */}
      {selectedModel?.isPrivateMode && !vipCheck.hasAccess ? (
        <div className="p-4 rounded-2xl bg-[#2a0e1e] border border-[#ff4a8d]/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#ff4a8d]/20 border border-[#ff4a8d] flex items-center justify-center text-[#ff4a8d] shrink-0">
              <span className="material-symbols-outlined text-lg">lock</span>
            </div>
            <div>
              <h4 className="font-['Sora'] font-bold text-xs text-white">Chat Restringido en Modo Privado</h4>
              <p className="text-[11px] text-gray-300 font-['Hanken_Grotesk']">
                {selectedModel.name} solo acepta mensajes directos de miembros con nivel <strong className="text-[#ffb1c4]">{vipCheck.requiredLevelName}</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCurrentTab('wallet')}
            className="px-5 py-2.5 rounded-xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold text-xs shrink-0 shadow-lg shadow-[#ff4a8d]/30"
          >
            👑 Obtener {vipCheck.requiredLevelName}
          </button>
        </div>
      ) : (
        /* Input Bar */
        <form onSubmit={handleSend} className="relative flex items-center gap-2">
          <button type="button" className="p-3 glass-panel rounded-xl text-gray-400 hover:text-white">
            <span className="material-symbols-outlined">add</span>
          </button>
          <div className="relative flex-1">
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Escribe un mensaje..."
              className="w-full bg-[#1c1b1c] border border-white/10 rounded-full py-3.5 pl-4 pr-12 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#ff4a8d]"
            />
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
              <span className="material-symbols-outlined">sentiment_satisfied</span>
            </button>
          </div>
          <button
            type="submit"
            className="p-3.5 bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white rounded-full transition-all active:scale-95 shadow-lg shadow-[#ff4a8d]/30"
          >
            <span className="material-symbols-outlined">send</span>
          </button>
        </form>
      )}

      {/* High Tip Confirmation Modal */}
      <HighTipConfirmModal
        isOpen={Boolean(pendingTip)}
        coins={pendingTip?.coins || 0}
        giftName={pendingTip?.label}
        recipientName={selectedModel?.name || 'la Creadora'}
        userBalance={currentUser.coins}
        onConfirm={() => {
          if (pendingTip) {
            pendingTip.action();
          }
        }}
        onCancel={() => setPendingTip(null)}
      />
    </div>
  );
};
