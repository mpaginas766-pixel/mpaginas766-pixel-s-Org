import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export const BroadcastStudioView: React.FC = () => {
  const { 
    selectedModel, 
    startLiveStream, 
    endLiveStream, 
    liveViewers, 
    chatMessages, 
    addChatMessage, 
    setCurrentTab,
    currentUser 
  } = useApp();

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const [isLive, setIsLive] = useState(false);
  const [streamTitle, setStreamTitle] = useState('🔥 Noche Neón & Chat Privado VIP');
  const [category, setCategory] = useState('Chat & Baile');
  const [rateCoins, setRateCoins] = useState(150);
  const [streamType, setStreamType] = useState<'public' | 'vip' | 'private'>('public');

  // Media Device States
  const [cameraActive, setCameraActive] = useState(false);
  const [micActive, setMicActive] = useState(true);
  const [filter, setFilter] = useState<'none' | 'neon' | 'pink' | 'warm' | 'noir'>('neon');
  const [earnedCoinsSession, setEarnedCoinsSession] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [hostReply, setHostReply] = useState('');
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [cameraPermissionError, setCameraPermissionError] = useState<string | null>(null);

  // Tip Goal (Meta de Propinas) State
  const [tipGoalTitle, setTipGoalTitle] = useState('🔥 Show Especial VIP al llegar a la meta');
  const [tipGoalTarget, setTipGoalTarget] = useState(500);
  const [tipGoalCoins, setTipGoalCoins] = useState(0);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalReachedBanner, setGoalReachedBanner] = useState(false);

  // Handle webcam request
  const enableWebcam = async () => {
    setCameraPermissionError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: { ideal: 1280 }, height: { ideal: 720 } }, 
          audio: true 
        });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraActive(true);
      } else {
        setCameraPermissionError('Navegador sin soporte de cámara directa. Usando estudio simulado HD.');
      }
    } catch (err) {
      console.warn('Camera access denied or unmounted:', err);
      setCameraPermissionError('Cámara no detectada o permiso denegado. Se activará el modo de Transmisión HD Simulada.');
      setCameraActive(false);
    }
  };

  const stopWebcam = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopWebcam();
    };
  }, []);

  // Helper to add tips
  const addSimulatedTip = (amount: number, senderName: string = 'Seguidor VIP') => {
    setEarnedCoinsSession(prev => prev + amount);
    setTipGoalCoins(prev => {
      const next = prev + amount;
      if (next >= tipGoalTarget && prev < tipGoalTarget) {
        setGoalReachedBanner(true);
      }
      return next;
    });

    // Add chat alert
    addChatMessage({
      senderName: senderName,
      isVip: true,
      gift: true,
      text: `🎁 ¡Envió una propina de ${amount} Monedas para la meta!`
    });
  };

  // Timer & Earnings tick when stream is active
  useEffect(() => {
    if (!isLive) return;

    const timerInterval = setInterval(() => {
      setDurationSeconds(prev => prev + 1);
    }, 1000);

    const coinsInterval = setInterval(() => {
      // Simulate viewers gifting coins during stream
      const randomGiftCoins = Math.random() > 0.6 ? Math.floor(Math.random() * 60) + 15 : 0;
      if (randomGiftCoins > 0) {
        const senders = ['Carlos VIP', 'Diego_King', 'Mateo_Fan', 'Andres_99', 'FanAnonymo'];
        const randomSender = senders[Math.floor(Math.random() * senders.length)];
        addSimulatedTip(randomGiftCoins, randomSender);
      }
    }, 4500);

    return () => {
      clearInterval(timerInterval);
      clearInterval(coinsInterval);
    };
  }, [isLive, tipGoalTarget]);

  const handleStartStream = (e: React.FormEvent) => {
    e.preventDefault();
    startLiveStream(streamTitle, category, rateCoins);
    setIsLive(true);
    setDurationSeconds(0);
    setEarnedCoinsSession(0);
    setTipGoalCoins(0);
    setGoalReachedBanner(false);
    if (!cameraActive) {
      enableWebcam();
    }
  };

  const handleStopStream = () => {
    endLiveStream();
    setIsLive(false);
    stopWebcam();
    setShowSummaryModal(true);
  };

  const handleSendHostReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hostReply.trim()) return;
    addChatMessage({
      senderName: selectedModel?.name || currentUser.name,
      isModel: true,
      text: hostReply
    });
    setHostReply('');
  };

  const formatDuration = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs > 0 ? hrs + ':' : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getFilterCSS = () => {
    switch (filter) {
      case 'neon': return 'hue-rotate-[290deg] saturate-150 contrast-110';
      case 'pink': return 'sepia-[0.3] hue-rotate-[320deg] saturate-200';
      case 'warm': return 'sepia-[0.4] saturate-125 brightness-105';
      case 'noir': return 'grayscale contrast-125';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-20 pb-28 px-3 md:px-8 max-w-6xl mx-auto space-y-6">
      
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel rounded-3xl p-6 border border-[#ff4a8d]/30 bg-gradient-to-r from-[#ff4a8d]/10 via-[#131314] to-black">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#ff4a8d]/20 border border-[#ff4a8d]/50 flex items-center justify-center text-[#ff4a8d] shadow-lg shadow-[#ff4a8d]/20">
            <span className="material-symbols-outlined text-2xl animate-pulse">videocam</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-['Sora'] font-bold text-xl text-white">Estudio de Transmisión en Vivo</h1>
              <span className="px-2 py-0.5 rounded bg-[#00dbe9]/20 text-[#00dbe9] font-['JetBrains_Mono'] text-[10px] font-bold border border-[#00dbe9]/40">
                CAM STUDIO PRO
              </span>
            </div>
            <p className="text-xs text-gray-300 font-['Hanken_Grotesk']">
              Transmite en tiempo real para miles de espectadores, recibe propinas y realiza salas privadas 1-a-1.
            </p>
          </div>
        </div>

        {/* Quick Stream Status Badge */}
        {isLive && (
          <div className="flex items-center gap-3 bg-red-600/20 border border-red-500/50 px-4 py-2 rounded-2xl">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
            <div className="font-['JetBrains_Mono'] text-xs">
              <span className="text-red-400 font-bold block uppercase">EN VIVO VIGENTE</span>
              <span className="text-white font-bold">{formatDuration(durationSeconds)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Studio Grid (Video Feed + Control Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Video Broadcast Viewport (2 Cols on lg) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative rounded-3xl overflow-hidden bg-black border border-white/10 shadow-2xl aspect-video w-full flex items-center justify-center group">
            
            {/* Real Webcam Stream Video Element */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${getFilterCSS()} ${cameraActive ? 'block' : 'hidden'}`}
            />

            {/* Simulated Stream Image (Fallback if camera is off or disabled) */}
            {!cameraActive && (
              <div className="absolute inset-0 w-full h-full">
                <img
                  src={selectedModel?.coverImage || selectedModel?.avatar || currentUser.avatar}
                  alt={selectedModel?.name || currentUser.name}
                  className={`w-full h-full object-cover ${getFilterCSS()} ${isLive ? 'opacity-90' : 'opacity-40'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/60"></div>
              </div>
            )}

            {/* Anti-Screen Record Dynamic Overlay Watermark */}
            <div className="absolute top-1/2 left-1/4 text-[10px] font-['JetBrains_Mono'] text-white/20 select-none pointer-events-none rotate-[-12deg] tracking-widest bg-black/40 px-3 py-1 rounded">
              ESTUDIO EN VIVO PROTEGIDO • HOST: {selectedModel?.username || currentUser.username} • CANDDYSEX
            </div>

            {/* Live Tip Goal Video HUD Overlay */}
            <div className="absolute top-16 left-4 right-4 z-20 pointer-events-none">
              <div className="bg-black/80 backdrop-blur-xl border border-amber-500/50 rounded-2xl p-2.5 shadow-[0_8px_30px_rgba(245,158,11,0.25)] flex flex-col gap-1.5 max-w-md mx-auto pointer-events-auto">
                <div className="flex items-center justify-between text-[11px] font-['Sora'] font-bold text-white">
                  <span className="flex items-center gap-1.5 text-amber-300 truncate max-w-[230px]">
                    <span className="material-symbols-outlined text-sm text-amber-400 animate-bounce shrink-0">savings</span>
                    <span className="truncate">{tipGoalTitle}</span>
                  </span>
                  <span className="font-['JetBrains_Mono'] text-amber-200 shrink-0 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/30">
                    {tipGoalCoins} / {tipGoalTarget} C ({Math.min(100, Math.round((tipGoalCoins / tipGoalTarget) * 100))}%)
                  </span>
                </div>

                <div className="w-full h-3 bg-black/60 rounded-full overflow-hidden p-0.5 border border-amber-500/30 relative">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 via-[#ff4a8d] to-[#00dbe9] rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(255,74,141,0.8)]"
                    style={{ width: `${Math.min(100, (tipGoalCoins / tipGoalTarget) * 100)}%` }}
                  ></div>
                </div>

                {tipGoalCoins >= tipGoalTarget && (
                  <div className="text-center font-['Sora'] text-[10px] font-extrabold text-emerald-300 animate-pulse bg-emerald-500/20 rounded-lg py-0.5 border border-emerald-500/40 flex items-center justify-center gap-1">
                    <span>🎉</span>
                    <span>¡META DE PROPINAS CUMPLIDA!</span>
                  </div>
                )}
              </div>
            </div>

            {/* Top Bar Overlay inside Video */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                <span className={`w-2.5 h-2.5 rounded-full ${isLive ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`}></span>
                <span className="font-['JetBrains_Mono'] font-bold text-xs text-white">
                  {isLive ? 'EN VIVO' : 'EN ESPERA'}
                </span>
                {isLive && (
                  <span className="text-gray-300 font-['JetBrains_Mono'] text-xs pl-2 border-l border-white/20">
                    {formatDuration(durationSeconds)}
                  </span>
                )}
              </div>

              {isLive && (
                <div className="flex items-center gap-3">
                  <div className="bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-1.5 text-xs font-['JetBrains_Mono'] text-emerald-400 font-bold">
                    <span className="material-symbols-outlined text-sm">visibility</span>
                    <span>{(liveViewers/1000).toFixed(1)}k</span>
                  </div>
                  <div className="bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#d9b9ff]/40 flex items-center gap-1.5 text-xs font-['JetBrains_Mono'] text-[#d9b9ff] font-bold">
                    <span>+{earnedCoinsSession} C</span>
                  </div>
                </div>
              )}
            </div>

            {/* Camera off message overlay when stream is offline */}
            {!isLive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-4 z-10 bg-black/60 backdrop-blur-sm">
                <div className="w-16 h-16 rounded-full bg-[#ff4a8d]/20 border border-[#ff4a8d] flex items-center justify-center text-[#ff4a8d]">
                  <span className="material-symbols-outlined text-3xl">videocam_off</span>
                </div>
                <div className="max-w-md space-y-1">
                  <h3 className="font-['Sora'] font-bold text-lg text-white">Transmisión Detenida</h3>
                  <p className="text-xs text-gray-300">
                    Configura tu título y haz clic en "Iniciar Transmisión en Vivo" para salir al aire.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={enableWebcam}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-['Sora'] text-xs font-bold border border-white/20 flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">photo_camera</span>
                  {cameraActive ? '✓ Cámara Probada' : 'Probar Cámara Web Directa'}
                </button>
              </div>
            )}

            {/* Bottom Live Media Controls Bar */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (cameraActive) stopWebcam();
                    else enableWebcam();
                  }}
                  className={`w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center border transition-all ${
                    cameraActive 
                      ? 'bg-emerald-500/30 text-emerald-400 border-emerald-500/50' 
                      : 'bg-black/70 text-gray-400 border-white/10 hover:text-white'
                  }`}
                  title={cameraActive ? 'Desactivar Cámara' : 'Activar Cámara Directa'}
                >
                  <span className="material-symbols-outlined text-lg">
                    {cameraActive ? 'videocam' : 'videocam_off'}
                  </span>
                </button>

                <button
                  onClick={() => setMicActive(!micActive)}
                  className={`w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center border transition-all ${
                    micActive 
                      ? 'bg-emerald-500/30 text-emerald-400 border-emerald-500/50' 
                      : 'bg-red-500/30 text-red-400 border-red-500/50'
                  }`}
                  title={micActive ? 'Silenciar Micrófono' : 'Activar Micrófono'}
                >
                  <span className="material-symbols-outlined text-lg">
                    {micActive ? 'mic' : 'mic_off'}
                  </span>
                </button>

                {/* Filter Selector Menu */}
                <div className="relative group">
                  <button className="px-3 py-2 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-white font-['JetBrains_Mono'] text-xs flex items-center gap-1.5 hover:border-[#ff4a8d]">
                    <span className="material-symbols-outlined text-sm text-[#ff4a8d]">auto_fix_high</span>
                    <span className="capitalize">{filter}</span>
                  </button>
                  <div className="absolute left-0 bottom-full mb-2 w-36 glass-panel rounded-xl p-2 hidden group-hover:block z-30 border border-white/10 space-y-1">
                    {(['none', 'neon', 'pink', 'warm', 'noir'] as const).map(f => (
                      <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`w-full text-left px-2.5 py-1 rounded text-xs capitalize ${filter === f ? 'bg-[#ff4a8d] text-white font-bold' : 'text-gray-300 hover:bg-white/10'}`}
                      >
                        Filtro {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {isLive && (
                <button
                  onClick={handleStopStream}
                  className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white font-['Sora'] font-bold text-xs shadow-lg shadow-red-600/30 flex items-center gap-1.5 transition-all active:scale-95"
                >
                  <span className="material-symbols-outlined text-sm">stop_circle</span>
                  Finalizar Transmisión
                </button>
              )}
            </div>
          </div>

          {/* Camera Permission Warning Banner */}
          {cameraPermissionError && (
            <div className="glass-card p-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">info</span>
                <span>{cameraPermissionError}</span>
              </div>
              <button
                onClick={enableWebcam}
                className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 font-['JetBrains_Mono'] font-bold text-[10px]"
              >
                Reintentar
              </button>
            </div>
          )}

          {/* TIP GOAL WIDGET (META DE PROPINAS) CONTROL PANEL */}
          <div className="glass-panel rounded-3xl p-5 border border-amber-500/30 bg-gradient-to-br from-[#18121e] via-[#131314] to-black space-y-4 relative overflow-hidden shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <span className="material-symbols-outlined text-lg">savings</span>
                </div>
                <div>
                  <h3 className="font-['Sora'] font-bold text-sm text-white flex items-center gap-1.5">
                    Meta de Propinas
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 font-['JetBrains_Mono'] px-2 py-0.5 rounded-full border border-amber-500/30">
                      WIDGET EN VIVO
                    </span>
                  </h3>
                  <p className="text-[11px] text-gray-400 font-['Hanken_Grotesk']">
                    Visualiza y configura la barra de donaciones durante la transmisión.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditingGoal(!isEditingGoal)}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white font-['Sora'] text-xs font-semibold border border-white/10 transition-colors flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">
                  {isEditingGoal ? 'check' : 'edit'}
                </span>
                <span>{isEditingGoal ? 'Guardar' : 'Configurar'}</span>
              </button>
            </div>

            {/* Editable Configuration Mode */}
            {isEditingGoal ? (
              <div className="space-y-3 bg-black/40 p-4 rounded-2xl border border-white/10 text-xs font-['Hanken_Grotesk']">
                <div>
                  <label className="block text-gray-300 font-bold mb-1">Título u Objetivo de la Meta</label>
                  <input
                    type="text"
                    value={tipGoalTitle}
                    onChange={(e) => setTipGoalTitle(e.target.value)}
                    placeholder="Ej: 🔥 Baile Sensual al llegar a 500 Monedas"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-300 font-bold mb-1">Monto Objetivo (Monedas)</label>
                    <input
                      type="number"
                      min="50"
                      max="10000"
                      step="50"
                      value={tipGoalTarget}
                      onChange={(e) => setTipGoalTarget(Math.max(50, Number(e.target.value)))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white font-['JetBrains_Mono'] font-bold focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 font-bold mb-1">Preajustes Rápidos</label>
                    <div className="flex gap-1.5">
                      {[250, 500, 1000, 2500].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setTipGoalTarget(amt)}
                          className={`flex-1 py-1.5 rounded-xl text-[10px] font-['JetBrains_Mono'] font-bold border transition-colors ${
                            tipGoalTarget === amt
                              ? 'bg-amber-500/30 text-amber-300 border-amber-500/60'
                              : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
                          }`}
                        >
                          {amt} C
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Live Progress Bar Visual Display */
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-['Sora'] font-bold text-xs text-amber-200 truncate max-w-[220px]">
                    {tipGoalTitle}
                  </span>
                  <span className="font-['JetBrains_Mono'] text-xs font-bold text-white bg-black/50 px-2.5 py-1 rounded-full border border-white/10 shrink-0">
                    {tipGoalCoins} / {tipGoalTarget} C ({Math.min(100, Math.round((tipGoalCoins / tipGoalTarget) * 100))}%)
                  </span>
                </div>

                {/* Visual Progress Bar */}
                <div className="w-full h-4 bg-black/60 rounded-full p-0.5 border border-amber-500/40 relative overflow-hidden shadow-inner">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 via-[#ff4a8d] to-[#00dbe9] rounded-full transition-all duration-500 shadow-[0_0_15px_rgba(255,74,141,0.9)]"
                    style={{ width: `${Math.min(100, (tipGoalCoins / tipGoalTarget) * 100)}%` }}
                  ></div>
                </div>

                {/* Simulation Control Triggers for Testing Tips */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5 overflow-x-auto">
                    <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400 shrink-0">Simular Propinas:</span>
                    {[
                      { label: '+25 C', amt: 25 },
                      { label: '+50 C', amt: 50 },
                      { label: '+100 C', amt: 100 },
                      { label: '+250 C', amt: 250 }
                    ].map((btn) => (
                      <button
                        key={btn.label}
                        type="button"
                        onClick={() => addSimulatedTip(btn.amt)}
                        className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-['JetBrains_Mono'] font-bold text-[10px] border border-amber-500/40 transition-all active:scale-95 shrink-0"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setTipGoalCoins(0);
                      setGoalReachedBanner(false);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white font-['JetBrains_Mono'] text-[10px] transition-colors shrink-0"
                    title="Reiniciar progreso de la meta"
                  >
                    Reiniciar
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Setup Form (When Offline) */}
          {!isLive && (
            <form onSubmit={handleStartStream} className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4 bg-[#131314]">
              <h3 className="font-['Sora'] font-bold text-base text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-[#ff4a8d]">tune</span>
                Configuración del Show en Vivo
              </h3>

              <div className="space-y-3 font-['Hanken_Grotesk'] text-xs">
                <div>
                  <label className="block text-gray-300 font-bold mb-1">Título de la Transmisión</label>
                  <input
                    type="text"
                    value={streamTitle}
                    onChange={(e) => setStreamTitle(e.target.value)}
                    placeholder="Ej: 🔥 Noche Neón & Chat Privado VIP"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#ff4a8d]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-300 font-bold mb-1">Categoría del Show</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-[#1c1b1c] border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#ff4a8d]"
                    >
                      <option value="Chat & Baile">Chat & Baile</option>
                      <option value="Show VIP Neón">Show VIP Neón</option>
                      <option value="Cosplay & Temático">Cosplay & Temático</option>
                      <option value="ASMR & Relajación">ASMR & Relajación</option>
                      <option value="Privado Exclusivo">Privado Exclusivo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-300 font-bold mb-1">Tarifa por Minuto (Privado)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="50"
                        max="2000"
                        step="10"
                        value={rateCoins}
                        onChange={(e) => setRateCoins(Number(e.target.value))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white font-['JetBrains_Mono'] font-bold focus:outline-none focus:border-[#ff4a8d]"
                      />
                      <span className="text-[#d9b9ff] font-['JetBrains_Mono'] font-bold">C/min</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 font-bold mb-1">Modalidad de Acceso</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setStreamType('public')}
                      className={`p-2.5 rounded-xl border text-center transition-all ${streamType === 'public' ? 'bg-[#ff4a8d]/20 border-[#ff4a8d] text-white font-bold' : 'border-white/10 text-gray-400 hover:bg-white/5'}`}
                    >
                      Público Libre
                    </button>
                    <button
                      type="button"
                      onClick={() => setStreamType('vip')}
                      className={`p-2.5 rounded-xl border text-center transition-all ${streamType === 'vip' ? 'bg-amber-500/20 border-amber-400 text-yellow-300 font-bold' : 'border-white/10 text-gray-400 hover:bg-white/5'}`}
                    >
                      👑 Solo VIP
                    </button>
                    <button
                      type="button"
                      onClick={() => setStreamType('private')}
                      className={`p-2.5 rounded-xl border text-center transition-all ${streamType === 'private' ? 'bg-[#00dbe9]/20 border-[#00dbe9] text-[#00dbe9] font-bold' : 'border-white/10 text-gray-400 hover:bg-white/5'}`}
                    >
                      🔒 1-a-1 Privado
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-[#ff4a8d] via-[#8c0eff] to-[#00dbe9] hover:opacity-95 text-white font-['Sora'] font-extrabold py-4 rounded-2xl text-sm shadow-xl shadow-[#ff4a8d]/30 flex items-center justify-center gap-2 transition-all active:scale-98"
              >
                <span className="material-symbols-outlined text-xl animate-pulse">sensors</span>
                INICIAR TRANSMISIÓN EN VIVO AHORA
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Live Chat & Interactivity Panel */}
        <div className="glass-panel rounded-3xl p-5 border border-white/10 flex flex-col h-[520px] bg-[#131314]">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
            <h3 className="font-['Sora'] font-bold text-sm text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-xs text-[#00dbe9]">chat</span>
              Chat en Vivo con Espectadores
            </h3>
            <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400">
              {chatMessages.length} Mensajes
            </span>
          </div>

          {/* Message List */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs font-['Hanken_Grotesk']">
            {chatMessages.map((msg) => (
              <div 
                key={msg.id}
                className={`p-2.5 rounded-xl border ${
                  msg.isModel 
                    ? 'bg-[#ff4a8d]/10 border-[#ff4a8d]/30 text-[#ffb1c4]' 
                    : msg.gift 
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' 
                    : 'bg-white/5 border-white/5 text-gray-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <span className={`font-bold flex items-center gap-1 ${msg.isModel ? 'text-[#ff4a8d]' : msg.isVip ? 'text-yellow-300' : 'text-white'}`}>
                    {msg.senderName}
                    {msg.isVip && <span className="material-symbols-outlined text-xs text-yellow-400">verified</span>}
                    {msg.isModel && <span className="text-[10px] bg-[#ff4a8d] text-white px-1 rounded">HOST</span>}
                  </span>
                  <span className="text-[10px] text-gray-500 font-['JetBrains_Mono']">{msg.timestamp}</span>
                </div>
                <p className="leading-relaxed">{msg.text}</p>
              </div>
            ))}
          </div>

          {/* Host Chat Input Form */}
          <form onSubmit={handleSendHostReply} className="pt-3 border-t border-white/10 flex gap-2">
            <input
              type="text"
              value={hostReply}
              onChange={(e) => setHostReply(e.target.value)}
              placeholder="Responder a tus fans en vivo..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ff4a8d]"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white rounded-xl text-xs font-bold transition-all"
            >
              <span className="material-symbols-outlined text-sm">send</span>
            </button>
          </form>
        </div>

      </div>

      {/* Stream End Summary Modal */}
      {showSummaryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md glass-panel rounded-3xl p-6 border border-white/10 space-y-5 bg-[#131314] text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center border border-emerald-500/40">
              <span className="material-symbols-outlined text-3xl">check_circle</span>
            </div>
            <div className="space-y-1">
              <h3 className="font-['Sora'] font-bold text-xl text-white">Transmisión Finalizada</h3>
              <p className="text-xs text-gray-300 font-['Hanken_Grotesk']">
                Resumen de rendimiento de tu show en vivo
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 font-['Sora'] text-left">
              <div className="glass-card p-3 rounded-2xl border border-white/10">
                <span className="block text-[10px] font-['JetBrains_Mono'] text-gray-400">DURACIÓN</span>
                <span className="font-bold text-lg text-white">{formatDuration(durationSeconds)}</span>
              </div>
              <div className="glass-card p-3 rounded-2xl border border-white/10">
                <span className="block text-[10px] font-['JetBrains_Mono'] text-gray-400">GANANCIAS</span>
                <span className="font-bold text-lg text-[#d9b9ff]">+{earnedCoinsSession} C</span>
              </div>
              <div className="glass-card p-3 rounded-2xl border border-white/10">
                <span className="block text-[10px] font-['JetBrains_Mono'] text-gray-400">PICO ESPECTADORES</span>
                <span className="font-bold text-lg text-white">{(liveViewers/1000).toFixed(1)}k</span>
              </div>
              <div className="glass-card p-3 rounded-2xl border border-white/10">
                <span className="block text-[10px] font-['JetBrains_Mono'] text-gray-400">NUEVOS FANS</span>
                <span className="font-bold text-lg text-emerald-400">+142</span>
              </div>
            </div>

            <button
              onClick={() => setShowSummaryModal(false)}
              className="w-full bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold py-3 rounded-xl text-xs transition-all"
            >
              Volver al Panel de Control
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
