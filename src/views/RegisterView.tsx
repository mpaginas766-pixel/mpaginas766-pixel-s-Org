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

export const RegisterView: React.FC = () => {
  const { setCurrentTab, registerUser, loginUser } = useApp();
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [selectedType, setSelectedType] = useState<'user' | 'model'>('user');
  
  // Registration Form Fields
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(AVATAR_PRESETS[0]);
  const [customAvatarInput, setCustomAvatarInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);

  // Login Form Fields
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!ageConfirmed) {
      setAuthError('Debes confirmar que tienes más de 18 años para continuar.');
      return;
    }

    if (!username.trim() || !email.trim() || !password.trim()) {
      setAuthError('Por favor completa todos los campos requeridos.');
      return;
    }

    const finalAvatar = customAvatarInput.trim() || avatar;

    registerUser({
      name: name.trim() || username.trim(),
      username: username.trim(),
      email: email.trim(),
      role: selectedType,
      avatar: finalAvatar
    });

    if (selectedType === 'model') {
      setCurrentTab('model_dashboard');
    } else {
      setCurrentTab('explore');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!loginIdentifier.trim()) {
      setAuthError('Ingresa tu email o nombre de usuario.');
      return;
    }

    const success = loginUser(loginIdentifier);
    if (success) {
      setCurrentTab('explore');
    } else {
      // Create user automatically if login wasn't found so user is never stuck!
      registerUser({
        name: loginIdentifier.split('@')[0],
        username: loginIdentifier.includes('@') ? loginIdentifier.split('@')[0] : loginIdentifier,
        email: loginIdentifier.includes('@') ? loginIdentifier : `${loginIdentifier}@canddysex.com`,
        role: 'user'
      });
      setCurrentTab('explore');
    }
  };

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAvatar(url);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#000000] text-[#e5e2e3] flex flex-col items-center justify-center p-4 pt-20 pb-28">
      {/* Background Ambient Blur */}
      <div className="absolute top-1/4 -right-20 w-80 h-80 bg-[#ff4a8d]/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-1/4 -left-20 w-80 h-80 bg-[#8c0eff]/10 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-md space-y-6 z-10">
        
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <button 
            onClick={() => setCurrentTab('age_gate')}
            className="text-[#ffb1c4] p-1.5 hover:bg-white/10 rounded-full transition-all flex items-center gap-1 text-xs"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>Inicio</span>
          </button>
          
          <h1 className="font-['Sora'] font-black text-2xl tracking-tighter text-[#ff4a8d]">
            CANDDYSEX
          </h1>
          
          <div className="w-8"></div>
        </div>

        {/* Mode Switcher Tabs (Registrarse vs Iniciar Sesión) */}
        <div className="grid grid-cols-2 p-1 bg-white/5 rounded-2xl border border-white/10 text-xs font-['Sora'] font-bold">
          <button
            onClick={() => { setMode('register'); setAuthError(null); }}
            className={`py-3 rounded-xl transition-all ${
              mode === 'register' ? 'bg-[#ff4a8d] text-white shadow-lg shadow-[#ff4a8d]/30' : 'text-gray-400 hover:text-white'
            }`}
          >
            Crear Nueva Cuenta
          </button>
          <button
            onClick={() => { setMode('login'); setAuthError(null); }}
            className={`py-3 rounded-xl transition-all ${
              mode === 'login' ? 'bg-[#ff4a8d] text-white shadow-lg shadow-[#ff4a8d]/30' : 'text-gray-400 hover:text-white'
            }`}
          >
            Iniciar Sesión
          </button>
        </div>

        {/* Error Notification Alert */}
        {authError && (
          <div className="p-3.5 bg-red-500/20 border border-red-500/50 rounded-xl text-red-300 text-xs font-['Hanken_Grotesk'] text-center flex items-center justify-center gap-2 animate-fade-in">
            <span className="material-symbols-outlined text-sm">warning</span>
            <span>{authError}</span>
          </div>
        )}

        {/* FORM 1: REGISTRARSE */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4 font-['Hanken_Grotesk']">
            
            {/* Account Type Selector */}
            <div className="space-y-1">
              <label className="font-['JetBrains_Mono'] text-[11px] font-bold text-[#ffb1c4]/80 tracking-wider uppercase">
                TIPO DE PERFIL
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedType('user')}
                  className={`p-3.5 rounded-xl glass-panel border flex items-center gap-3 transition-all ${
                    selectedType === 'user' 
                      ? 'border-[#ff4a8d] bg-[#ff4a8d]/15 ring-1 ring-[#ff4a8d]/50' 
                      : 'border-white/5 hover:bg-white/5'
                  }`}
                >
                  <span className={`material-symbols-outlined ${selectedType === 'user' ? 'text-[#ff4a8d]' : 'text-gray-400'}`}>
                    person
                  </span>
                  <div className="text-left">
                    <p className="font-['Sora'] font-bold text-xs text-white">Fan / Usuario</p>
                    <p className="text-[10px] text-gray-400">Ver y chatear</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedType('model')}
                  className={`p-3.5 rounded-xl glass-panel border flex items-center gap-3 transition-all ${
                    selectedType === 'model' 
                      ? 'border-[#d9b9ff] bg-[#8c0eff]/20 ring-1 ring-[#8c0eff]/50' 
                      : 'border-white/5 hover:bg-white/5'
                  }`}
                >
                  <span className={`material-symbols-outlined ${selectedType === 'model' ? 'text-[#d9b9ff]' : 'text-gray-400'}`}>
                    videocam
                  </span>
                  <div className="text-left">
                    <p className="font-['Sora'] font-bold text-xs text-white">Modelo / Creadora</p>
                    <p className="text-[10px] text-gray-400">Transmitir y ganar</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Avatar Selector */}
            <div className="space-y-2">
              <label className="font-['JetBrains_Mono'] text-[11px] font-bold text-[#ffb1c4]/80 tracking-wider uppercase">
                ELIGE TU FOTO DE PERFIL / AVATAR
              </label>
              <div className="flex items-center gap-3">
                <div className="relative group shrink-0">
                  <img
                    src={customAvatarInput.trim() || avatar}
                    alt="Preview Avatar"
                    className="w-14 h-14 rounded-full object-cover border-2 border-[#ff4a8d] shadow-lg"
                  />
                  <label className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                    <span className="material-symbols-outlined text-white text-sm">photo_camera</span>
                    <input type="file" accept="image/*" onChange={handleAvatarFile} className="hidden" />
                  </label>
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {AVATAR_PRESETS.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt={`Preset ${idx}`}
                        onClick={() => { setAvatar(url); setCustomAvatarInput(''); }}
                        className={`w-9 h-9 rounded-full object-cover cursor-pointer border ${
                          avatar === url && !customAvatarInput ? 'border-[#ff4a8d] scale-110 ring-2 ring-[#ff4a8d]/40' : 'border-white/20 opacity-60 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>

                  <label className="cursor-pointer text-[11px] text-[#00dbe9] hover:underline flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">upload</span>
                    Subir foto desde tu dispositivo
                    <input type="file" accept="image/*" onChange={handleAvatarFile} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            {/* Nombre Completo */}
            <div className="space-y-1">
              <label className="font-['JetBrains_Mono'] text-[11px] font-bold text-[#ffb1c4]/80 tracking-wider uppercase">
                NOMBRE COMPLETO / MOSTRADO
              </label>
              <div className="relative flex items-center glass-panel rounded-xl border border-white/10">
                <span className="material-symbols-outlined absolute left-4 text-gray-500">badge</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Sofía Morales"
                  className="w-full bg-transparent border-none py-3 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#ff4a8d] rounded-xl text-xs"
                />
              </div>
            </div>

            {/* Nombre de Usuario */}
            <div className="space-y-1">
              <label className="font-['JetBrains_Mono'] text-[11px] font-bold text-[#ffb1c4]/80 tracking-wider uppercase">
                USUARIO (@USERNAME)
              </label>
              <div className="relative flex items-center glass-panel rounded-xl border border-white/10">
                <span className="material-symbols-outlined absolute left-4 text-gray-500">alternate_email</span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="sofia_vip"
                  className="w-full bg-transparent border-none py-3 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#ff4a8d] rounded-xl text-xs"
                />
              </div>
            </div>

            {/* Email input */}
            <div className="space-y-1">
              <label className="font-['JetBrains_Mono'] text-[11px] font-bold text-[#ffb1c4]/80 tracking-wider uppercase">
                CORREO ELECTRÓNICO
              </label>
              <div className="relative flex items-center glass-panel rounded-xl border border-white/10">
                <span className="material-symbols-outlined absolute left-4 text-gray-500">mail</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  className="w-full bg-transparent border-none py-3 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#ff4a8d] rounded-xl text-xs"
                />
              </div>
            </div>

            {/* Password input */}
            <div className="space-y-1">
              <label className="font-['JetBrains_Mono'] text-[11px] font-bold text-[#ffb1c4]/80 tracking-wider uppercase">
                CONTRASEÑA
              </label>
              <div className="relative flex items-center glass-panel rounded-xl border border-white/10">
                <span className="material-symbols-outlined absolute left-4 text-gray-500">lock</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent border-none py-3 pl-12 pr-12 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#ff4a8d] rounded-xl text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-gray-500 hover:text-[#ffb1c4]"
                >
                  <span className="material-symbols-outlined text-base">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Age Checkbox */}
            <div className="flex items-center gap-3 p-3 glass-panel rounded-xl border border-white/10">
              <input
                type="checkbox"
                id="age_check"
                checked={ageConfirmed}
                onChange={(e) => setAgeConfirmed(e.target.checked)}
                className="w-4 h-4 accent-[#ff4a8d] rounded cursor-pointer"
              />
              <label htmlFor="age_check" className="text-xs text-gray-300 leading-tight cursor-pointer">
                Soy mayor de 18 años y acepto las normas de privacidad.
              </label>
            </div>

            {/* Submit Register */}
            <button
              type="submit"
              className="w-full bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold py-3.5 rounded-xl active:scale-[0.98] transition-all shadow-lg shadow-[#ff4a8d]/30 text-sm flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base">person_add</span>
              Crear Cuenta e Ingresar
            </button>
          </form>
        )}

        {/* FORM 2: INICIAR SESIÓN */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4 font-['Hanken_Grotesk']">
            <div className="space-y-1">
              <label className="font-['JetBrains_Mono'] text-[11px] font-bold text-[#ffb1c4]/80 tracking-wider uppercase">
                EMAIL O USERNAME
              </label>
              <div className="relative flex items-center glass-panel rounded-xl border border-white/10">
                <span className="material-symbols-outlined absolute left-4 text-gray-500">person</span>
                <input
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="tu@email.com o @usuario"
                  className="w-full bg-transparent border-none py-3.5 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#ff4a8d] rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-['JetBrains_Mono'] text-[11px] font-bold text-[#ffb1c4]/80 tracking-wider uppercase">
                CONTRASEÑA
              </label>
              <div className="relative flex items-center glass-panel rounded-xl border border-white/10">
                <span className="material-symbols-outlined absolute left-4 text-gray-500">lock</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent border-none py-3.5 pl-12 pr-12 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#ff4a8d] rounded-xl text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-gray-500 hover:text-[#ffb1c4]"
                >
                  <span className="material-symbols-outlined text-base">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold py-3.5 rounded-xl active:scale-[0.98] transition-all shadow-lg shadow-[#ff4a8d]/30 text-sm flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base">login</span>
              Iniciar Sesión
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

