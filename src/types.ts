export type UserRole = 
  | 'owner'         // Dueño
  | 'co_owner'      // Subdueño
  | 'admin'         // Administrador
  | 'supervisor'    // Supervisor
  | 'moderator'     // Moderador
  | 'helper'        // Ayudante
  | 'model'         // Modelo
  | 'user';         // Usuario normal

export type PermissionKey =
  | 'view_users'
  | 'manage_users'
  | 'edit_roles'
  | 'manage_permissions'
  | 'approve_payouts'
  | 'moderate_chat'
  | 'moderate_content'
  | 'manage_bots'
  | 'view_analytics'
  | 'ban_users'
  | 'configure_vip';

export interface PermissionDefinition {
  key: PermissionKey;
  label: string;
  description: string;
}

export type VipTier = 'none' | 'vip_silver' | 'vip_gold' | 'vip_diamond';
export type RequiredVipLevel = 'any_vip' | 'vip_silver' | 'vip_gold' | 'vip_diamond';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  customPermissions: Record<PermissionKey, boolean>;
  avatar: string;
  coins: number;
  isVip: boolean;
  vipTier?: VipTier;
  vipExpiresAt?: string;
  autoRenewVip?: boolean;
  status: 'active' | 'suspended' | 'pending_verification';
  createdAt: string;
}

export type ModelStatus = 'online' | 'away' | 'busy' | 'offline';

export interface AutoReplyConfig {
  enabled: boolean;
  statusMode: 'away_only' | 'always' | 'busy_only';
  message: string;
  attachLockedMedia: boolean;
  lockedMediaPrice: number;
  lockedMediaTitle: string;
  lockedMediaUrl?: string;
  delaySeconds: number;
}

export interface ModelProfile {
  id: string;
  name: string;
  username: string;
  country: string;
  countryCode: string;
  avatar: string;
  coverImage: string;
  isLive: boolean;
  status?: ModelStatus;
  isPrivateMode?: boolean;
  requiredVipLevel?: RequiredVipLevel;
  autoReply?: AutoReplyConfig;
  viewers: number;
  ratePerMin: number; // in coins
  bio: string;
  age: number;
  height: string;
  languages: string;
  location: string;
  followers: number;
  photosCount: number;
  videosCount: number;
  isVerified: boolean;
  verifiedBlue: boolean;
  accumulatedEarningsUSD: number;
  todayCoins: number;
  activeSubscriptionsCount: number;
  verificationStatus: {
    identityDoc: 'completed' | 'pending' | 'blocked';
    digitalContract: 'completed' | 'pending' | 'blocked';
    facialBiometrics: 'completed' | 'pending' | 'blocked';
    overall: 'approved' | 'in_review' | 'pending';
  };
  multimedia: {
    id: string;
    type: 'photo' | 'video';
    url: string;
    isExclusive: boolean;
    priceCoins?: number;
    title: string;
    likes: number;
  }[];
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderAvatar?: string;
  isVip?: boolean;
  isModel?: boolean;
  isBot?: boolean;
  isAutoReply?: boolean;
  text: string;
  timestamp: string;
  gift?: {
    name: string;
    coins: number;
    icon: string;
  };
}

export interface ActivityEvent {
  id: string;
  type: 'gift' | 'vip_purchase' | 'live_start' | 'payout_approved' | 'bot_boost' | 'screen_record_alert' | 'private_session' | 'user_registered';
  title: string;
  description: string;
  timestamp: string;
  userAvatar?: string;
  badgeColor?: string;
}

export interface CoinPackage {
  id: string;
  coins: number;
  bonusCoins?: number;
  priceUSD: number;
  popular?: boolean;
  label: string;
}

export interface ScreenRecordAlert {
  id: string;
  username: string;
  modelName: string;
  timestamp: string;
  deviceInfo: string;
  actionTaken: 'alert_sent' | 'session_paused' | 'account_warned';
}

export interface ViewBotConfig {
  enabled: boolean;
  multiplier: number;
  baseBoost: number;
  commentBotEnabled: boolean;
  commentIntervalSeconds: number;
  targetModelId: string;
  commentTemplates: string[];
}
