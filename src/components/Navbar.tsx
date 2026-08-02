import React from 'react';
import { useApp, ActiveTab } from '../context/AppContext';
import { UserRole } from '../types';

export const Navbar: React.FC = () => {
  const { 
    currentTab, 
    setCurrentTab, 
    currentUser, 
    switchRole, 
    hasPermission 
  } = useApp();

  return (
    <>
      {/* Top Header */}
      <header className="fixed top-0 w-full z-40 bg-[#131314]/80 backdrop-blur-xl border-b border-white/10 h-16 flex justify-between items-center px-4 md:px-8">
        <div className="flex items-center gap-3">
          {currentTab !== 'explore' && (
            <button 
              onClick={() => setCurrentTab('explore')}
              className="text-[#ffb1c4] p-1.5 hover:bg-white/10 rounded-full transition-all active:scale-95"
              title="Volver"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
          )}
          
          <div 
            onClick={() => setCurrentTab('explore')}
            className="cursor-pointer flex items-center gap-2 group"
          >
            <span className="font-['Sora'] font-extrabold text-2xl tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#ff4a8d] via-[#ffb1c4] to-[#d9b9ff] group-hover:opacity-90 transition-opacity">
              CANDDYSEX
            </span>
            <span className="hidden sm:inline-block text-[10px] font-['JetBrains_Mono'] tracking-widest px-2 py-0.5 rounded-full bg-[#8c0eff]/20 text-[#d9b9ff] border border-[#8c0eff]/40">
              PRO
            </span>
          </div>
        </div>

        {/* Right Action Items */}
        <div className="flex items-center gap-2.5">
        {/* Direct Messages Icon Button in Header */}
          <button 
            onClick={() => setCurrentTab('messages_inbox')}
            className={`relative p-2 rounded-full border transition-all ${
              currentTab === 'messages_inbox' ? 'bg-[#ff4a8d]/20 text-[#ff4a8d] border-[#ff4a8d]' : 'bg-white/5 border-white/10 text-gray-300 hover:text-white'
            }`}
            title="Bandeja de Mensajes Privados"
          >
            <span className="material-symbols-outlined text-lg">forum</span>
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#ff4a8d] text-white text-[9px] font-['JetBrains_Mono'] font-bold flex items-center justify-center border border-black animate-pulse">
              3
            </span>
          </button>

          {/* Quick Role Test Switcher Dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-['Hanken_Grotesk'] hover:border-[#ff4a8d] transition-all">
              <span className="w-2 h-2 rounded-full bg-[#00dbe9] animate-pulse"></span>
              <span className="text-gray-300 capitalize">{currentUser.role.replace('_', ' ')}</span>
              <span className="material-symbols-outlined text-sm text-gray-400">expand_more</span>
            </button>
            <div className="absolute right-0 top-full mt-1 w-44 glass-card rounded-xl shadow-2xl py-2 hidden group-hover:block z-50 border border-white/10">
              <div className="px-3 py-1 text-[10px] font-['JetBrains_Mono'] text-gray-400 uppercase tracking-wider border-b border-white/5 mb-1">
                Cambiar Rol (Prueba)
              </div>
              {(['owner', 'co_owner', 'admin', 'supervisor', 'moderator', 'helper', 'model', 'user'] as UserRole[]).map(role => (
                <button
                  key={role}
                  onClick={() => switchRole(role)}
                  className={`w-full text-left px-3 py-1.5 text-xs hover:bg-[#ff4a8d]/20 transition-colors flex items-center justify-between ${currentUser.role === role ? 'text-[#ff4a8d] font-bold' : 'text-gray-300'}`}
                >
                  <span className="capitalize">{role.replace('_', ' ')}</span>
                  {currentUser.role === role && <span className="material-symbols-outlined text-xs">check</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Coins Balance Indicator */}
          <button 
            onClick={() => setCurrentTab('wallet')}
            className="flex items-center gap-1.5 bg-gradient-to-r from-[#8c0eff]/30 to-[#ff4a8d]/20 hover:from-[#8c0eff]/50 hover:to-[#ff4a8d]/40 border border-[#8c0eff]/40 px-3 py-1.5 rounded-full transition-all active:scale-95 shadow-lg shadow-[#8c0eff]/10"
          >
            <span className="w-4 h-4 rounded-full bg-[#8c0eff] flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
              C
            </span>
            <span className="font-['JetBrains_Mono'] font-bold text-sm text-[#efdeff]">
              {currentUser.coins.toLocaleString()}
            </span>
            <span className="font-['JetBrains_Mono'] text-xs text-[#ffb1c4]">C</span>
          </button>

          {/* VIP Badge */}
          {currentUser.isVip && (
            <span className="hidden sm:flex px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-300/20 border border-yellow-500/40 text-yellow-300 text-[10px] font-['JetBrains_Mono'] font-bold items-center gap-1">
              <span className="material-symbols-outlined text-xs text-yellow-400">verified</span>
              VIP
            </span>
          )}

          {/* Direct Go Live / Transmitir Button in Header */}
          <button
            onClick={() => setCurrentTab('broadcast_studio')}
            className="flex items-center gap-1.5 bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white px-3 py-1.5 rounded-full font-['Sora'] font-bold text-xs shadow-lg shadow-[#ff4a8d]/30 transition-all active:scale-95 border border-white/20"
          >
            <span className="material-symbols-outlined text-sm animate-pulse">videocam</span>
            <span className="hidden sm:inline">Transmitir</span>
          </button>
        </div>
      </header>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 w-full z-40 bg-[#131314]/90 backdrop-blur-2xl border-t border-white/10 px-2 py-2 flex justify-around items-center">
        <button
          onClick={() => setCurrentTab('explore')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
            currentTab === 'explore' || currentTab === 'live_room' ? 'text-[#ff4a8d]' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <span className="material-symbols-outlined text-2xl">grid_view</span>
          <span className="text-[11px] font-['Hanken_Grotesk'] font-semibold">Explorar</span>
        </button>

        {/* Private Messages Inbox Tab */}
        <button
          onClick={() => setCurrentTab('messages_inbox')}
          className={`relative flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
            currentTab === 'messages_inbox' || currentTab === 'private_chat' ? 'text-[#ff4a8d]' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <div className="relative">
            <span className="material-symbols-outlined text-2xl">forum</span>
            <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-[#ff4a8d] text-white text-[9px] font-['JetBrains_Mono'] font-bold flex items-center justify-center border border-black animate-pulse">
              3
            </span>
          </div>
          <span className="text-[11px] font-['Hanken_Grotesk'] font-semibold">Mensajes</span>
        </button>

        {/* Transmitir en Vivo Direct Studio Tab */}
        <button
          onClick={() => setCurrentTab('broadcast_studio')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
            currentTab === 'broadcast_studio' ? 'text-[#ff4a8d] font-bold scale-105' : 'text-[#ff4a8d]/80 hover:text-[#ff4a8d]'
          }`}
        >
          <div className="w-7 h-7 rounded-full bg-[#ff4a8d]/20 flex items-center justify-center border border-[#ff4a8d]">
            <span className="material-symbols-outlined text-lg text-[#ff4a8d]">sensors</span>
          </div>
          <span className="text-[11px] font-['Hanken_Grotesk'] font-bold text-[#ff4a8d]">Transmitir</span>
        </button>

        <button
          onClick={() => setCurrentTab('wallet')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
            currentTab === 'wallet' ? 'text-[#ff4a8d]' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <span className="material-symbols-outlined text-2xl">account_balance_wallet</span>
          <span className="text-[11px] font-['Hanken_Grotesk'] font-semibold">Billetera</span>
        </button>

        {/* Model Dashboard Tab */}
        <button
          onClick={() => setCurrentTab('model_dashboard')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
            currentTab === 'model_dashboard' ? 'text-[#ff4a8d]' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <span className="material-symbols-outlined text-2xl">verified</span>
          <span className="text-[11px] font-['Hanken_Grotesk'] font-semibold">Modelo</span>
        </button>

        {/* Admin Panel (If user has admin/owner/supervisor role or permissions) */}
        {(hasPermission('view_users') || currentUser.role === 'owner' || currentUser.role === 'admin' || currentUser.role === 'supervisor') && (
          <button
            onClick={() => setCurrentTab('admin_panel')}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
              currentTab === 'admin_panel' ? 'text-[#00dbe9]' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <span className="material-symbols-outlined text-2xl">admin_panel_settings</span>
            <span className="text-[11px] font-['Hanken_Grotesk'] font-semibold">Admin</span>
          </button>
        )}

        <button
          onClick={() => setCurrentTab('profile')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
            currentTab === 'profile' ? 'text-[#ff4a8d]' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <span className="material-symbols-outlined text-2xl">person</span>
          <span className="text-[11px] font-['Hanken_Grotesk'] font-semibold">Perfil</span>
        </button>
      </nav>
    </>
  );
};
