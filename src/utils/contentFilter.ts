/**
 * Utility for content moderation in subscriber chat & comments.
 * Blocks offensive words, external links, domain references, social media handles, and phone numbers.
 */

// Comprehensive list of offensive terms in Spanish and English
const OFFENSIVE_WORDS = [
  'puta', 'puto', 'mierda', 'estafa', 'estafador', 'estafadora', 'pendejo', 'pendeja', 
  'idiota', 'imbecil', 'imbécil', 'zorra', 'maricon', 'maricón', 'perra', 'bastardo', 
  'culero', 'cabron', 'cabrón', 'malparido', 'malparida', 'fuck', 'bitch', 'shit', 'asshole', 
  'scam', 'scammer', 'whore', 'slut', 'cunt'
];

// Regex to detect external URLs and domains
const URL_REGEX = /(https?:\/\/|www\.|ftp:\/\/|[a-zA-Z0-9-]+\.(com|org|net|io|co|me|tv|xyz|app|club|site|link|info|biz|dev|store))/i;

// Regex to detect social platforms & messenger links/handles (Telegram, WhatsApp, OnlyFans, Instagram, etc.)
const SOCIAL_HANDLE_REGEX = /(t\.me|wa\.me|whatsapp|telegram|instagram\.com|ig:|onlyfans|patreon|snapchat|tiktok|discord\.gg|twitter\.com|x\.com)/i;

// Regex to detect phone numbers (7+ digits with optional separators)
const PHONE_REGEX = /(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/;

export interface ModerationResult {
  isBlocked: boolean;
  reason?: 'offensive_language' | 'external_link' | 'phone_number';
  messageText: string;
  userWarning?: string;
}

export function moderateChatMessage(text: string): ModerationResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return { isBlocked: false, messageText: '' };
  }

  // 1. Check for external URLs & links
  if (URL_REGEX.test(trimmed) || SOCIAL_HANDLE_REGEX.test(trimmed)) {
    return {
      isBlocked: true,
      reason: 'external_link',
      messageText: trimmed,
      userWarning: '🚫 No se permiten enlaces externos ni redes sociales por la seguridad y privacidad del sitio.'
    };
  }

  // 2. Check for phone numbers
  if (PHONE_REGEX.test(trimmed.replace(/\s+/g, ''))) {
    return {
      isBlocked: true,
      reason: 'phone_number',
      messageText: trimmed,
      userWarning: '🚫 No está permitido compartir números telefónicos o de contacto en el chat.'
    };
  }

  // 3. Check for offensive language
  const lowerText = trimmed.toLowerCase();
  const containsBadWord = OFFENSIVE_WORDS.some(word => {
    // Regex matching whole word or boundary
    const wordRegex = new RegExp(`\\b${word}\\b`, 'i');
    return wordRegex.test(lowerText);
  });

  if (containsBadWord) {
    // Option: Censor offensive words with asterisks while keeping clean part or block if severe
    let sanitizedText = trimmed;
    OFFENSIVE_WORDS.forEach(word => {
      const reg = new RegExp(`\\b${word}\\b`, 'gi');
      sanitizedText = sanitizedText.replace(reg, '****');
    });

    return {
      isBlocked: true,
      reason: 'offensive_language',
      messageText: sanitizedText,
      userWarning: '⚠️ Tu mensaje contiene palabras no permitidas o lenguaje ofensivo. Por favor mantén el respeto.'
    };
  }

  return {
    isBlocked: false,
    messageText: trimmed
  };
}
