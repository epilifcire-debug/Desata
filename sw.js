// Troque a versão a cada deploy para o celular avisar "Tem versão nova".
const VERSAO = 'desata-v0.6.0';
const ARQUIVOS = ['./', './404.html', './cordas.js?v=0.6.0', './som.js?v=0.6.0', './ajustes.js?v=0.6.0', './vendor/three.module.js', './vendor/OrbitControls.js', './fonts/fredoka-600.woff2', './manifest.webmanifest', './icons/icon-192.png?v=0.6.0', './icons/icon-512.png?v=0.6.0', './logo.webp?v=0.6.0', './abertura.webp?v=0.6.0'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('desata-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'atualizar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // página: rede primeiro; sem internet o jogo abre do celular, porque roda todo nele
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('./')));
  else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
