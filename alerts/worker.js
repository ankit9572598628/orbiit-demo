self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const fallback = new URL('../finding', self.location.href).href;
  let target = fallback;
  const raw = event.notification.data?.url;
  if (typeof raw === 'string') {
    try {
      const parsed = new URL(raw, self.location.origin);
      if (parsed.origin === self.location.origin) target = parsed.href;
    } catch {
      target = fallback;
    }
  }
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        try {
          if (new URL(client.url).origin === self.location.origin && 'focus' in client) {
            return client.focus();
          }
        } catch {
          // Ignore clients with unreadable URLs.
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});
