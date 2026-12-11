// Área do cliente: recebe as notificações (Web Push) do pedido mesmo com o site fechado e abre o pedido certo ao tocar.
// Vale só para /cliente/ (o resto do site não é afetado). Não guarda nada no aparelho: tudo vem sempre do banco.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
// o Chrome só oferece "instalar" com um fetch: aqui ele só deixa passar
self.addEventListener('fetch', () => {});

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: 'CapStudio', body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    await self.registration.showNotification(d.title || 'CapStudio', {
      body: d.body || '',
      icon: '/icon.png',
      badge: '/admin/badge.png',
      image: d.image,
      tag: d.tag,
      renotify: !!d.tag,
      timestamp: d.ts || Date.now(),
      vibrate: [120, 60, 120],
      actions: (d.actions || []).slice(0, 1),
      data: { url: d.url || '/cliente/' },
    });
    // área aberta: atualiza na hora
    for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage({ tipo: 'push', aviso: d });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/cliente/', self.location.origin).href;
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const aberta = list.find((c) => c.url.startsWith(self.registration.scope));
    if (aberta) { await aberta.focus(); aberta.postMessage({ tipo: 'abrir', url }); return; }
    await self.clients.openWindow(url);
  })());
});
