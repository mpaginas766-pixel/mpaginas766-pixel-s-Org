import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ModelProfile } from '../types';
import { checkVipAccess, getVipLevelDisplayName } from '../utils/vipAccess';

export const ExploreView: React.FC = () => {
  const { models, setSelectedModel, setCurrentTab, activities, currentUser, setViewingModelProfile } = useApp();
  const [filterTag, setFilterTag] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredModels = models.filter(m => {
    const matchesSearch = searchQuery === '' || 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      m.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.country.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleSelectModel = (model: ModelProfile) => {
    setSelectedModel(model);
    if (!model.isLive) {
      setCurrentTab('private_chat');
    } else {
      setCurrentTab('live_room');
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-20 pb-28 px-4 md:px-8 max-w-7xl mx-auto space-y-6">
      
      {/* Real-time Activity Feed Ticker */}
      <div className="glass-panel rounded-xl p-3 border border-[#8c0eff]/30 bg-[#8c0eff]/10 flex items-center gap-3 overflow-hidden">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#ff4a8d]/20 text-[#ffb1c4] border border-[#ff4a8d]/30 font-['JetBrains_Mono'] text-[10px] font-bold tracking-wider shrink-0">
          <span className="w-2 h-2 rounded-full bg-[#ff4a8d] animate-ping"></span>
          EN TIEMPO REAL
        </div>
        <div className="overflow-x-auto whitespace-nowrap scrollbar-none text-xs font-['Hanken_Grotesk'] text-gray-300 flex gap-6">
          {activities.slice(0, 5).map(act => (
            <div key={act.id} className="inline-flex items-center gap-2">
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-['JetBrains_Mono'] border ${act.badgeColor}`}>
                {act.title}
              </span>
              <span>{act.description}</span>
              <span className="text-gray-500 text-[10px]">({act.timestamp})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
          search
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar modelos, etiquetas o países..."
          className="w-full bg-[#1c1b1c] border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#ff4a8d] transition-all text-sm"
        />
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {['Todos', 'Tendencias', 'Parejas', 'Nuevas', 'Top 1%', 'Privados'].map(tag => (
          <button
            key={tag}
            onClick={() => setFilterTag(tag)}
            className={`px-5 py-2.5 rounded-full text-xs font-['Hanken_Grotesk'] font-semibold whitespace-nowrap transition-all ${
              filterTag === tag 
                ? 'bg-[#ff4a8d] text-white shadow-lg shadow-[#ff4a8d]/30 font-bold' 
                : 'bg-[#1c1b1c] text-gray-300 hover:bg-white/10 border border-white/5'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Grid of Models or Empty State */}
      {filteredModels.length === 0 ? (
        <div className="glass-card rounded-3xl p-8 md:p-12 text-center border border-white/10 space-y-6 max-w-2xl mx-auto my-8">
          <div className="w-20 h-20 rounded-full bg-[#ff4a8d]/20 border border-[#ff4a8d]/50 flex items-center justify-center mx-auto text-[#ff4a8d]">
            <span className="material-symbols-outlined text-4xl">videocam</span>
          </div>
          <div className="space-y-2">
            <h3 className="font-['Sora'] font-extrabold text-2xl text-white">
              No hay modelos transmitiendo en este momento
            </h3>
            <p className="text-gray-300 text-sm font-['Hanken_Grotesk'] leading-relaxed">
              Sé la primera persona real en registrarte con el rol de <strong className="text-[#ff4a8d]">Modelo</strong> para transmitir en directo y recibir propinas de tus fans.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              onClick={() => setCurrentTab('register')}
              className="px-6 py-3.5 rounded-2xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold text-sm shadow-xl shadow-[#ff4a8d]/40 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-lg">person_add</span>
              Registrarme como Modelo
            </button>
            <button
              onClick={() => setCurrentTab('broadcast_studio')}
              className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-['Sora'] font-bold text-sm border border-white/10 flex items-center justify-center gap-2 transition-all"
            >
              <span className="material-symbols-outlined text-lg">sensors</span>
              Ir a Transmitir en Vivo
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredModels.map(model => (
            <div
              key={model.id}
              onClick={() => handleSelectModel(model)}
              className="group relative rounded-2xl overflow-hidden glass-card border border-white/10 hover:border-[#ff4a8d] transition-all duration-300 cursor-pointer shadow-xl flex flex-col justify-end aspect-[3/4]"
            >
              {/* Background Image Thumbnail */}
              <img
                src={model.coverImage || model.avatar}
                alt={model.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 protected-content"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent"></div>

              {/* Top Badges */}
              <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-10">
                {model.isPrivateMode ? (
                  <span className="px-2.5 py-1 rounded-full bg-[#ff4a8d]/90 backdrop-blur-md text-white font-['JetBrains_Mono'] font-bold text-[10px] tracking-wider flex items-center gap-1 shadow-lg border border-[#ff4a8d]/50">
                    <span className="material-symbols-outlined text-xs">lock</span>
                    OCULTO (PRIVADO)
                  </span>
                ) : model.isLive ? (
                  <span className="px-2.5 py-1 rounded-full bg-[#ff4a8d] text-white font-['JetBrains_Mono'] font-bold text-[10px] tracking-wider flex items-center gap-1.5 shadow-lg shadow-[#ff4a8d]/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                    • LIVE
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/80 text-black font-['JetBrains_Mono'] font-bold text-[10px] tracking-wider flex items-center gap-1 shadow-lg">
                    <span className="material-symbols-outlined text-xs">lock</span>
                    SALA PRIVADA
                  </span>
                )}

                {/* Country tag */}
                <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-white font-['JetBrains_Mono'] text-[10px] font-bold border border-white/10">
                  {model.countryCode}
                </span>
              </div>

              {/* Middle Lock Overlay if private mode or offline */}
              {model.isPrivateMode ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-md z-10 p-4 text-center space-y-1">
                  <div className="w-10 h-10 rounded-full bg-[#ff4a8d]/20 border border-[#ff4a8d]/50 flex items-center justify-center text-[#ff4a8d] mb-1">
                    <span className="material-symbols-outlined text-xl">lock</span>
                  </div>
                  <span className="font-['JetBrains_Mono'] text-xs font-bold text-[#ffb1c4] bg-[#ff4a8d]/20 px-2.5 py-1 rounded border border-[#ff4a8d]/30 uppercase">
                    Modo Privado
                  </span>
                  <span className="text-[10px] text-gray-300 font-['Sora'] font-semibold">
                    Solo {getVipLevelDisplayName(model.requiredVipLevel)}
                  </span>
                </div>
              ) : !model.isLive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-10 p-4 text-center">
                  <span className="material-symbols-outlined text-4xl text-amber-400 mb-1">lock</span>
                  <span className="font-['JetBrains_Mono'] text-xs font-bold text-amber-300 bg-amber-400/20 px-3 py-1 rounded border border-amber-400/30">
                    SALA PRIVADA
                  </span>
                </div>
              )}

              {/* Bottom Details */}
              <div className="relative z-20 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-['Sora'] font-bold text-white text-base truncate flex items-center gap-1">
                    {model.username}
                    {model.verifiedBlue && (
                      <span className="material-symbols-outlined text-sm text-[#00dbe9]">verified</span>
                    )}
                  </h3>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setViewingModelProfile(model);
                    }}
                    className="p-1.5 rounded-full bg-black/70 hover:bg-[#ff4a8d] text-white transition-colors backdrop-blur-md border border-white/20"
                    title="Ver Perfil Completo"
                  >
                    <span className="material-symbols-outlined text-xs">account_circle</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-gray-300 text-xs font-['JetBrains_Mono']">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm text-[#ff4a8d]">visibility</span>
                    <span>
                      {model.isLive ? `${(model.viewers / 1000).toFixed(1)}k` : 'Privado'}
                    </span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setViewingModelProfile(model);
                    }}
                    className="text-[10px] text-[#00dbe9] hover:underline font-['Sora'] font-bold flex items-center gap-0.5"
                  >
                    Perfil <span className="material-symbols-outlined text-xs">chevron_right</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Banner for VIP Upgrade */}
      {!currentUser.isVip && (
        <div 
          onClick={() => setCurrentTab('wallet')}
          className="cursor-pointer glass-panel rounded-2xl p-6 border border-[#8c0eff]/50 bg-gradient-to-r from-[#8c0eff]/20 via-[#ff4a8d]/15 to-transparent flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-[#ff4a8d] transition-all group"
        >
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#8c0eff]/30 text-[#d9b9ff] border border-[#8c0eff]/40 font-['JetBrains_Mono'] text-xs font-bold">
              👑 OFERTA EXCLUSIVA VIP
            </div>
            <h3 className="font-['Sora'] font-bold text-xl text-white">
              Suscripción VIP 30 Días + 700 Monedas de Regalo
            </h3>
            <p className="text-gray-300 text-xs">
              Obtén acceso ilimitado a salas privadas, salas HD, insignias exclusivas y descuento en propinas.
            </p>
          </div>
          <button className="bg-[#8c0eff] hover:bg-[#8c0eff]/90 text-white font-['Sora'] font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-[#8c0eff]/30 shrink-0 group-hover:scale-105">
            Ser VIP por $19.99
          </button>
        </div>
      )}
    </div>
  );
};
