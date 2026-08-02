import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ModelProfile } from '../types';
import { HighTipConfirmModal } from './HighTipConfirmModal';
import { checkVipAccess } from '../utils/vipAccess';

interface ModelPublicProfileModalProps {
  model: ModelProfile | null;
  onClose: () => void;
}

export const ModelPublicProfileModal: React.FC<ModelPublicProfileModalProps> = ({ model, onClose }) => {
  const { setSelectedModel, setCurrentTab, currentUser, sendTip } = useApp();
  const [activeTab, setActiveTab] = useState<'gallery' | 'about' | 'rates'>('gallery');
  const [selectedMedia, setSelectedMedia] = useState<{ url: string; title: string; type: 'photo' | 'video' } | null>(null);
  const [tipSuccess, setTipSuccess] = useState<string | null>(null);
  const [pendingTip, setPendingTip] = useState<{ coins: number; label: string } | null>(null);
  const [showVipLockedAlert, setShowVipLockedAlert] = useState(false);

  if (!model) return null;

  const vipCheck = checkVipAccess(currentUser, model);

  const handleStartChat = () => {
    if (!vipCheck.hasAccess) {
      setShowVipLockedAlert(true);
      return;
    }
    setSelectedModel(model);
    setCurrentTab('private_chat');
    onClose();
  };

  const handleJoinLive = () => {
    if (!vipCheck.hasAccess) {
      setShowVipLockedAlert(true);
      return;
    }
    setSelectedModel(model);
    setCurrentTab('live_room');
    onClose();
  };

  const handleSendTip = (coins: number, label: string) => {
    if (coins >= 100) {
      setPendingTip({ coins, label });
    } else {
      executeSendTip(coins, label);
    }
  };

  const executeSendTip = (coins: number, label: string) => {
    const success = sendTip(coins, label);
    if (success) {
      setTipSuccess(`¡Enviaste ${label} (${coins} Monedas) a ${model.name}!`);
      setTimeout(() => setTipSuccess(null), 3000);
    }
    setPendingTip(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-3xl glass-panel rounded-3xl border border-white/10 bg-[#131314] text-[#e5e2e3] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Cover Header Banner */}
        <div className="relative h-44 sm:h-52 w-full shrink-0">
          <img
            src={model.coverImage || model.avatar}
            alt={model.name}
            className="w-full h-full object-cover protected-content"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#131314] via-black/40 to-black/20"></div>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/70 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>

          {/* Status badge on cover */}
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2 flex-wrap">
            {model.isPrivateMode ? (
              <span className="px-3 py-1 rounded-full bg-[#ff4a8d] text-white font-['JetBrains_Mono'] font-bold text-xs tracking-wider flex items-center gap-1.5 shadow-lg border border-white/20">
                <span className="material-symbols-outlined text-xs">lock</span>
                MODO PRIVADO OCULTO
              </span>
            ) : model.isLive ? (
              <span className="px-3 py-1 rounded-full bg-[#ff4a8d] text-white font-['JetBrains_Mono'] font-bold text-xs tracking-wider flex items-center gap-1.5 shadow-lg shadow-[#ff4a8d]/40">
                <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
                TRANSMITIENDO EN VIVO
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-gray-300 font-['JetBrains_Mono'] text-xs font-bold border border-white/10">
                DISPONIBLE PARA CHAT PRIVADO
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white font-['JetBrains_Mono'] text-xs font-bold border border-white/10">
              {model.countryCode} {model.country}
            </span>
          </div>
        </div>

        {/* VIP Lock Warning Banner if Private Mode is active & user lacks access */}
        {model.isPrivateMode && !vipCheck.hasAccess && (
          <div className="mx-6 mt-4 p-4 rounded-2xl bg-[#ff4a8d]/15 border border-[#ff4a8d]/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#ff4a8d]/30 border border-[#ff4a8d] flex items-center justify-center text-[#ff4a8d] shrink-0">
                <span className="material-symbols-outlined text-lg">lock</span>
              </div>
              <div>
                <h4 className="font-['Sora'] font-bold text-xs text-white">Modo Privado Global Activo</h4>
                <p className="text-[11px] text-gray-300 font-['Hanken_Grotesk']">
                  Acceso restringido únicamente a miembros <strong className="text-[#ffb1c4]">{vipCheck.requiredLevelName}</strong>.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setCurrentTab('wallet');
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold text-xs shrink-0 shadow-lg"
            >
              👑 Obtener VIP
            </button>
          </div>
        )}

        {/* Profile Info Header */}
        <div className="px-6 -mt-14 relative z-10 shrink-0 space-y-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
              <img
                src={model.avatar}
                alt={model.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-[#ff4a8d] shadow-2xl protected-content bg-black"
              />
              <div className="space-y-1">
                <h2 className="font-['Sora'] font-extrabold text-2xl text-white flex items-center justify-center sm:justify-start gap-2">
                  {model.username}
                  {model.verifiedBlue && (
                    <span className="material-symbols-outlined text-[#00dbe9] text-xl" title="Verificada">
                      verified
                    </span>
                  )}
                </h2>
                <p className="text-xs text-[#ffb1c4] font-['Hanken_Grotesk'] font-semibold">
                  {model.name} • {model.age} años • {model.location}
                </p>
              </div>
            </div>

            {/* Main Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2 w-full sm:w-auto">
              {model.isLive ? (
                <button
                  onClick={handleJoinLive}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold text-xs shadow-lg shadow-[#ff4a8d]/30 flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <span className="material-symbols-outlined text-sm animate-pulse">videocam</span>
                  Entrar al Show
                </button>
              ) : (
                <button
                  onClick={handleStartChat}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold text-xs shadow-lg shadow-[#ff4a8d]/30 flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <span className="material-symbols-outlined text-sm">chat</span>
                  Chat Privado
                </button>
              )}

              <button
                onClick={() => handleSendTip(100, 'Rosa VIP')}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-yellow-500/40 text-yellow-300 font-['Sora'] font-bold text-xs hover:bg-yellow-500/30 flex items-center gap-1.5 transition-all"
              >
                <span className="material-symbols-outlined text-sm text-yellow-400">card_giftcard</span>
                Regalar 100 C
              </button>
            </div>
          </div>

          {/* Bio text */}
          <p className="text-xs text-gray-300 font-['Hanken_Grotesk'] leading-relaxed">
            {model.bio}
          </p>

          {/* Quick Stats Bar */}
          <div className="grid grid-cols-4 gap-2 py-3 border-y border-white/10 text-center font-['Sora'] text-xs">
            <div className="glass-card p-2 rounded-xl border border-white/5">
              <span className="font-extrabold text-sm text-white block">{(model.followers / 1000).toFixed(1)}k</span>
              <span className="text-[9px] font-['JetBrains_Mono'] text-gray-400 uppercase">Seguidores</span>
            </div>
            <div className="glass-card p-2 rounded-xl border border-white/5">
              <span className="font-extrabold text-sm text-[#ff4a8d] block">{model.photosCount}</span>
              <span className="text-[9px] font-['JetBrains_Mono'] text-gray-400 uppercase">Fotos</span>
            </div>
            <div className="glass-card p-2 rounded-xl border border-white/5">
              <span className="font-extrabold text-sm text-[#00dbe9] block">{model.videosCount}</span>
              <span className="text-[9px] font-['JetBrains_Mono'] text-gray-400 uppercase">Videos</span>
            </div>
            <div className="glass-card p-2 rounded-xl border border-white/5">
              <span className="font-extrabold text-sm text-yellow-300 block">{model.ratePerMin} C</span>
              <span className="text-[9px] font-['JetBrains_Mono'] text-gray-400 uppercase">Tarifa/Min</span>
            </div>
          </div>

          {/* Tip Notification */}
          {tipSuccess && (
            <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 px-4 py-2 rounded-xl text-xs font-['Sora'] font-bold text-center animate-fade-in">
              {tipSuccess}
            </div>
          )}

          {/* Content Navigation Tabs */}
          <div className="flex border-b border-white/10 font-['Sora'] text-xs font-bold gap-6">
            <button
              onClick={() => setActiveTab('gallery')}
              className={`pb-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'gallery' ? 'text-[#ff4a8d] border-b-2 border-[#ff4a8d]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-sm">photo_library</span>
              Galería de Fotos & Videos ({model.multimedia.length})
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`pb-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'about' ? 'text-[#ff4a8d] border-b-2 border-[#ff4a8d]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-sm">info</span>
              Detalles & Biografía
            </button>
            <button
              onClick={() => setActiveTab('rates')}
              className={`pb-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'rates' ? 'text-[#ff4a8d] border-b-2 border-[#ff4a8d]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-sm">payments</span>
              Servicios & Tarifas
            </button>
          </div>
        </div>

        {/* Tab Body Container */}
        <div className="p-6 flex-1 overflow-y-auto space-y-4 font-['Hanken_Grotesk'] text-xs">
          {activeTab === 'gallery' && (
            <div className="space-y-4">
              {model.multimedia.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <span className="material-symbols-outlined text-4xl block mb-2">image</span>
                  No hay publicaciones aún.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {model.multimedia.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (!item.isExclusive || currentUser.isVip) {
                          setSelectedMedia({ url: item.url, title: item.title, type: item.type });
                        } else {
                          const unlock = confirm(`Contenido exclusivo VIP (${item.priceCoins} Monedas). ¿Deseas desbloquearlo?`);
                          if (unlock) {
                            const success = sendTip(item.priceCoins, `Desbloqueo ${item.title}`);
                            if (success) {
                              setSelectedMedia({ url: item.url, title: item.title, type: item.type });
                            }
                          }
                        }
                      }}
                      className="relative rounded-2xl overflow-hidden glass-card border border-white/10 aspect-[3/4] group cursor-pointer hover:border-[#ff4a8d] transition-all"
                    >
                      {item.type === 'video' ? (
                        <video src={item.url} className="w-full h-full object-cover protected-content" />
                      ) : (
                        <img src={item.url} alt={item.title} className="w-full h-full object-cover protected-content group-hover:scale-105 transition-transform" />
                      )}
                      
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>

                      {item.isExclusive ? (
                        <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-amber-300 font-['JetBrains_Mono'] text-[10px] font-bold border border-amber-400/40 flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">lock</span>
                          {item.priceCoins} C
                        </div>
                      ) : (
                        <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-emerald-400 font-['JetBrains_Mono'] text-[10px] font-bold border border-emerald-500/30">
                          GRATIS
                        </div>
                      )}

                      <div className="absolute bottom-2 left-2 right-2 text-white">
                        <p className="font-bold truncate text-[11px]">{item.title}</p>
                        <span className="text-[10px] text-gray-300 flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs text-[#ff4a8d]">favorite</span>
                          {item.likes} me gusta
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'about' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="glass-card p-4 rounded-2xl border border-white/10 space-y-2">
                <h4 className="font-['Sora'] font-bold text-sm text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#ff4a8d] text-base">person</span>
                  Información Personal
                </h4>
                <div className="space-y-1.5 text-gray-300">
                  <p><strong className="text-white">Nombre de usuario:</strong> @{model.username}</p>
                  <p><strong className="text-white">Edad:</strong> {model.age} años</p>
                  <p><strong className="text-white">Estatura:</strong> {model.height}</p>
                  <p><strong className="text-white">País de origen:</strong> {model.country}</p>
                  <p><strong className="text-white">Idiomas:</strong> {model.languages}</p>
                </div>
              </div>

              <div className="glass-card p-4 rounded-2xl border border-white/10 space-y-2">
                <h4 className="font-['Sora'] font-bold text-sm text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#00dbe9] text-base">verified_user</span>
                  Verificación & Seguridad
                </h4>
                <div className="space-y-1.5 text-gray-300">
                  <p className="flex items-center gap-1 text-emerald-400 font-bold">
                    <span className="material-symbols-outlined text-sm">check_circle</span>
                    Biometría Facial Verificada 3D
                  </p>
                  <p className="flex items-center gap-1 text-emerald-400 font-bold">
                    <span className="material-symbols-outlined text-sm">shield</span>
                    Protección Anti-Screen Capture
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Las fotos y videos de esta modelo cuentan con marca de agua dinámica y código DRM para prevenir descargas no autorizadas.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rates' && (
            <div className="space-y-3">
              <div className="glass-card p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                <div>
                  <h4 className="font-['Sora'] font-bold text-white text-sm">Chat Privado en Vivo 1-a-1</h4>
                  <p className="text-xs text-gray-400">Llamada de video en alta definición con micrófono activado.</p>
                </div>
                <span className="font-['JetBrains_Mono'] font-extrabold text-[#d9b9ff] text-base">
                  {model.ratePerMin} C / min
                </span>
              </div>

              <div className="glass-card p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                <div>
                  <h4 className="font-['Sora'] font-bold text-white text-sm">Suscripción VIP Exclusiva</h4>
                  <p className="text-xs text-gray-400">Acceso a todas las fotos y videos privados por 30 días.</p>
                </div>
                <span className="font-['JetBrains_Mono'] font-extrabold text-amber-300 text-base">
                  $19.99 / mes
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Media Preview Lightbox Modal */}
        {selectedMedia && (
          <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
            <div className="relative max-w-2xl w-full bg-[#131314] rounded-2xl border border-white/10 overflow-hidden flex flex-col items-center">
              <button
                onClick={() => setSelectedMedia(null)}
                className="absolute top-3 right-3 p-2 bg-black/80 hover:bg-white/20 text-white rounded-full backdrop-blur-md"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
              {selectedMedia.type === 'video' ? (
                <video src={selectedMedia.url} controls autoPlay className="max-h-[75vh] w-full" />
              ) : (
                <img src={selectedMedia.url} alt={selectedMedia.title} className="max-h-[75vh] object-contain w-full" />
              )}
              <div className="p-3 w-full text-center font-['Sora'] font-bold text-sm text-white border-t border-white/10">
                {selectedMedia.title}
              </div>
            </div>
          </div>
        )}

        {/* High Tip Confirmation Modal */}
        <HighTipConfirmModal
          isOpen={Boolean(pendingTip)}
          coins={pendingTip?.coins || 0}
          giftName={pendingTip?.label}
          recipientName={model.name}
          userBalance={currentUser.coins}
          onConfirm={() => {
            if (pendingTip) {
              executeSendTip(pendingTip.coins, pendingTip.label);
            }
          }}
          onCancel={() => setPendingTip(null)}
        />

      </div>
    </div>
  );
};
