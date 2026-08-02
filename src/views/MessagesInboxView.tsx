import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { ModelProfile, UserRole } from '../types';
import { playVoiceNoteAudio, stopVoiceNoteAudio } from '../utils/audioPlayer';
import { moderateChatMessage } from '../utils/contentFilter';

export interface VoiceMessage {
  id: string;
  sender: 'user' | 'model' | 'system';
  type: 'text' | 'voice_note' | 'locked_media' | 'tip';
  text?: string;
  audioDuration?: string;
  audioUrl?: string;
  mediaUrl?: string;
  price?: number;
  unlocked?: boolean;
  time: string;
}

export interface FloatingNotification {
  id: string;
  senderName: string;
  senderUsername: string;
  senderAvatar: string;
  isVip?: boolean;
  messageText: string;
  timestamp: string;
  convId: string;
  giftCoins?: number;
}

export interface Conversation {
  id: string;
  participantName: string;
  participantUsername: string;
  participantAvatar: string;
  isOnline: boolean;
  isVip: boolean;
  isArchived?: boolean;
  role: 'fan' | 'model';
  lastMessage: string;
  lastTime: string;
  unreadCount: number;
  totalCoinsSpent?: number;
  messages: VoiceMessage[];
}

export const MessagesInboxView: React.FC = () => {
  const { currentUser, selectedModel, setSelectedModel, sendTip, setCurrentTab, setViewingModelProfile } = useApp();

  // Initial Conversations List
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const { models } = useApp();

  // Sync conversations with real registered models
  useEffect(() => {
    if (models.length > 0) {
      setConversations(prev => {
        const existingIds = new Set(prev.map(c => c.id));
        const newConvs = models
          .filter(m => !existingIds.has(`conv_${m.id}`))
          .map(m => ({
            id: `conv_${m.id}`,
            participantName: m.name,
            participantUsername: `@${m.username}`,
            participantAvatar: m.avatar,
            isOnline: m.isLive,
            isVip: true,
            role: 'model' as const,
            lastMessage: `¡Hola! Soy ${m.name}. Hablemos en privado ✨`,
            lastTime: 'Ahora',
            unreadCount: 0,
            totalCoinsSpent: 0,
            messages: [
              {
                id: `m_init_${m.id}`,
                sender: 'model' as const,
                type: 'text' as const,
                text: `¡Hola! Gracias por escribirme. Soy ${m.name}, ¿cómo estás? 😊`,
                time: 'Ahora'
              }
            ]
          }));
        return [...prev, ...newConvs];
      });
    } else {
      setConversations([]);
    }
  }, [models]);

  useEffect(() => {
    if (selectedModel) {
      const convId = `conv_${selectedModel.id}`;
      setConversations(prev => {
        if (!prev.some(c => c.id === convId)) {
          const newConv: Conversation = {
            id: convId,
            participantName: selectedModel.name,
            participantUsername: `@${selectedModel.username}`,
            participantAvatar: selectedModel.avatar,
            isOnline: selectedModel.isLive,
            isVip: true,
            role: 'model',
            lastMessage: `¡Hola! Soy ${selectedModel.name}. Hablemos en privado ✨`,
            lastTime: 'Ahora',
            unreadCount: 0,
            totalCoinsSpent: 0,
            messages: [
              {
                id: `m_init_${selectedModel.id}`,
                sender: 'model',
                type: 'text',
                text: `¡Hola! Gracias por escribirme. Soy ${selectedModel.name}, ¿cómo estás? 😊`,
                time: 'Ahora'
              }
            ]
          };
          return [newConv, ...prev];
        }
        return prev;
      });
      setActiveConvId(convId);
    }
  }, [selectedModel]);

  const [activeConvId, setActiveConvId] = useState<string>('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'vip' | 'archived' | 'voice'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Toggle Archive Conversation
  const toggleArchiveConv = (convId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setConversations(prev => prev.map(c => {
      if (c.id === convId) {
        return { ...c, isArchived: !c.isArchived };
      }
      return c;
    }));
  };
  
  // Chat Input State
  const [inputMsg, setInputMsg] = useState('');
  const [moderationWarning, setModerationWarning] = useState<string | null>(null);

  // Voice Note Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recordingTimerRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [lastRecordedBlobUrl, setLastRecordedBlobUrl] = useState<string | null>(null);

  // Audio Playback State
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Floating Notifications System State
  const [notifications, setNotifications] = useState<FloatingNotification[]>([]);
  const [autoSimulate, setAutoSimulate] = useState<boolean>(false);

  // Trigger simulated follower DM with floating toast alert
  const triggerFollowerDM = (customMessage?: string) => {
    const sampleFollowers = [
      {
        name: 'Carlos VIP',
        username: '@carlos_fan_vip',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        isVip: true,
        role: 'fan' as const,
        texts: [
          '¡Hola! Te acabo de enviar un regalo exclusivo de 100 Monedas 💖',
          '🎙️ Nota de voz de seguidor VIP (0:18)',
          '¿Cuándo harás tu próximo show privado en vivo? 🔥',
          'Hola hermosa, me encantó tu última foto en la galería.'
        ]
      },
      {
        name: 'Diego Rey',
        username: '@diego_king',
        avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80',
        isVip: true,
        role: 'fan' as const,
        texts: [
          '⭐ ¡Suscripción VIP renovada con éxito!',
          'Te envié una nota de voz privada 🎙️',
          'Te dejé 250 Monedas de propina por tu último en vivo.'
        ]
      },
      {
        name: 'Mateo B.',
        username: '@mateo_99',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
        isVip: false,
        role: 'fan' as const,
        texts: [
          '¡Hola! ¿A qué hora transmites hoy por la noche?',
          'Acabo de recargar monedas para chatear contigo.'
        ]
      },
      {
        name: 'Andrés Fan',
        username: '@andres_fan',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
        isVip: true,
        role: 'fan' as const,
        texts: [
          '¡Eres la creadora número 1! Saludos desde Colombia 🇨🇴',
          '🎙️ Nota de voz (0:25)'
        ]
      }
    ];

    const follower = sampleFollowers[Math.floor(Math.random() * sampleFollowers.length)];
    const msgText = customMessage || follower.texts[Math.floor(Math.random() * follower.texts.length)];
    const convId = `conv_${follower.username.replace('@', '')}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const isAudio = msgText.includes('🎙️');

    // Add message to conversation state
    setConversations(prev => {
      const existing = prev.find(c => c.id === convId);
      const newMsg: VoiceMessage = {
        id: `msg_f_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
        sender: 'user', // follower
        type: isAudio ? 'voice_note' : 'text',
        text: msgText,
        audioDuration: isAudio ? '0:20' : undefined,
        time: nowTime
      };

      if (existing) {
        return prev.map(c => c.id === convId ? {
          ...c,
          lastMessage: msgText,
          lastTime: 'Ahora',
          unreadCount: c.id === activeConvId ? 0 : c.unreadCount + 1,
          messages: [...c.messages, newMsg]
        } : c);
      } else {
        const newConv: Conversation = {
          id: convId,
          participantName: follower.name,
          participantUsername: follower.username,
          participantAvatar: follower.avatar,
          isOnline: true,
          isVip: follower.isVip,
          role: follower.role,
          lastMessage: msgText,
          lastTime: 'Ahora',
          unreadCount: 1,
          totalCoinsSpent: follower.isVip ? 1200 : 150,
          messages: [newMsg]
        };
        return [newConv, ...prev];
      }
    });

    // Create floating notification toast
    const notifId = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;
    const newNotif: FloatingNotification = {
      id: notifId,
      senderName: follower.name,
      senderUsername: follower.username,
      senderAvatar: follower.avatar,
      isVip: follower.isVip,
      messageText: msgText,
      timestamp: 'Ahora mismo',
      convId: convId
    };

    setNotifications(prev => [newNotif, ...prev.slice(0, 2)]);

    // Play subtle notification tone
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch {}

    // Auto dismiss after 6s
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notifId));
    }, 6000);
  };

  // Periodic simulation effect if enabled
  useEffect(() => {
    let interval: any;
    if (autoSimulate) {
      interval = setInterval(() => {
        triggerFollowerDM();
      }, 15000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoSimulate, activeConvId]);

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleOpenNotifConv = (convId: string, notifId: string) => {
    handleSelectConv(convId);
    dismissNotification(notifId);
  };

  // 1-on-1 Voice Call State
  const [isInVoiceCall, setIsInVoiceCall] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isCallMuted, setIsCallMuted] = useState(false);
  const callTimerRef = useRef<any>(null);

  // Get current selected conversation
  const activeConv = conversations.find(c => c.id === activeConvId) || conversations[0];

  // Voice Recording Timer & Mic Init
  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);

      // Try capturing real microphone audio if available
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
          audioChunksRef.current = [];
          const recorder = new MediaRecorder(stream);
          mediaRecorderRef.current = recorder;

          recorder.ondataavailable = (event) => {
            if (event.data.size > 0) audioChunksRef.current.push(event.data);
          };

          recorder.onstop = () => {
            const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const url = URL.createObjectURL(blob);
            setLastRecordedBlobUrl(url);
            stream.getTracks().forEach(track => track.stop());
          };

          recorder.start();
        }).catch(err => {
          console.warn("Mic access notice:", err);
        });
      }

    } else {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch {}
      }
    }
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, [isRecording]);

  // Voice Call Timer
  useEffect(() => {
    if (isInVoiceCall) {
      setCallDuration(0);
      callTimerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    }
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    };
  }, [isInVoiceCall]);

  // Select conversation & mark read
  const handleSelectConv = (id: string) => {
    stopVoiceNoteAudio();
    setPlayingAudioId(null);
    setActiveConvId(id);
    setConversations(prev => prev.map(c => c.id === id ? { ...c, unreadCount: 0 } : c));
  };

  // Send Text Message
  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    // Smart Content Moderation check
    const modResult = moderateChatMessage(inputMsg);
    if (modResult.isBlocked) {
      setModerationWarning(modResult.userWarning || 'Mensaje bloqueado por incumplir las normas del chat.');
      return;
    }

    setModerationWarning(null);

    // Direct message costs 15 coins for user fans
    if (currentUser.role === 'user') {
      const success = sendTip(15, 'Mensaje Privado en Chat');
      if (!success) {
        alert('Necesitas 15 monedas para enviar un mensaje privado. Por favor recarga tu saldo.');
        setCurrentTab('wallet');
        return;
      }
    }

    const newMsg: VoiceMessage = {
      id: `msg_${Date.now()}`,
      sender: currentUser.role === 'model' ? 'model' : 'user',
      type: 'text',
      text: modResult.messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const targetConvId = activeConvId;

    setConversations(prev => prev.map(c => {
      if (c.id === targetConvId) {
        return {
          ...c,
          lastMessage: modResult.messageText,
          lastTime: 'Ahora',
          messages: [...c.messages, newMsg]
        };
      }
      return c;
    }));

    setInputMsg('');

    // Trigger Smart Auto-Reply if recipient is a model with autoReply configured
    if (currentUser.role === 'user') {
      const targetModelId = targetConvId.replace('conv_', '');
      const targetModel = models.find(m => m.id === targetModelId || `@${m.username}` === activeConv?.participantUsername);

      if (targetModel && targetModel.autoReply?.enabled) {
        const config = targetModel.autoReply;
        const status = targetModel.status || 'away';

        const shouldTrigger =
          config.statusMode === 'always' ||
          (config.statusMode === 'away_only' && status === 'away') ||
          (config.statusMode === 'busy_only' && status === 'busy');

        if (shouldTrigger) {
          setTimeout(() => {
            const autoReplyText = config.message || '¡Hola! 💕 En este momento me encuentro ausente. Deja tu mensaje y te responderé apenas regrese ✨.';

            const autoMsg: VoiceMessage = {
              id: `msg_auto_${Date.now()}`,
              sender: 'model',
              type: 'text',
              text: `🤖 [Autorespuesta Inteligente]: ${autoReplyText}`,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            const autoItems: VoiceMessage[] = [autoMsg];

            if (config.attachLockedMedia) {
              autoItems.push({
                id: `msg_locked_auto_${Date.now()}`,
                sender: 'model',
                type: 'locked_media',
                mediaUrl: targetModel.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
                price: config.lockedMediaPrice || 80,
                unlocked: false,
                text: config.lockedMediaTitle || 'Foto Exclusiva Inédita 🔥',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              });
            }

            setConversations(prev => prev.map(c => {
              if (c.id === targetConvId) {
                return {
                  ...c,
                  lastMessage: `🤖 ${autoReplyText}`,
                  lastTime: 'Ahora',
                  messages: [...c.messages, ...autoItems]
                };
              }
              return c;
            }));
          }, (config.delaySeconds || 1) * 1000);
        }
      }
    }
  };

  // Finish and Send Voice Note
  const handleSendVoiceNote = () => {
    const secs = recordingSeconds || 5;
    const durationFormatted = `0:${secs < 10 ? '0' : ''}${secs}`;

    if (currentUser.role === 'user') {
      const success = sendTip(15, 'Nota de Voz Privada');
      if (!success) {
        alert('Necesitas 15 monedas para enviar una nota de voz.');
        setCurrentTab('wallet');
        return;
      }
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.stop(); } catch {}
    }

    setIsRecording(false);

    setTimeout(() => {
      const newMsg: VoiceMessage = {
        id: `msg_voice_${Date.now()}`,
        sender: currentUser.role === 'model' ? 'model' : 'user',
        type: 'voice_note',
        audioDuration: durationFormatted,
        audioUrl: lastRecordedBlobUrl || undefined,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setConversations(prev => prev.map(c => {
        if (c.id === activeConvId) {
          return {
            ...c,
            lastMessage: `🎙️ Nota de voz (${durationFormatted})`,
            lastTime: 'Ahora',
            messages: [...c.messages, newMsg]
          };
        }
        return c;
      }));
    }, 150);
  };

  // Real Audio Play / Pause Handler
  const togglePlayAudio = (msg: VoiceMessage) => {
    if (playingAudioId === msg.id) {
      stopVoiceNoteAudio();
      setPlayingAudioId(null);
    } else {
      stopVoiceNoteAudio();
      setPlayingAudioId(msg.id);
      playVoiceNoteAudio(
        msg.id,
        msg.audioUrl,
        activeConv?.participantName || 'Creadora',
        () => {
          setPlayingAudioId(null);
        }
      );
    }
  };

  // Unlock Photo in Chat
  const handleUnlockMedia = (msgId: string, price: number) => {
    const success = sendTip(price, 'Foto Exclusiva en Chat');
    if (!success) {
      alert(`Necesitas ${price} monedas para desbloquear esta foto. Recarga en tu billetera.`);
      setCurrentTab('wallet');
      return;
    }

    setConversations(prev => prev.map(c => {
      if (c.id === activeConvId) {
        return {
          ...c,
          messages: c.messages.map(m => m.id === msgId ? { ...m, unlocked: true } : m)
        };
      }
      return c;
    }));
  };

  // Send Exclusive Locked Photo (as a model)
  const handleSendLockedPhoto = () => {
    const priceStr = prompt('Ingresa el precio en Monedas (C) para esta foto exclusiva:', '50');
    if (!priceStr) return;
    const price = parseInt(priceStr) || 50;

    const newMsg: VoiceMessage = {
      id: `msg_media_${Date.now()}`,
      sender: 'model',
      type: 'locked_media',
      price: price,
      unlocked: false,
      mediaUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setConversations(prev => prev.map(c => {
      if (c.id === activeConvId) {
        return {
          ...c,
          lastMessage: `📷 Foto exclusiva (${price} C)`,
          lastTime: 'Ahora',
          messages: [...c.messages, newMsg]
        };
      }
      return c;
    }));
  };

  // Filter Conversations
  const filteredConversations = conversations.filter(c => {
    const matchesSearch = c.participantName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.participantUsername.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (filter === 'archived') {
      return c.isArchived === true;
    }

    // Exclude archived conversations from all active tabs
    if (c.isArchived) return false;

    if (filter === 'unread') return c.unreadCount > 0;
    if (filter === 'vip') return c.isVip;
    if (filter === 'voice') return c.messages.some(m => m.type === 'voice_note');
    return true;
  });

  const unreadCountTotal = conversations.filter(c => !c.isArchived && c.unreadCount > 0).length;
  const vipCountTotal = conversations.filter(c => !c.isArchived && c.isVip).length;
  const archivedCountTotal = conversations.filter(c => c.isArchived).length;

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#e5e2e3] pt-20 pb-28 px-3 md:px-6 max-w-6xl mx-auto space-y-4 relative">
      
      {/* FLOATING NOTIFICATIONS SYSTEM OVERLAY */}
      <div className="fixed top-20 right-3 sm:right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className="pointer-events-auto bg-[#18121e]/95 backdrop-blur-2xl border-2 border-[#ff4a8d] shadow-[0_10px_35px_rgba(255,74,141,0.4)] rounded-2xl p-3.5 space-y-2.5 transform transition-all duration-300 hover:scale-[1.02] animate-bounce-short"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-['JetBrains_Mono'] font-bold text-[#ff4a8d]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff4a8d] animate-ping shrink-0"></span>
                <span>NUEVO MENSAJE DE SEGUIDOR</span>
              </div>
              <button
                onClick={() => dismissNotification(notif.id)}
                className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
                title="Cerrar notificación"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <div className="flex items-start gap-3">
              <div className="relative shrink-0">
                <img
                  src={notif.senderAvatar}
                  alt={notif.senderName}
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#ff4a8d]"
                />
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-black"></span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="font-['Sora'] font-bold text-xs text-white truncate flex items-center gap-1">
                    {notif.senderName}
                    {notif.isVip && (
                      <span className="px-1.5 py-0.2 bg-amber-400/20 text-amber-300 text-[9px] font-bold rounded-full border border-amber-400/40 shrink-0">
                        ⭐ VIP
                      </span>
                    )}
                  </h4>
                  <span className="text-[10px] text-gray-400 font-['JetBrains_Mono'] shrink-0">
                    {notif.timestamp}
                  </span>
                </div>
                <p className="text-xs text-gray-200 font-['Hanken_Grotesk'] line-clamp-2 mt-1 bg-black/40 p-2 rounded-xl border border-white/5 font-medium">
                  {notif.messageText}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10">
              <span className="text-[10px] text-gray-400 font-['Hanken_Grotesk']">
                {notif.senderUsername}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => dismissNotification(notif.id)}
                  className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-[11px] font-['Sora'] font-semibold"
                >
                  Descartar
                </button>
                <button
                  onClick={() => handleOpenNotifConv(notif.convId, notif.id)}
                  className="px-3 py-1 rounded-xl bg-gradient-to-r from-[#ff4a8d] to-[#8c0eff] hover:opacity-90 text-white font-['Sora'] font-bold text-[11px] flex items-center gap-1 shadow-md active:scale-95 transition-all"
                >
                  <span className="material-symbols-outlined text-xs">chat</span>
                  Ver Mensaje
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Voice Call Active Banner / Modal */}
      {isInVoiceCall && activeConv && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-md bg-[#18121e]/95 backdrop-blur-2xl border-2 border-[#8c0eff] rounded-3xl p-5 shadow-2xl space-y-4 text-center animate-bounce-short">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="flex items-center gap-1.5 text-xs text-[#00dbe9] font-['JetBrains_Mono'] font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              LLAMADA DE VOZ 1-A-1 EN CURSO
            </span>
            <span className="text-sm font-['JetBrains_Mono'] font-bold text-white bg-black/50 px-3 py-1 rounded-full border border-white/10">
              {formatSeconds(callDuration)}
            </span>
          </div>

          <div className="flex items-center justify-center gap-4 py-2">
            <div className="relative">
              <img
                src={activeConv.participantAvatar}
                alt={activeConv.participantName}
                className="w-16 h-16 rounded-full object-cover border-2 border-[#ff4a8d] shadow-lg"
              />
              <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-400 border-2 border-black"></span>
            </div>
            
            {/* Animated Audio Equalizer Waves */}
            <div className="flex items-center gap-1 h-8">
              {[40, 80, 60, 100, 50, 90, 70, 30].map((h, i) => (
                <span 
                  key={i} 
                  style={{ height: `${h}%` }}
                  className="w-1.5 bg-gradient-to-t from-[#8c0eff] to-[#ff4a8d] rounded-full animate-pulse"
                ></span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              onClick={() => setIsCallMuted(!isCallMuted)}
              className={`p-3.5 rounded-full border transition-all ${
                isCallMuted ? 'bg-red-500/30 border-red-500 text-red-400' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
              }`}
              title={isCallMuted ? 'Micrófono Silenciado' : 'Silenciar Micrófono'}
            >
              <span className="material-symbols-outlined">{isCallMuted ? 'mic_off' : 'mic'}</span>
            </button>

            <button
              onClick={() => setIsInVoiceCall(false)}
              className="px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-['Sora'] font-bold text-xs flex items-center gap-2 shadow-lg shadow-red-600/40 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-sm">call_end</span>
              Finalizar Llamada
            </button>
          </div>
        </div>
      )}

      {/* Main Inbox Header */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ff4a8d] text-2xl">forum</span>
            <h1 className="font-['Sora'] font-bold text-xl text-white">
              Bandeja de Mensajes Privados
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#ff4a8d]/20 text-[#ff4a8d] font-['JetBrains_Mono'] text-xs font-bold border border-[#ff4a8d]/40">
              {conversations.reduce((acc, c) => acc + c.unreadCount, 0)} Nuevos
            </span>
          </div>
          <p className="text-xs text-gray-400 font-['Hanken_Grotesk'] mt-1">
            {currentUser.role === 'model' 
              ? 'Atiende a tus fans por chat y mensajes de voz 🎙️ incluso cuando estés fuera de vivo.' 
              : 'Chatea en privado 1-a-1 con las modelos y envíale notas de voz exclusivas.'}
          </p>
        </div>

        {/* Action Buttons Group */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => triggerFollowerDM()}
            className="px-3.5 py-2 rounded-2xl bg-[#ff4a8d]/20 hover:bg-[#ff4a8d]/30 text-[#ff4a8d] font-['Sora'] font-bold text-xs border border-[#ff4a8d]/40 flex items-center gap-1.5 transition-all active:scale-95 shadow-lg shadow-[#ff4a8d]/10"
            title="Simular un mensaje nuevo directo de un seguidor con alerta flotante"
          >
            <span className="material-symbols-outlined text-base animate-pulse">notifications_active</span>
            <span>Simular DM</span>
          </button>

          <button
            onClick={() => {
              const next = !autoSimulate;
              setAutoSimulate(next);
              if (next) triggerFollowerDM();
            }}
            className={`px-3 py-2 rounded-2xl font-['Sora'] font-bold text-xs border flex items-center gap-1.5 transition-all active:scale-95 ${
              autoSimulate 
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50' 
                : 'bg-white/5 hover:bg-white/10 text-gray-400 border-white/10'
            }`}
            title="Activar alertas automáticas de seguidores cada 15 segundos"
          >
            <span className={`w-2 h-2 rounded-full ${autoSimulate ? 'bg-emerald-400 animate-ping' : 'bg-gray-500'}`}></span>
            <span>{autoSimulate ? 'Auto DM: ON' : 'Auto DM'}</span>
          </button>

          <button
            onClick={() => setIsInVoiceCall(true)}
            className="px-4 py-2 rounded-2xl bg-[#8c0eff]/20 hover:bg-[#8c0eff]/30 text-[#d9b9ff] font-['Sora'] font-bold text-xs border border-[#8c0eff]/40 flex items-center gap-2 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-base">call</span>
            <span>Llamada 1-a-1</span>
          </button>
        </div>
      </div>

      {/* Grid Layout: Sidebar Conversations List + Chat Window */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-[650px]">
        
        {/* LEFT COLUMN: CONVERSATIONS LIST (4 cols on desktop) */}
        <div className="md:col-span-5 lg:col-span-4 glass-panel rounded-3xl border border-white/10 flex flex-col overflow-hidden">
          
          {/* Search Bar & Filters */}
          <div className="p-3 border-b border-white/10 space-y-2.5">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar fan o modelo..."
                className="w-full bg-[#1c1b1c] border border-white/10 rounded-2xl py-2 pl-9 pr-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff4a8d]"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 text-[11px] font-['Hanken_Grotesk'] font-bold">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1 rounded-full whitespace-nowrap transition-all flex items-center gap-1 ${
                  filter === 'all' ? 'bg-[#ff4a8d] text-white shadow' : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setFilter('unread')}
                className={`px-3 py-1 rounded-full whitespace-nowrap transition-all flex items-center gap-1 ${
                  filter === 'unread' ? 'bg-[#ff4a8d] text-white shadow' : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                <span>Nuevos</span>
                {unreadCountTotal > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-white text-[#ff4a8d] text-[9px] font-black">
                    {unreadCountTotal}
                  </span>
                )}
              </button>
              <button
                onClick={() => setFilter('vip')}
                className={`px-3 py-1 rounded-full whitespace-nowrap transition-all flex items-center gap-1 ${
                  filter === 'vip' ? 'bg-[#8c0eff] text-white shadow' : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                <span>⭐ VIP</span>
                {vipCountTotal > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-yellow-400 text-black text-[9px] font-black">
                    {vipCountTotal}
                  </span>
                )}
              </button>
              <button
                onClick={() => setFilter('archived')}
                className={`px-3 py-1 rounded-full whitespace-nowrap transition-all flex items-center gap-1 ${
                  filter === 'archived' ? 'bg-amber-600 text-white shadow' : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                <span>📦 Archivados</span>
                {archivedCountTotal > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-400/30 text-amber-200 text-[9px] font-black">
                    {archivedCountTotal}
                  </span>
                )}
              </button>
              <button
                onClick={() => setFilter('voice')}
                className={`px-3 py-1 rounded-full whitespace-nowrap transition-all flex items-center gap-1 ${
                  filter === 'voice' ? 'bg-[#00dbe9] text-black shadow' : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                🎙️ Audio
              </button>
            </div>
          </div>

          {/* Conversations Thread List */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/5">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs font-['Hanken_Grotesk'] space-y-2">
                <span className="material-symbols-outlined text-2xl text-gray-600 block">inbox</span>
                <p>
                  {filter === 'archived' && 'No tienes mensajes archivados.'}
                  {filter === 'vip' && 'No se encontraron conversaciones VIP.'}
                  {filter === 'unread' && 'No tienes mensajes nuevos sin leer.'}
                  {filter === 'voice' && 'No hay notas de voz registradas.'}
                  {filter === 'all' && 'No se encontraron conversaciones.'}
                </p>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => handleSelectConv(conv.id)}
                  className={`p-3.5 flex items-center gap-3 cursor-pointer transition-all hover:bg-white/5 group relative ${
                    conv.id === activeConvId ? 'bg-[#ff4a8d]/15 border-l-4 border-[#ff4a8d]' : ''
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={conv.participantAvatar}
                      alt={conv.participantName}
                      className="w-12 h-12 rounded-full object-cover border border-white/20"
                    />
                    {conv.isOnline && (
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-black"></span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-['Sora'] font-bold text-xs text-white truncate flex items-center gap-1">
                        {conv.participantName}
                        {conv.isVip && (
                          <span className="text-[10px] text-yellow-400 font-bold">⭐</span>
                        )}
                        {conv.isArchived && (
                          <span className="px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[8px] font-bold border border-amber-500/30">
                            Archivado
                          </span>
                        )}
                      </h4>
                      <span className="text-[10px] font-['JetBrains_Mono'] text-gray-500">{conv.lastTime}</span>
                    </div>

                    <p className="text-[11px] text-gray-400 truncate mt-0.5 font-['Hanken_Grotesk']">
                      {conv.lastMessage}
                    </p>

                    {conv.totalCoinsSpent ? (
                      <span className="text-[9px] font-['JetBrains_Mono'] text-[#ffb1c4] block mt-0.5">
                        {conv.totalCoinsSpent} C invertidos
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {conv.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[#ff4a8d] text-white text-[10px] font-bold font-['JetBrains_Mono'] flex items-center justify-center">
                        {conv.unreadCount}
                      </span>
                    )}

                    <button
                      onClick={(e) => toggleArchiveConv(conv.id, e)}
                      className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 opacity-70 group-hover:opacity-100 transition-all"
                      title={conv.isArchived ? "Desarchivar conversación" : "Archivar conversación"}
                    >
                      <span className="material-symbols-outlined text-sm">
                        {conv.isArchived ? 'unarchive' : 'archive'}
                      </span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: ACTIVE CHAT CONVERSATION (7 cols on desktop) */}
        <div className="md:col-span-7 lg:col-span-8 glass-panel rounded-3xl border border-white/10 flex flex-col overflow-hidden relative">
          {!activeConv ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#ff4a8d]/20 border border-[#ff4a8d]/40 flex items-center justify-center text-[#ff4a8d]">
                <span className="material-symbols-outlined text-3xl">forum</span>
              </div>
              <h3 className="font-['Sora'] font-bold text-lg text-white">Sin conversaciones activas</h3>
              <p className="text-xs text-gray-400 max-w-sm font-['Hanken_Grotesk'] leading-relaxed">
                {currentUser.role === 'model'
                  ? 'Aún no tienes mensajes directos de tus fans. Transmite en vivo o promociona tu perfil para empezar a recibir chats.'
                  : 'Explora nuestras creadoras verificadas y envía un mensaje privado para iniciar una conversación 1-a-1.'}
              </p>
              <div className="flex flex-wrap gap-3 justify-center pt-2">
                <button
                  onClick={() => setCurrentTab('explore')}
                  className="px-5 py-2.5 rounded-xl bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold text-xs shadow-lg shadow-[#ff4a8d]/30 active:scale-95 transition-all"
                >
                  Explorar Modelos
                </button>
                <button
                  onClick={() => setCurrentTab('register')}
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-['Sora'] font-bold text-xs border border-white/10 active:scale-95 transition-all"
                >
                  Registrarme como Modelo
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="p-3.5 border-b border-white/10 flex items-center justify-between bg-black/40">
            <div 
              onClick={() => {
                const modelMatch = conversations.find(c => c.id === activeConvId);
                if (modelMatch) setViewingModelProfile(selectedModel);
              }}
              className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity"
            >
              <div className="relative">
                <img
                  src={activeConv.participantAvatar}
                  alt={activeConv.participantName}
                  className="w-10 h-10 rounded-full object-cover border-2 border-[#ff4a8d]"
                />
                {activeConv.isOnline && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border border-black"></span>
                )}
              </div>
              <div>
                <h3 className="font-['Sora'] font-bold text-sm text-white flex items-center gap-1.5">
                  {activeConv.participantName}
                  {activeConv.isVip && (
                    <span className="px-1.5 py-0.2 rounded bg-yellow-500/20 text-yellow-300 font-['JetBrains_Mono'] text-[9px]">VIP</span>
                  )}
                </h3>
                <p className="text-[10px] font-['JetBrains_Mono'] text-emerald-400">
                  {activeConv.isOnline ? '● EN LÍNEA • CHAT DIRECTO' : 'DESCONECTADO'}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleArchiveConv(activeConv.id)}
                className={`p-2 rounded-xl border transition-colors ${
                  activeConv.isArchived
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                    : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10 hover:text-white'
                }`}
                title={activeConv.isArchived ? "Desarchivar conversación" : "Archivar conversación"}
              >
                <span className="material-symbols-outlined text-sm">
                  {activeConv.isArchived ? 'unarchive' : 'archive'}
                </span>
              </button>

              <button
                onClick={() => setIsInVoiceCall(true)}
                className="p-2 rounded-xl bg-white/5 hover:bg-[#8c0eff]/30 text-white transition-colors border border-white/10"
                title="Iniciar Llamada de Voz 1-a-1"
              >
                <span className="material-symbols-outlined text-sm text-[#d9b9ff]">call</span>
              </button>

              {currentUser.role === 'model' && (
                <button
                  onClick={handleSendLockedPhoto}
                  className="p-2 rounded-xl bg-[#ff4a8d]/20 hover:bg-[#ff4a8d]/30 text-[#ff4a8d] transition-colors border border-[#ff4a8d]/40"
                  title="Enviar Foto Exclusiva de Pago"
                >
                  <span className="material-symbols-outlined text-sm">lock</span>
                </button>
              )}
            </div>
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 font-['Hanken_Grotesk']">
            {activeConv.messages.map((m) => (
              <div key={m.id} className="space-y-1">
                
                {/* Text Message from User or Model */}
                {m.type === 'text' && (
                  <div className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    {m.text?.includes('Autorespuesta') && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 mb-1 rounded-full bg-[#8c0eff]/30 text-[#d9b9ff] font-['JetBrains_Mono'] text-[10px] font-bold border border-[#8c0eff]/50 shadow-sm animate-fade-in">
                        🤖 Autorespuesta Inteligente
                      </span>
                    )}
                    <div className={`p-3.5 rounded-2xl max-w-[85%] text-[13px] font-medium leading-relaxed shadow-lg ${
                      m.sender === 'user' 
                        ? 'bg-gradient-to-r from-[#ff3a83] to-[#e61265] text-white rounded-tr-sm border border-[#ff80b0]/40 shadow-[0_4px_18px_rgba(255,58,131,0.25)]' 
                        : 'bg-[#1b1523] border border-[#8c0eff]/35 text-slate-100 rounded-tl-sm shadow-[0_4px_20px_rgba(0,0,0,0.6)]'
                    }`}>
                      {m.text?.replace('🤖 [Autorespuesta Inteligente]: ', '')}
                    </div>
                    <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400 mt-0.5 px-1">{m.time}</span>
                  </div>
                )}

                {/* Voice Note Message with Interactive Audio Soundwave Player */}
                {m.type === 'voice_note' && (
                  <div className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`p-3.5 rounded-2xl max-w-[85%] border shadow-xl flex items-center gap-3 ${
                      m.sender === 'user'
                        ? 'bg-gradient-to-r from-[#ff3a83] to-[#8c0eff] border-[#ff80b0]/50 text-white rounded-tr-sm shadow-[0_4px_20px_rgba(255,58,131,0.3)]'
                        : 'bg-[#181324] border-[#00dbe9]/50 text-slate-100 rounded-tl-sm shadow-[0_4px_20px_rgba(0,0,0,0.6)]'
                    }`}>
                      {/* Play / Pause Audio Control Button */}
                      <button
                        onClick={() => togglePlayAudio(m)}
                        className="w-9 h-9 rounded-full bg-white/25 hover:bg-white/35 flex items-center justify-center text-white transition-all shrink-0 border border-white/20 shadow-md"
                      >
                        <span className="material-symbols-outlined text-lg">
                          {playingAudioId === m.id ? 'pause' : 'play_arrow'}
                        </span>
                      </button>

                      <div className="space-y-1 flex-1">
                        <div className="flex items-center justify-between text-[10px] font-['JetBrains_Mono'] font-bold text-white">
                          <span>🎙️ NOTA DE VOZ</span>
                          <span className="text-[#00dbe9]">{m.audioDuration || '0:15'}</span>
                        </div>

                        {/* Animated Visualizer Waves */}
                        <div className="flex items-center gap-1 h-5">
                          {[30, 70, 40, 90, 60, 100, 45, 80, 50, 95, 35, 65, 85, 40].map((h, idx) => (
                            <span
                              key={idx}
                              style={{ height: playingAudioId === m.id ? `${(h * Math.random()).toFixed(0)}%` : `${h}%` }}
                              className={`w-1 rounded-full transition-all duration-300 ${
                                playingAudioId === m.id ? 'bg-[#00dbe9] shadow-[0_0_8px_#00dbe9] animate-pulse' : 'bg-white/80'
                              }`}
                            ></span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400 mt-0.5 px-1">{m.time}</span>
                  </div>
                )}

                {/* Locked Media Photo */}
                {m.type === 'locked_media' && (
                  <div className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className="relative rounded-2xl overflow-hidden bg-[#181324] border-2 border-[#ff4a8d]/60 p-3 w-64 text-center space-y-2 shadow-[0_6px_25px_rgba(255,74,141,0.25)]">
                      {m.unlocked ? (
                        <img src={m.mediaUrl} alt="Foto exclusiva" className="w-full h-44 rounded-xl object-cover protected-content border border-white/10" />
                      ) : (
                        <>
                          <div className="h-40 bg-gradient-to-b from-gray-950 to-black rounded-xl flex flex-col items-center justify-center space-y-2 border border-white/10">
                            <span className="material-symbols-outlined text-4xl text-[#ff4a8d] drop-shadow-[0_0_10px_#ff4a8d]">lock</span>
                            <span className="font-['Sora'] font-bold text-xs text-white">Foto Exclusiva</span>
                          </div>
                          <button
                            onClick={() => handleUnlockMedia(m.id, m.price || 50)}
                            className="w-full bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white font-['Sora'] font-bold py-2 rounded-xl text-xs active:scale-95 transition-all shadow-lg shadow-[#ff4a8d]/40"
                          >
                            DESBLOQUEAR {m.price} C
                          </button>
                        </>
                      )}
                    </div>
                    <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400 mt-0.5 px-1">{m.time}</span>
                  </div>
                )}

              </div>
            ))}
          </div>

          {/* Voice Recording Active Bar */}
          {isRecording && (
            <div className="p-3 bg-red-950/80 border-t border-red-500/50 flex items-center justify-between text-xs font-['Sora'] animate-pulse">
              <div className="flex items-center gap-2 text-red-300">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
                <span>Grabando nota de voz:</span>
                <span className="font-['JetBrains_Mono'] font-bold text-white text-sm">
                  {formatSeconds(recordingSeconds)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsRecording(false)}
                  className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 text-xs"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSendVoiceNote}
                  className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1 shadow"
                >
                  <span className="material-symbols-outlined text-sm">send</span>
                  Enviar Audio
                </button>
              </div>
            </div>
          )}

          {/* Moderation Warning Toast */}
          {moderationWarning && (
            <div className="mx-3 mt-2 p-2.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-xs font-['Hanken_Grotesk'] flex items-center justify-between gap-2 shadow-md animate-fade-in">
              <div className="flex items-center gap-2">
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

          {/* Bottom Chat Input Controls */}
          <form onSubmit={handleSendText} className="p-3 border-t border-white/10 bg-black/60 flex items-center gap-2">
            
            {/* Record Voice Note Button */}
            <button
              type="button"
              onClick={() => setIsRecording(!isRecording)}
              className={`p-3 rounded-2xl border transition-all ${
                isRecording 
                  ? 'bg-red-600 text-white border-red-500 animate-pulse' 
                  : 'bg-white/5 hover:bg-[#00dbe9]/20 text-[#00dbe9] border-white/10'
              }`}
              title="Grabar Nota de Voz"
            >
              <span className="material-symbols-outlined text-lg">mic</span>
            </button>

            {/* Quick Lock Photo Button for Models */}
            {currentUser.role === 'model' && (
              <button
                type="button"
                onClick={handleSendLockedPhoto}
                className="p-3 rounded-2xl bg-white/5 hover:bg-[#ff4a8d]/20 text-[#ff4a8d] border border-white/10 transition-all"
                title="Enviar Foto Exclusiva"
              >
                <span className="material-symbols-outlined text-lg">add_photo_alternate</span>
              </button>
            )}

            {/* Message Input */}
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder={currentUser.role === 'user' ? "Escribe un mensaje privado (15 C)..." : "Responder a tu fan..."}
              className="flex-1 bg-[#1c1b1c] border border-white/10 rounded-2xl py-3 px-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff4a8d]"
            />

            {/* Send Button */}
            <button
              type="submit"
              className="p-3 bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white rounded-2xl transition-all active:scale-95 shadow-lg shadow-[#ff4a8d]/30"
            >
              <span className="material-symbols-outlined text-lg">send</span>
            </button>
          </form>
            </>
          )}

        </div>
      </div>

    </div>
  );
};
