import { User, ModelProfile, RequiredVipLevel } from '../types';

export interface VipAccessCheckResult {
  hasAccess: boolean;
  requiredLevelName: string;
  userLevelName: string;
  reason?: string;
}

export const getVipLevelDisplayName = (level?: RequiredVipLevel | string): string => {
  switch (level) {
    case 'any_vip':
      return 'Suscripción VIP';
    case 'vip_silver':
      return 'VIP Plata (Nivel 1+)';
    case 'vip_gold':
      return 'VIP Oro (Nivel 2+)';
    case 'vip_diamond':
      return 'VIP Diamante (Nivel 3 Exclusivo)';
    default:
      return 'VIP Oro';
  }
};

export const checkVipAccess = (
  user: User | null,
  model: ModelProfile | null
): VipAccessCheckResult => {
  if (!model) {
    return { hasAccess: true, requiredLevelName: '', userLevelName: '' };
  }

  if (!model.isPrivateMode) {
    return { hasAccess: true, requiredLevelName: '', userLevelName: '' };
  }

  // Model herself or Admin / Owner roles always have access
  if (
    user &&
    (user.id === model.id ||
      user.username === model.username ||
      user.role === 'owner' ||
      user.role === 'admin' ||
      user.role === 'co_owner' ||
      user.role === 'model')
  ) {
    return {
      hasAccess: true,
      requiredLevelName: getVipLevelDisplayName(model.requiredVipLevel),
      userLevelName: 'Creador / Administrador'
    };
  }

  const reqLevel = model.requiredVipLevel || 'vip_gold';
  const requiredLevelName = getVipLevelDisplayName(reqLevel);

  if (!user || !user.isVip) {
    return {
      hasAccess: false,
      requiredLevelName,
      userLevelName: 'Usuario Estándar (No VIP)',
      reason: `Esta modelo ha activado el Modo Privado Global con estado Oculto. Se requiere suscripción ${requiredLevelName} para acceder a la transmisión o enviar mensajes.`
    };
  }

  // User VIP Tier logic
  const userTier = user.vipTier || 'vip_gold'; // Default active VIPs to Gold level
  
  const tierWeight: Record<string, number> = {
    none: 0,
    vip_silver: 1,
    vip_gold: 2,
    vip_diamond: 3
  };

  const reqWeight: Record<RequiredVipLevel, number> = {
    any_vip: 1,
    vip_silver: 1,
    vip_gold: 2,
    vip_diamond: 3
  };

  const userW = tierWeight[userTier] || 2;
  const reqW = reqWeight[reqLevel] || 2;

  const userLevelName =
    userTier === 'vip_diamond'
      ? 'VIP Diamante'
      : userTier === 'vip_gold'
      ? 'VIP Oro'
      : 'VIP Plata';

  const hasAccess = userW >= reqW;

  return {
    hasAccess,
    requiredLevelName,
    userLevelName,
    reason: hasAccess
      ? undefined
      : `Tu nivel actual (${userLevelName}) es inferior al nivel requerido (${requiredLevelName}) configurado por la modelo en su Modo Privado.`
  };
};
