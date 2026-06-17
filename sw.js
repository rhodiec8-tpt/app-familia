// Service worker — funciona offline e permite instalar o app na tela inicial.
// Estratégia network-first: com internet, sempre busca a versão mais nova
// (evita ficar preso em código antigo); sem internet, serve do cache.
// Ao mudar arquivos do app, suba o número da versão abaixo.
const VERSAO = 'familia-v3';

const ARQUIVOS = [
  './',
  './index.html',
  './css/base.css',
  './css/componentes.css',
  './js/auth.js',
  './js/db.js',
  './js/backup.js',
  './js/painel.js',
  './js/painel-ui.js',
  './js/mercado.js',
  './js/mercado-ui.js',
  './js/contas.js',
  './js/contas-ui.js',
  './js/gastos.js',
  './js/gastos-ui.js',
  './js/eventos.js',
  './js/eventos-ui.js',
  './js/app.js',
  './manifest.webmanifest',
  './icon.svg',
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(chaves =>
      Promise.all(chaves.filter(k => k !== VERSAO).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Não interceptar chamadas externas (Firebase SDK, Firestore): o Firestore
  // cuida do próprio cache/offline. Só tratamos os arquivos do próprio app.
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(resp => {
        const copia = resp.clone();
        caches.open(VERSAO).then(c => c.put(e.request, copia));
        return resp;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
