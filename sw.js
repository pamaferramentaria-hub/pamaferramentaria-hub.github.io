/* Ferramentaria TAH9 · service worker
   Guarda só os arquivos desta página (abertura, ícones). O sistema em si (Google Apps Script) nunca é guardado:
   os dados vêm sempre da planilha, ao vivo. Ao mudar qualquer arquivo daqui, aumente o número de VERSAO. */
const VERSAO = 'ferramentaria-casca-v2';
const ARQUIVOS = [
  './', './index.html', './app.js', './manifest.webmanifest', './favicon.ico',
  './icones/icone.svg', './icones/icone-192.png', './icones/icone-512.png',
  './icones/icone-maskable-192.png', './icones/icone-maskable-512.png', './icones/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return; // Google: direto pela rede
  if (r.mode === 'navigate' || /\/(app\.js)?$/.test(new URL(r.url).pathname)) {
    // página e app.js: busca a versão nova primeiro (link atualizado chega na hora); sem internet, usa a guardada
    e.respondWith(fetch(r).then(resp => {
      const copia = resp.clone();
      if (resp.ok) caches.open(VERSAO).then(c => c.put(r, copia));
      return resp;
    }).catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r)));
});
