/* Guarda o app no aparelho, pra abrir sem internet. A versão muda sozinha quando um arquivo muda. */
const VERSAO = 'c07fadbaa5';
const ARQ = ['./', 'index.html', 'conta.js', 'extrato.js', 'curso.js', 'app.js', 'nunito.woff2', 'zuri.jpg', 'pdf.min.js', 'pdf.worker.min.js', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open('zuri-' + VERSAO).then(c => c.addAll(ARQ.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('zuri-') && k !== 'zuri-' + VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
