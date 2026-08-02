import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, PermissionKey } from '../types';
import { ALL_PERMISSIONS } from '../data/mockData';

export const AdminPanelView: React.FC = () => {
  const { 
    currentUser, 
    users, 
    rolePermissions, 
    updateRolePermission, 
    updateUserRole,
    screenRecordAlerts, 
    payoutRequests, 
    approvePayout,
    botConfig,
    setBotConfig,
    toggleViewBot,
    hasPermission
  } = useApp();

  const [adminTab, setAdminTab] = useState<'overview' | 'roles' | 'bots' | 'moderation' | 'payouts'>('overview');
  const [selectedRoleForPerms, setSelectedRoleForPerms] = useState<UserRole>('moderator');
  const [newCommentTemplate, setNewCommentTemplate] = useState('');

  const rolesList: { role: UserRole; label: string; color: string }[] = [
    { role: 'owner', label: 'Dueño', color: 'bg-red-500/20 text-red-400 border-red-500/40' },
    { role: 'co_owner', label: 'Subdueño', color: 'bg-orange-500/20 text-orange-400 border-orange-500/40' },
    { role: 'admin', label: 'Administrador', color: 'bg-[#8c0eff]/20 text-[#d9b9ff] border-[#8c0eff]/40' },
    { role: 'supervisor', label: 'Supervisor', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
    { role: 'moderator', label: 'Moderador', color: 'bg-[#00dbe9]/20 text-[#00dbe9] border-[#00dbe9]/40' },
    { role: 'helper', label: 'Ayudante', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' },
    { role: 'model', label: 'Modelo', color: 'bg-[#ff4a8d]/20 text-[#ff4a8d] border-[#ff4a8d]/40' },
    { role: 'user', label: 'Usuario', color: 'bg-gray-800 text-gray-300 border-gray-700' }
  ];

  const handleAddCommentTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentTemplate.trim()) return;
    setBotConfig(prev => ({
      ...prev,
      commentTemplates: [...prev.commentTemplates, newCommentTemplate.trim()]
    }));
    setNewCommentTemplate('');
  };

  const handleRemoveCommentTemplate = (index: number) => {
    setBotConfig(prev => ({
      ...prev,
      commentTemplates: prev.commentTemplates.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-20 pb-28 px-4 md:px-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header Admin Title Bar (Matching Image 6 & 11) */}
      <div className="glass-panel rounded-3xl p-6 border border-[#8c0eff]/40 bg-gradient-to-r from-[#8c0eff]/20 via-[#131314] to-[#131314] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#8c0eff] text-2xl">admin_panel_settings</span>
            <span className="font-['JetBrains_Mono'] text-xs font-bold text-[#d9b9ff] uppercase tracking-widest">
              CANDDYSEX GESTIÓN ADMINISTRATIVA v1.0.4
            </span>
          </div>
          <h1 className="font-['Sora'] font-black text-3xl text-white">
            Panel de Control Central
          </h1>
          <p className="text-xs text-gray-400">
            Sesión iniciada como <strong className="text-[#ffb1c4]">{currentUser.name}</strong> ({currentUser.role.toUpperCase()})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-['JetBrains_Mono'] text-xs text-emerald-400 font-bold">SISTEMA ONLINE</span>
        </div>
      </div>

      {/* Admin Navigation Sub-Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-white/10">
        <button
          onClick={() => setAdminTab('overview')}
          className={`px-5 py-3 rounded-xl font-['Sora'] text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            adminTab === 'overview' ? 'bg-[#8c0eff] text-white shadow-lg shadow-[#8c0eff]/30' : 'bg-[#1c1b1c] text-gray-400 hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-sm">dashboard</span>
          Visión General
        </button>

        <button
          onClick={() => setAdminTab('roles')}
          className={`px-5 py-3 rounded-xl font-['Sora'] text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            adminTab === 'roles' ? 'bg-[#8c0eff] text-white shadow-lg shadow-[#8c0eff]/30' : 'bg-[#1c1b1c] text-gray-400 hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-sm">badge</span>
          Roles y Permisos
        </button>

        <button
          onClick={() => setAdminTab('bots')}
          className={`px-5 py-3 rounded-xl font-['Sora'] text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            adminTab === 'bots' ? 'bg-[#8c0eff] text-white shadow-lg shadow-[#8c0eff]/30' : 'bg-[#1c1b1c] text-gray-400 hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-sm">smart_toy</span>
          Bot Vistas y Chat
        </button>

        <button
          onClick={() => setAdminTab('moderation')}
          className={`px-5 py-3 rounded-xl font-['Sora'] text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            adminTab === 'moderation' ? 'bg-[#8c0eff] text-white shadow-lg shadow-[#8c0eff]/30' : 'bg-[#1c1b1c] text-gray-400 hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-sm">shield_locked</span>
          Moderación & Anti-Grabación
        </button>

        <button
          onClick={() => setAdminTab('payouts')}
          className={`px-5 py-3 rounded-xl font-['Sora'] text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            adminTab === 'payouts' ? 'bg-[#8c0eff] text-white shadow-lg shadow-[#8c0eff]/30' : 'bg-[#1c1b1c] text-gray-400 hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-sm">payments</span>
          Pagos y Retiros
        </button>
      </div>

      {/* SUB-TAB 1: OVERVIEW */}
      {adminTab === 'overview' && (
        <div className="space-y-6">
          {/* Top Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-['Sora']">
            <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
              <span className="font-['JetBrains_Mono'] text-[10px] text-gray-400 uppercase tracking-wider block">TOTAL USUARIOS</span>
              <span className="text-3xl font-extrabold text-white">24,890</span>
              <span className="text-[10px] text-emerald-400 font-['JetBrains_Mono'] block">+340 esta semana</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
              <span className="font-['JetBrains_Mono'] text-[10px] text-gray-400 uppercase tracking-wider block">MODELOS ACTIVAS</span>
              <span className="text-3xl font-extrabold text-[#ff4a8d]">1,420</span>
              <span className="text-[10px] text-[#ff4a8d] font-['JetBrains_Mono'] block">18 transmiendo en vivo</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
              <span className="font-['JetBrains_Mono'] text-[10px] text-gray-400 uppercase tracking-wider block">GANANCIAS PLATAFORMA</span>
              <span className="text-3xl font-extrabold text-[#00dbe9]">$14,890 USD</span>
              <span className="text-[10px] text-[#00dbe9] font-['JetBrains_Mono'] block">Comisión neta 8%</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
              <span className="font-['JetBrains_Mono'] text-[10px] text-gray-400 uppercase tracking-wider block">RETIROS PENDIENTES</span>
              <span className="text-3xl font-extrabold text-amber-300">
                {payoutRequests.filter(p => p.status === 'pending').length}
              </span>
              <span className="text-[10px] text-amber-300 font-['JetBrains_Mono'] block">Revisar en pestaña Pagos</span>
            </div>
          </div>

          {/* Real-time System Activity Log */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
            <h3 className="font-['Sora'] font-bold text-lg text-white">Registro Global de Actividad en Tiempo Real</h3>
            <div className="space-y-2 font-['Hanken_Grotesk'] text-xs">
              <div className="p-3 glass-card rounded-xl border border-white/5 flex items-center justify-between">
                <span className="text-gray-200">• Nuevo usuario suscrito a VIP por 30 Días (+700 Monedas)</span>
                <span className="font-['JetBrains_Mono'] text-[10px] text-gray-500">Hace 2 min</span>
              </div>
              <div className="p-3 glass-card rounded-xl border border-white/5 flex items-center justify-between">
                <span className="text-gray-200">• Bot de Vistas incrementó +1,200 espectadores en la sala de Luna Silver</span>
                <span className="font-['JetBrains_Mono'] text-[10px] text-[#00dbe9]">Hace 5 min</span>
              </div>
              <div className="p-3 glass-card rounded-xl border border-white/5 flex items-center justify-between">
                <span className="text-[#ff4a8d]">• ⚠️ Intento de captura de pantalla bloqueado en dispositivo iOS (Aviso emitido)</span>
                <span className="font-['JetBrains_Mono'] text-[10px] text-red-400 font-bold">Hace 12 min</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: ROLES & PERMISSIONS MATRIX (As requested: Dueño, Subdueño, Moderador, Administrador, Supervisor, Ayudante) */}
      {adminTab === 'roles' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
            <div className="space-y-1">
              <h3 className="font-['Sora'] font-bold text-xl text-white">
                Sistema de Roles y Permisos Personalizados
              </h3>
              <p className="text-xs text-gray-400">
                Selecciona un rol jerárquico y activa/desactiva permisos individuales punto por punto.
              </p>
            </div>

            {/* Role Selector Tabs */}
            <div className="flex flex-wrap gap-2">
              {rolesList.map(({ role, label, color }) => (
                <button
                  key={role}
                  onClick={() => setSelectedRoleForPerms(role)}
                  className={`px-4 py-2 rounded-xl text-xs font-['Sora'] font-bold border transition-all ${
                    selectedRoleForPerms === role
                      ? 'bg-[#8c0eff] text-white border-[#8c0eff] shadow-md shadow-[#8c0eff]/40'
                      : 'bg-[#1c1b1c] text-gray-300 hover:bg-white/10 border-white/5'
                  }`}
                >
                  <span className={`inline-block w-2 h-2 rounded-full mr-2 ${color.split(' ')[0]}`}></span>
                  {label}
                </button>
              ))}
            </div>

            {/* Permissions Matrix for Selected Role */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-['Sora'] font-bold text-sm text-white">
                  Permisos para el Rol: <span className="text-[#ffb1c4] capitalize">{rolesList.find(r => r.role === selectedRoleForPerms)?.label}</span>
                </h4>
                {selectedRoleForPerms === 'owner' && (
                  <span className="text-[11px] font-['JetBrains_Mono'] text-red-400 font-bold bg-red-500/20 px-3 py-1 rounded border border-red-500/30">
                    MASTER ROLES (Todos los permisos habilitados por defecto)
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ALL_PERMISSIONS.map((perm) => {
                  const isChecked = rolePermissions[selectedRoleForPerms]?.[perm.key] ?? false;
                  return (
                    <div
                      key={perm.key}
                      onClick={() => {
                        if (selectedRoleForPerms === 'owner') return; // Owner always full
                        updateRolePermission(selectedRoleForPerms, perm.key, !isChecked);
                      }}
                      className={`p-4 rounded-xl glass-card border flex items-start justify-between cursor-pointer transition-all ${
                        isChecked 
                          ? 'border-[#00dbe9]/50 bg-[#00dbe9]/10' 
                          : 'border-white/5 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <div className="space-y-0.5 pr-4">
                        <span className="font-['Sora'] font-bold text-xs text-white block">
                          {perm.label}
                        </span>
                        <p className="text-[11px] text-gray-400 font-['Hanken_Grotesk'] leading-tight">
                          {perm.description}
                        </p>
                      </div>

                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        disabled={selectedRoleForPerms === 'owner'}
                        className="w-5 h-5 accent-[#00dbe9] rounded cursor-pointer mt-0.5"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* User Management & Role Assignment Table */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
            <h3 className="font-['Sora'] font-bold text-lg text-white">
              Asignación de Roles a Usuarios Registrados
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-['Hanken_Grotesk']">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400 font-['JetBrains_Mono'] uppercase">
                    <th className="py-3 px-3">Usuario</th>
                    <th className="py-3 px-3">Email</th>
                    <th className="py-3 px-3">Rol Actual</th>
                    <th className="py-3 px-3">Cambiar Rol</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-white/5">
                      <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                        <img src={u.avatar} alt={u.username} className="w-7 h-7 rounded-full object-cover" />
                        <span>{u.username}</span>
                      </td>
                      <td className="py-3 px-3 text-gray-400">{u.email}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2.5 py-1 rounded text-[10px] font-['JetBrains_Mono'] font-bold border uppercase ${
                          rolesList.find(r => r.role === u.role)?.color || 'bg-gray-800 text-gray-300'
                        }`}>
                          {rolesList.find(r => r.role === u.role)?.label || u.role}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={u.role}
                          onChange={(e) => updateUserRole(u.id, e.target.value as UserRole)}
                          className="bg-[#1c1b1c] border border-white/10 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#00dbe9]"
                        >
                          {rolesList.map(r => (
                            <option key={r.role} value={r.role}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: BOTS CONFIGURATION (View bot & comment bot as requested) */}
      {adminTab === 'bots' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-6">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div>
                <h3 className="font-['Sora'] font-bold text-xl text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#00dbe9]">smart_toy</span>
                  Configuración del Bot de Vistas y Comentarios
                </h3>
                <p className="text-xs text-gray-400">
                  Controla el algoritmo de tráfico simulado y el generador automático de interacciones.
                </p>
              </div>

              <button
                onClick={toggleViewBot}
                className={`px-5 py-2.5 rounded-xl font-['Sora'] text-xs font-bold transition-all shadow-md ${
                  botConfig.enabled
                    ? 'bg-[#00dbe9] text-black shadow-[#00dbe9]/30'
                    : 'bg-gray-800 text-gray-400'
                }`}
              >
                {botConfig.enabled ? '✓ Bot de Vistas ACTIVADO' : 'Bot DESACTIVADO'}
              </button>
            </div>

            {/* View Bot Parameters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="glass-card p-4 rounded-xl border border-white/5 space-y-2">
                <label className="font-['JetBrains_Mono'] text-xs text-gray-300 font-bold block">
                  Multiplicador de Audiencia
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="10"
                  value={botConfig.multiplier}
                  onChange={(e) => setBotConfig(prev => ({ ...prev, multiplier: parseFloat(e.target.value) || 1 }))}
                  className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl p-3 text-white font-['JetBrains_Mono'] text-sm focus:border-[#00dbe9]"
                />
                <span className="text-[10px] text-gray-500 block">Multiplica los espectadores reales x{botConfig.multiplier}</span>
              </div>

              <div className="glass-card p-4 rounded-xl border border-white/5 space-y-2">
                <label className="font-['JetBrains_Mono'] text-xs text-gray-300 font-bold block">
                  Impulso Base Fijo (Espectadores)
                </label>
                <input
                  type="number"
                  step="100"
                  min="0"
                  max="50000"
                  value={botConfig.baseBoost}
                  onChange={(e) => setBotConfig(prev => ({ ...prev, baseBoost: parseInt(e.target.value) || 0 }))}
                  className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl p-3 text-white font-['JetBrains_Mono'] text-sm focus:border-[#00dbe9]"
                />
                <span className="text-[10px] text-gray-500 block">Añade +{botConfig.baseBoost} espectadores fijos</span>
              </div>

              <div className="glass-card p-4 rounded-xl border border-white/5 space-y-2">
                <label className="font-['JetBrains_Mono'] text-xs text-gray-300 font-bold block">
                  Frecuencia de Comentarios (Segundos)
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={botConfig.commentIntervalSeconds}
                  onChange={(e) => setBotConfig(prev => ({ ...prev, commentIntervalSeconds: parseInt(e.target.value) || 3 }))}
                  className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl p-3 text-white font-['JetBrains_Mono'] text-sm focus:border-[#00dbe9]"
                />
                <span className="text-[10px] text-gray-500 block">Comentarios cada {botConfig.commentIntervalSeconds} segundos</span>
              </div>
            </div>

            {/* Comment Bot Template Generator List */}
            <div className="space-y-3 pt-2">
              <h4 className="font-['Sora'] font-bold text-sm text-white">
                Plantillas de Comentarios Automáticos
              </h4>

              <form onSubmit={handleAddCommentTemplate} className="flex gap-2">
                <input
                  type="text"
                  value={newCommentTemplate}
                  onChange={(e) => setNewCommentTemplate(e.target.value)}
                  placeholder="Escribe un nuevo texto para el bot de chat..."
                  className="flex-1 bg-[#1c1b1c] border border-white/10 rounded-xl p-3 text-xs text-white placeholder-gray-500 focus:border-[#00dbe9]"
                />
                <button
                  type="submit"
                  className="bg-[#00dbe9] hover:bg-[#00dbe9]/90 text-black font-['Sora'] font-bold px-5 py-3 rounded-xl text-xs"
                >
                  Añadir Plantilla
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {botConfig.commentTemplates.map((template, idx) => (
                  <div key={idx} className="p-3 glass-card rounded-xl border border-white/5 flex items-center justify-between text-xs text-gray-200">
                    <span>"{template}"</span>
                    <button
                      onClick={() => handleRemoveCommentTemplate(idx)}
                      className="text-red-400 hover:text-red-300 p-1"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: MODERATION & SCREEN RECORDING ALERTS LOG */}
      {adminTab === 'moderation' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-red-500/30 bg-red-950/10 space-y-4">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-red-500 text-3xl">shield_locked</span>
              <div>
                <h3 className="font-['Sora'] font-bold text-xl text-white">
                  Registro de Alertas Anti-Grabación de Pantalla
                </h3>
                <p className="text-xs text-gray-300">
                  Historial de usuarios que intentaron realizar capturas o grabaciones de pantalla de las modelos.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-['Hanken_Grotesk']">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400 font-['JetBrains_Mono'] uppercase">
                    <th className="py-3 px-3">Fecha / Hora</th>
                    <th className="py-3 px-3">Usuario Infracción</th>
                    <th className="py-3 px-3">Modelo Afectada</th>
                    <th className="py-3 px-3">Dispositivo / Motivo</th>
                    <th className="py-3 px-3">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {screenRecordAlerts.map((alertItem) => (
                    <tr key={alertItem.id} className="hover:bg-red-500/10">
                      <td className="py-3 px-3 font-['JetBrains_Mono'] text-gray-400">{alertItem.timestamp}</td>
                      <td className="py-3 px-3 font-bold text-red-400">@{alertItem.username}</td>
                      <td className="py-3 px-3 text-white">{alertItem.modelName}</td>
                      <td className="py-3 px-3 text-gray-300 font-['JetBrains_Mono'] text-[11px]">{alertItem.deviceInfo}</td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => alert(`Sanción emitida contra @${alertItem.username}. Advertencia enviada.`)}
                          className="px-2.5 py-1 rounded bg-red-600/30 hover:bg-red-600/50 text-red-300 text-[10px] font-['JetBrains_Mono'] font-bold border border-red-500/40"
                        >
                          Emitir Sanción
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: PAYOUTS & PAYMENTS MANAGEMENT */}
      {adminTab === 'payouts' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
            <h3 className="font-['Sora'] font-bold text-xl text-white">
              Aprobación y Gestión de Solicitudes de Retiro
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-['Hanken_Grotesk']">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400 font-['JetBrains_Mono'] uppercase">
                    <th className="py-3 px-3">Modelo</th>
                    <th className="py-3 px-3">Monto ($USD)</th>
                    <th className="py-3 px-3">Método de Pago</th>
                    <th className="py-3 px-3">Fecha</th>
                    <th className="py-3 px-3">Estado</th>
                    <th className="py-3 px-3">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {payoutRequests.map((po) => (
                    <tr key={po.id} className="hover:bg-white/5">
                      <td className="py-3 px-3 font-bold text-white">{po.modelName}</td>
                      <td className="py-3 px-3 font-['Sora'] font-bold text-emerald-400">${po.amountUSD.toFixed(2)} USD</td>
                      <td className="py-3 px-3 text-gray-300">{po.method}</td>
                      <td className="py-3 px-3 text-gray-400">{po.date}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2.5 py-1 rounded text-[10px] font-['JetBrains_Mono'] font-bold uppercase ${
                          po.status === 'completed' 
                            ? 'bg-emerald-500/20 text-emerald-400' 
                            : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          {po.status === 'completed' ? 'COMPLETADO' : 'PENDIENTE'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {po.status === 'pending' ? (
                          <button
                            onClick={() => {
                              approvePayout(po.id);
                              alert(`Retiro de $${po.amountUSD.toFixed(2)} USD aprobado y enviado a la modelo.`);
                            }}
                            className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-600 text-black font-['Sora'] font-bold text-xs"
                          >
                            Aprobar Pago
                          </button>
                        ) : (
                          <span className="text-gray-500 text-[10px] font-['JetBrains_Mono']">Procesado</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
