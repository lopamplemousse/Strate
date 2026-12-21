// Strate, par lopamplemousse. Tous droits réservés.
// Garde l'application sur l'appareil : elle s'ouvre sans réseau. La liste est refaite par outils/version.py.
const V = 'strate-__V__', F = __F__;
const prendre = async (c, u) => { const r = await fetch(u + (u.includes('?') ? '&' : '?') + 'swv=' + V, { cache: 'reload' }); if (!r.ok) throw Error(u); await c.put(u, r); };
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => Promise.all(F.map(u => prendre(c, u).catch(x => { if (!/woff2|png|webp/.test(u)) throw x; })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => { const k = (await caches.keys()).filter(x => /^strate-\d+$/.test(x) && x !== V); await Promise.all(k.map(x => caches.delete(x))); await self.clients.claim(); })()));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.searchParams.has('swv')) return;
  if (e.request.mode === 'navigate' && u.searchParams.has('r')) return e.respondWith(fetch(e.request).catch(() => caches.open(V).then(c => c.match('index.html'))));
  // les pages des guides et les pièces des cours ne sont pas gardées à l'installation : elles le sont à la première ouverture
  const garde = /\/(guides|fichiers)\/[^/]+\.(webp|stl|3mf|FCStd)$/.test(u.pathname) || /\/guides\/[^/]+\/p\d+\.webp$/.test(u.pathname);
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(x => { if (garde && x.ok) { const k = x.clone(); caches.open('strate-guides').then(c => c.put(e.request, k)); } return x; }).catch(() => /\.(webp|png|jpg|stl|3mf|pdf|FCStd)$/.test(u.pathname) ? new Response('', { status: 504 }) : caches.match('index.html')))); });

/* ---------- notifications : tout se passe sur l'appareil, rien n'est envoyé ---------- */
const vus = new Set();
self.addEventListener('message', e => { const m = e.data || {}; if (m.q === 'montre' && !vus.has(m.id)) { vus.add(m.id); e.waitUntil(self.registration.showNotification(m.t, { body: m.b || '', tag: m.tag || 'strate', renotify: true, icon: 'icone-192.png', badge: 'icone-192.png', data: { u: m.u || '' } }).catch(() => {})); } });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('./index.html#/moi/nouveautes'))); });
