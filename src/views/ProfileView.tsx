import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80'
];

export const ProfileView: React.FC = () => {
  const { currentUser, models, switchRole, setCurrentTab, updateUserProfile } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);

  // Find model details if user is a model or matching profile exists
  const currentModel = models.find(m => m.id === currentUser.id || m.username === currentUser.username) || 
    (currentUser.role === 'model' ? models[0] : null);

  // Form State
  const [name, setName] = useState(currentUser.name);
  const [username, setUsername] = useState(currentUser.username);
  const [email, setEmail] = useState(currentUser.email);
  const [avatar, setAvatar] = useState(currentUser.avatar);
  
  // Model specific state
  const [bio, setBio] = useState(currentModel?.bio || '');
  const [country, setCountry] = useState(currentModel?.country || 'Colombia');
  const [languages, setLanguages] = useState(currentModel?.languages || 'Español');
  const [age, setAge] = useState<number>(currentModel?.age || 22);
  const [height, setHeight] = useState(currentModel?.height || '1.65m');
  const [ratePerMin, setRatePerMin] = useState<number>(currentModel?.ratePerMin || 45);

  const openEditModal = () => {
    setName(currentUser.name);
    setUsername(currentUser.username);
    setEmail(currentUser.email);
    setAvatar(currentUser.avatar);

    if (currentModel) {
      setBio(currentModel.bio || '');
      setCountry(currentModel.country || 'Colombia');
      setLanguages(currentModel.languages || 'Español');
      setAge(currentModel.age || 22);
      setHeight(currentModel.height || '1.65m');
      setRatePerMin(currentModel.ratePerMin || 45);
    }
    setIsEditing(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name,
      username,
      email,
      avatar,
      ...(currentUser.role === 'model' || currentModel ? {
        bio,
        country,
        languages,
        age: Number(age),
        height,
        ratePerMin: Number(ratePerMin)
      } : {})
    });
    setIsEditing(false);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAvatar(url);
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-20 pb-28 px-4 md:px-8 max-w-3xl mx-auto space-y-6">
      
      {/* Toast Confirmation */}
      {showSavedToast && (
        <div className="fixed top-20 right-4 z-50 bg-emerald-500/90 text-white font-['Sora'] text-xs font-bold px-4 py-3 rounded-2xl backdrop-blur-md shadow-2xl border border-emerald-400 flex items-center gap-2 animate-bounce">
          <span className="material-symbols-outlined text-sm">check_circle</span>
          <span>¡Perfil actualizado con éxito!</span>
        </div>
      )}

      {/* Profile Header */}
      <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="relative group">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-22 h-22 rounded-full object-cover border-4 border-[#ff4a8d] shadow-xl"
            />
            <button
              onClick={openEditModal}
              className="absolute bottom-0 right-0 bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white p-2 rounded-full shadow-lg border border-black transition-transform hover:scale-110"
              title="Cambiar Foto"
            >
              <span className="material-symbols-outlined text-xs">edit</span>
            </button>
          </div>

          <div className="space-y-1.5 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h1 className="font-['Sora'] font-bold text-2xl text-white flex items-center justify-center sm:justify-start gap-2">
                  {currentUser.name}
                  {currentUser.isVip && (
                    <span className="material-symbols-outlined text-yellow-400 text-xl" title="VIP">
                      verified
                    </span>
                  )}
                </h1>
                <p className="text-xs text-[#00dbe9] font-['JetBrains_Mono']">{currentUser.username}</p>
              </div>

              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <span className="px-3 py-1 rounded-full bg-[#8c0eff]/20 text-[#d9b9ff] font-['JetBrains_Mono'] text-xs font-bold border border-[#8c0eff]/40 uppercase tracking-wider">
                  {currentUser.role === 'model' ? '✨ MODELO CREADORA' : `ROL: ${currentUser.role.replace('_', ' ')}`}
                </span>
                
                <button
                  onClick={openEditModal}
                  className="px-3 py-1 rounded-full bg-[#ff4a8d]/20 hover:bg-[#ff4a8d]/30 text-[#ff4a8d] font-['Sora'] text-xs font-bold border border-[#ff4a8d]/40 flex items-center gap-1 transition-all"
                >
                  <span className="material-symbols-outlined text-xs">edit</span>
                  <span>Editar</span>
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-400 font-['JetBrains_Mono']">{currentUser.email}</p>
          </div>
        </div>

        {/* Model Specific Bio Display */}
        {currentModel && currentModel.bio && (
          <div className="p-3.5 glass-card rounded-2xl border border-white/5 space-y-1 font-['Hanken_Grotesk'] text-xs">
            <span className="font-['JetBrains_Mono'] text-[10px] text-[#ffb1c4] tracking-wider uppercase block font-bold">
              BIOGRAFÍA PÚBLICA
            </span>
            <p className="text-gray-300 leading-relaxed italic">"{currentModel.bio}"</p>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10 text-center font-['Sora']">
          <div className="glass-card p-3 rounded-2xl border border-white/5">
            <span className="font-extrabold text-2xl text-white">{currentUser.coins.toLocaleString()} C</span>
            <span className="block text-[10px] font-['JetBrains_Mono'] text-gray-400">SALDO DE MONEDAS</span>
          </div>

          <div className="glass-card p-3 rounded-2xl border border-white/5">
            <span className="font-extrabold text-2xl text-yellow-300">
              {currentUser.isVip ? '30 DÍAS VIP' : 'ESTÁNDAR'}
            </span>
            <span className="block text-[10px] font-['JetBrains_Mono'] text-gray-400">ESTADO MEMBRESÍA</span>
          </div>

          {currentModel && (
            <div className="glass-card p-3 rounded-2xl border border-white/5 col-span-2 sm:col-span-1">
              <span className="font-extrabold text-2xl text-[#ff4a8d]">{currentModel.ratePerMin} C/min</span>
              <span className="block text-[10px] font-['JetBrains_Mono'] text-gray-400">TARIFA PRIVADA</span>
            </div>
          )}
        </div>
      </div>

      {/* VIP Quick Upgrade Card */}
      {!currentUser.isVip && (
        <div 
          onClick={() => setCurrentTab('wallet')}
          className="glass-panel rounded-2xl p-5 border border-yellow-500/40 bg-gradient-to-r from-yellow-500/10 via-[#131314] to-transparent flex items-center justify-between cursor-pointer hover:border-yellow-400 transition-all"
        >
          <div className="space-y-1">
            <span className="text-yellow-400 font-['Sora'] font-bold text-sm block">
              👑 Activa la Membresía VIP (+700 Monedas Gratis)
            </span>
            <p className="text-xs text-gray-300">
              $19.99 / 30 días con renovación automática mensual. Acceso ilimitado y regalo instantáneo.
            </p>
          </div>
          <span className="material-symbols-outlined text-yellow-400 text-2xl">chevron_right</span>
        </div>
      )}

      {/* Account Settings List */}
      <div className="glass-panel rounded-2xl p-4 border border-white/10 space-y-2 text-xs font-['Hanken_Grotesk']">
        <h3 className="font-['JetBrains_Mono'] text-[10px] text-gray-400 tracking-wider uppercase px-2">
          OPCIONES DE CUENTA
        </h3>

        <div className="space-y-1">
          <div 
            onClick={openEditModal}
            className="p-3.5 glass-card rounded-xl border border-white/5 flex items-center justify-between hover:bg-white/5 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#ff4a8d]">edit_note</span>
              <span className="text-white font-semibold">Editar Datos del Perfil y Foto</span>
            </div>
            <span className="material-symbols-outlined text-gray-500 text-sm">chevron_right</span>
          </div>

          <div 
            onClick={() => setCurrentTab('wallet')}
            className="p-3.5 glass-card rounded-xl border border-white/5 flex items-center justify-between hover:bg-white/5 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#00dbe9]">account_balance_wallet</span>
              <span className="text-white font-semibold">Mi Billetera & Historial de Transacciones</span>
            </div>
            <span className="material-symbols-outlined text-gray-500 text-sm">chevron_right</span>
          </div>

          <div 
            onClick={() => {
              const r = prompt('Ingresa el rol deseado (owner, co_owner, admin, supervisor, moderator, helper, model, user):');
              if (r) switchRole(r as any);
            }}
            className="p-3.5 glass-card rounded-xl border border-white/5 flex items-center justify-between hover:bg-white/5 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#8c0eff]">badge</span>
              <span className="text-white font-semibold">Cambiar Rol de Demostración</span>
            </div>
            <span className="material-symbols-outlined text-gray-500 text-sm">chevron_right</span>
          </div>

          <div className="p-3.5 glass-card rounded-xl border border-white/5 flex items-center justify-between hover:bg-white/5 cursor-pointer">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-emerald-400">shield</span>
              <span className="text-white font-semibold">Protección Anti-Grabación & Privacidad</span>
            </div>
            <span className="text-emerald-400 font-['JetBrains_Mono'] font-bold text-[10px]">ACTIVADO</span>
          </div>
        </div>
      </div>

      {/* Log out / Switch Account */}
      <div className="space-y-3 pt-2">
        <button
          onClick={() => setCurrentTab('register')}
          className="w-full bg-[#ff4a8d]/15 hover:bg-[#ff4a8d]/25 text-[#ff4a8d] font-['Sora'] font-semibold py-3.5 rounded-2xl border border-[#ff4a8d]/40 transition-all flex items-center justify-center gap-2 text-xs"
        >
          <span className="material-symbols-outlined text-base">person_add</span>
          Crear Nueva Cuenta / Registrarte
        </button>

        <button
          onClick={() => setCurrentTab('age_gate')}
          className="w-full bg-[#1c1b1c] hover:bg-red-500/20 text-red-400 font-['Sora'] font-semibold py-3.5 rounded-2xl border border-red-500/30 transition-all flex items-center justify-center gap-2 text-xs"
        >
          <span className="material-symbols-outlined text-base">logout</span>
          Cerrar Sesión
        </button>
      </div>

      {/* EDIT PROFILE MODAL */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-[#131314] border border-white/10 rounded-3xl w-full max-w-lg p-6 space-y-5 my-8 relative shadow-2xl">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#ff4a8d]">manage_accounts</span>
                <h2 className="font-['Sora'] font-bold text-lg text-white">Editar Mi Perfil</h2>
              </div>
              <button
                onClick={() => setIsEditing(false)}
                className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 font-['Hanken_Grotesk']">
              
              {/* Photo Selector */}
              <div className="space-y-2">
                <label className="font-['JetBrains_Mono'] text-[11px] font-bold text-[#ffb1c4] tracking-wider uppercase block">
                  FOTO DE PERFIL / AVATAR
                </label>

                <div className="flex items-center gap-4">
                  <img
                    src={avatar}
                    alt="Current Avatar"
                    className="w-16 h-16 rounded-full object-cover border-2 border-[#ff4a8d] shadow-lg shrink-0"
                  />

                  <div className="flex-1 space-y-2">
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                      {AVATAR_PRESETS.map((url, idx) => (
                        <img
                          key={idx}
                          src={url}
                          alt={`Preset ${idx}`}
                          onClick={() => setAvatar(url)}
                          className={`w-9 h-9 rounded-full object-cover cursor-pointer border ${
                            avatar === url ? 'border-[#ff4a8d] scale-110 ring-2 ring-[#ff4a8d]/40' : 'border-white/20 opacity-60 hover:opacity-100'
                          }`}
                        />
                      ))}
                    </div>

                    <label className="cursor-pointer text-[11px] text-[#00dbe9] hover:underline flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">upload</span>
                      Subir foto desde archivo
                      <input type="file" accept="image/*" onChange={handleAvatarFile} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Nombre completo */}
              <div className="space-y-1">
                <label className="font-['JetBrains_Mono'] text-[10px] text-gray-400 tracking-wider uppercase font-bold">
                  NOMBRE MOSTRADO
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-[#ff4a8d]"
                />
              </div>

              {/* Username & Email in 2 columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-['JetBrains_Mono'] text-[10px] text-gray-400 tracking-wider uppercase font-bold">
                    USUARIO (@)
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-[#ff4a8d]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-['JetBrains_Mono'] text-[10px] text-gray-400 tracking-wider uppercase font-bold">
                    EMAIL
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-[#ff4a8d]"
                  />
                </div>
              </div>

              {/* Model Specific Fields */}
              {(currentUser.role === 'model' || currentModel) && (
                <div className="p-3.5 bg-white/5 rounded-2xl border border-[#8c0eff]/30 space-y-3 pt-3">
                  <span className="font-['JetBrains_Mono'] text-[10px] text-[#d9b9ff] font-bold tracking-wider uppercase block">
                    ✨ DATOS EXCLUSIVOS DE MODELO
                  </span>

                  <div className="space-y-1">
                    <label className="font-['JetBrains_Mono'] text-[10px] text-gray-400 uppercase font-bold">
                      BIOGRAFÍA / PRESENTACIÓN
                    </label>
                    <textarea
                      rows={2}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Cuéntale a tus fans sobre ti..."
                      className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl p-3 text-white text-xs focus:outline-none focus:border-[#ff4a8d]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-['JetBrains_Mono'] text-[10px] text-gray-400 uppercase font-bold">
                        PAÍS
                      </label>
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="Colombia 🇨🇴"
                        className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-[#ff4a8d]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-['JetBrains_Mono'] text-[10px] text-gray-400 uppercase font-bold">
                        IDIOMAS
                      </label>
                      <input
                        type="text"
                        value={languages}
                        onChange={(e) => setLanguages(e.target.value)}
                        placeholder="Español, Inglés"
                        className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-[#ff4a8d]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-['JetBrains_Mono'] text-[10px] text-gray-400 uppercase font-bold">
                        EDAD
                      </label>
                      <input
                        type="number"
                        min="18"
                        max="80"
                        value={age}
                        onChange={(e) => setAge(Number(e.target.value))}
                        className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-[#ff4a8d]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-['JetBrains_Mono'] text-[10px] text-gray-400 uppercase font-bold">
                        ESTATURA
                      </label>
                      <input
                        type="text"
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        placeholder="1.65m"
                        className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-[#ff4a8d]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-['JetBrains_Mono'] text-[10px] text-gray-400 uppercase font-bold">
                        TARIFA (C/MIN)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={ratePerMin}
                        onChange={(e) => setRatePerMin(Number(e.target.value))}
                        className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-[#ff4a8d]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold text-xs shadow-lg shadow-[#ff4a8d]/30 flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-sm">save</span>
                  Guardar Cambios
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
