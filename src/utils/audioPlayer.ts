// Audio utility for real microphone recording and audio playback in AI Studio

let currentAudio: HTMLAudioElement | null = null;
let currentSynthUtterance: SpeechSynthesisUtterance | null = null;
let currentOscillator: OscillatorNode | null = null;
let currentAudioCtx: AudioContext | null = null;

// Speech synthesis phrases for demo voice notes
const DEMO_VOICE_PHRASES: Record<string, string> = {
  m3: "Hola linda, quería saber si haces chats privados cuando no estás en vivo.",
  p4: "Hola mi amor, me alegra mucho saludarte por aquí en privado. Te mando un beso gigante.",
  m401: "Hola Sofia, me encantaría agendar una llamada de voz privada contigo hoy.",
  default: "Hola, este es un mensaje de voz privado. Gracias por estar aquí."
};

/**
 * Play voice note audio.
 * - If audioUrl exists (e.g. real recording blob), play HTMLAudioElement.
 * - Otherwise, use SpeechSynthesis & Web Audio API synthesis so real sound is heard!
 */
export const playVoiceNoteAudio = (
  msgId: string,
  audioUrl?: string,
  senderName: string = 'Modelo',
  onEnd?: () => void
) => {
  stopVoiceNoteAudio();

  // If real recorded audio blob exists
  if (audioUrl) {
    try {
      const audio = new Audio(audioUrl);
      currentAudio = audio;
      audio.onended = () => {
        currentAudio = null;
        if (onEnd) onEnd();
      };
      audio.onerror = () => {
        fallbackSynthPlay(msgId, senderName, onEnd);
      };
      audio.play().catch(() => {
        fallbackSynthPlay(msgId, senderName, onEnd);
      });
      return;
    } catch {
      fallbackSynthPlay(msgId, senderName, onEnd);
      return;
    }
  }

  // Fallback for pre-populated demo voice notes: Speech Synthesis + Audio Context
  fallbackSynthPlay(msgId, senderName, onEnd);
};

function fallbackSynthPlay(msgId: string, senderName: string, onEnd?: () => void) {
  // 1. Play synthesized warm voice tone using AudioContext
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      currentAudioCtx = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
      osc.frequency.exponentialRampToValueAtTime(523.25, ctx.currentTime + 0.8);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.2);
      currentOscillator = osc;
    }
  } catch (err) {
    console.warn('AudioContext synth error:', err);
  }

  // 2. Play Speech Synthesis in Spanish
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const textToSpeak = DEMO_VOICE_PHRASES[msgId] || `${DEMO_VOICE_PHRASES.default} De parte de ${senderName}`;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'es-ES';
      utterance.rate = 1.0;
      utterance.pitch = senderName.toLowerCase().includes('carlos') || senderName.toLowerCase().includes('diego') ? 0.9 : 1.2;

      utterance.onend = () => {
        currentSynthUtterance = null;
        if (onEnd) onEnd();
      };

      utterance.onerror = () => {
        currentSynthUtterance = null;
        if (onEnd) onEnd();
      };

      currentSynthUtterance = utterance;
      window.speechSynthesis.speak(utterance);

      // Backup timer in case utterance onend doesn't trigger
      setTimeout(() => {
        if (onEnd) onEnd();
      }, 4000);
      return;
    } catch (e) {
      console.warn('SpeechSynthesis error:', e);
    }
  }

  // If nothing supported, end timer fallback after 3 seconds
  setTimeout(() => {
    if (onEnd) onEnd();
  }, 3000);
}

/**
 * Stop any ongoing audio playback or speech synthesis
 */
export const stopVoiceNoteAudio = () => {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {}
    currentAudio = null;
  }

  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
    currentSynthUtterance = null;
  }

  if (currentAudioCtx) {
    try {
      currentAudioCtx.close();
    } catch {}
    currentAudioCtx = null;
  }
};
