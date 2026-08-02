// CANDDYSEX Platform Service Worker v1.0
// Real-Time Background Push Notifications for Models & Creators

const CACHE_NAME = 'canddysex-pwa-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/metadata.json'
];

// 1. Install Event
self.addEventListener('install', (event) => {
  console.log('[SW] Service Worker instalándose...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Archivos en caché guardados');
      return cache.addAll(ASSETS_TO_CACHE);
    }).catch(err => console.log('[SW] Error en caché:', err))
  );
  self.skipWaiting();
});

// 2. Activate Event
self.addEventListener('activate', (event) => {
  console.log('[SW] Service Worker activado y listo.');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[SW] Limpiando caché antiguo:', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. Push Event (Web Push Protocol)
self.addEventListener('push', (event) => {
  console.log('[SW] Evento Push recibido:', event);
  let payload = {
    title: '💬 CANDDYSEX - Nueva Interacción',
    body: 'Tienes un nuevo mensaje privado o propina pendiente.',
    icon: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    tag: 'canddysex-push',
    url: '/'
  };

  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch (e) {
      payload.body = event.data.text();
    }
  }

  const notificationOptions = {
    body: payload.body,
    icon: payload.icon || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    badge: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    vibrate: [200, 100, 200, 100, 200],
    tag: payload.tag || 'canddysex-notification',
    renotify: true,
    requireInteraction: true,
    data: {
      url: payload.url || '/',
      timestamp: Date.now()
    },
    actions: [
      { action: 'open', title: '👀 Responder Ahora' },
      { action: 'dismiss', title: '✖️ Descartar' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(payload.title, notificationOptions)
  );
});

// 4. Notification Click Event
self.addEventListener('notificationclick', (event) => {
  console.log('[SW] Clic en notificación:', event.notification);
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Focus existing window if open
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus().then(c => {
            if (c) {
              c.postMessage({ type: 'NAVIGATE_TAB', url: targetUrl });
            }
          });
        }
      }
      // Open new window if none exists
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

// 5. Client Message Listener (Simulated or Foreground Triggering)
self.addEventListener('message', (event) => {
  console.log('[SW] Mensaje recibido del cliente:', event.data);

  if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
    const { title, body, icon, url, tag } = event.data.payload || {};
    
    self.registration.showNotification(title || '🔥 CANDDYSEX Alert', {
      body: body || 'Tienes una nueva interacción en tiempo real.',
      icon: icon || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      badge: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      vibrate: [150, 50, 150],
      tag: tag || `canddysex-msg-${Date.now()}`,
      renotify: true,
      requireInteraction: true,
      data: { url: url || '/' },
      actions: [
        { action: 'open', title: '💬 Abrir Chat' },
        { action: 'dismiss', title: 'Cerrar' }
      ]
    });
  }
});
