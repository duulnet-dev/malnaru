/* 앱 파일을 기기에 저장해 인터넷 없이도 열리게 합니다. 파일을 고치면 V를 올려 주세요. */
const V = 'malnaru-9', FONT = 'malnaru-font';
const FILES = ['./', 'index.html', 'css/app.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-180.png', ...['config', 'content-en', 'reading-en', 'content-en2', 'reading-en2', 'content-en3', 'content-en4', 'reading-en3', 'drama-en', 'lang', 'kana-ja', 'content-ja', 'content-ja2', 'reading-ja', 'drama-ja', 'talk-ja', 'course', 'engine', 'store', 'voice', 'sync', 'art', 'runner', 'talk', 'app'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('malnaru-') && k !== V && k !== FONT).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { e.respondWith(caches.open(FONT).then(async c => { const hit = await c.match(r); if (hit) return hit; const n = await fetch(r); if (n.ok || n.type === 'opaque') c.put(r, n.clone()); return n; })); return; }
  if (u.origin !== location.origin) return;
  /* 새 파일을 먼저 받고, 인터넷이 없으면 저장본을 씁니다. */
  e.respondWith(caches.open(V).then(async c => { const key = r.mode === 'navigate' ? './' : r; try { const n = await fetch(r); if (n.ok) c.put(key, n.clone()); return n; } catch { return (await c.match(key, { ignoreSearch: true })) || Response.error(); } }));
});
