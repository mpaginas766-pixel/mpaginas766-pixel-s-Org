// Push Notification Service & Service Worker Helper for CANDDYSEX Platform

export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  url?: string;
  tag?: string;
}

class PushNotificationService {
  private swRegistration: ServiceWorkerRegistration | null = null;
  private isSupported: boolean = false;

  constructor() {
    this.isSupported = typeof window !== 'undefined' && 'serviceWorker' in navigator && 'Notification' in window;
  }

  // 1. Register Service Worker
  public async register(): Promise<ServiceWorkerRegistration | null> {
    if (!this.isSupported) {
      console.warn('[PushService] Service Workers o Notifications no soportados en este navegador.');
      return null;
    }

    try {
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      this.swRegistration = reg;
      console.log('[PushService] Service Worker registrado exitosamente:', reg.scope);
      return reg;
    } catch (error) {
      console.error('[PushService] Error registrando Service Worker:', error);
      return null;
    }
  }

  // 2. Request Notification Permission
  public async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      return 'denied';
    }

    try {
      const permission = await Notification.requestPermission();
      console.log('[PushService] Permiso de notificaciones:', permission);
      return permission;
    } catch (error) {
      console.error('[PushService] Error al solicitar permiso de notificación:', error);
      return 'denied';
    }
  }

  // 3. Get Current Permission
  public getPermissionStatus(): NotificationPermission {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }
    return Notification.permission;
  }

  // 4. Send Notification via SW or Native Fallback
  public async sendNotification(payload: PushNotificationPayload): Promise<boolean> {
    if (this.getPermissionStatus() !== 'granted') {
      const perm = await this.requestPermission();
      if (perm !== 'granted') {
        console.warn('[PushService] Permiso denegado por el usuario.');
        return false;
      }
    }

    // Try via active Service Worker postMessage
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'SHOW_NOTIFICATION',
        payload
      });
      return true;
    }

    // Try via SW registration directly
    if (this.swRegistration && this.swRegistration.active) {
      this.swRegistration.active.postMessage({
        type: 'SHOW_NOTIFICATION',
        payload
      });
      return true;
    }

    // Fallback: Standard browser Notification API
    try {
      new Notification(payload.title, {
        body: payload.body,
        icon: payload.icon || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
        badge: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
        tag: payload.tag || `canddysex-${Date.now()}`
      });
      return true;
    } catch (e) {
      console.error('[PushService] Error enviando notificación fallback:', e);
      return false;
    }
  }

  // 5. Schedule Background Push Notification (e.g. after tab is hidden)
  public scheduleBackgroundNotification(payload: PushNotificationPayload, delayMs: number = 3000): void {
    setTimeout(() => {
      // Send notification regardless or especially if document is hidden
      this.sendNotification(payload);
    }, delayMs);
  }
}

export const pushNotificationService = new PushNotificationService();
