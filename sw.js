// Itqan service worker: keeps the app and the mushaf data available offline.
const VERSION = 'itqan-v42';
// Fon mushaf (setiap muka surat dan bingkai surah) disimpan berasingan supaya tidak terpadam bila VERSION naik.
const FON = 'itqan-mushaf';
const fonMushaf = url => url.host === 'cdn.jsdelivr.net' || url.pathname.includes('/data/qcf1/');
const SHELL = ['./', 'index.html', 'awal.js', 'pengaman.js', 'styles.css', 'tema.css', 'soft3d.css', 'jadual.css', 'ruang.css', 'jadual.js', 'murajaah.js', 'app.js', 'manifest.webmanifest',
  'data/quran.json', 'data/mushaf.json', 'data/hafs.ttf', 'fon/amiri-700-arab.woff2', 'fon/amiri-700-latin.woff2', 'icons/icon.svg', 'icons/apple-touch-icon.png',
  'icons/icon-192.png', 'icons/icon-512.png'];

// GitHub Pages membenarkan pelayar menyimpan fail 10 minit. Sentiasa semak dengan pelayan supaya versi baru terus keluar.
const segar = f => new Request(f, { cache: 'no-cache' });

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(segar))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('itqan-') && k !== VERSION && k !== FON)
      .map(k => pindahFon(k).catch(() => {}).then(() => caches.delete(k)))))
    .then(() => self.clients.claim()));
});

// Versi lama menyimpan fon mushaf dalam cache versi: pindahkan dahulu supaya tidak perlu dimuat turun semula.
async function pindahFon(k) {
  const lama = await caches.open(k), baru = await caches.open(FON);
  for (const req of await lama.keys()) {
    if (fonMushaf(new URL(req.url)) && !await baru.match(req)) await baru.put(req, await lama.match(req));
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = url.host === 'cdn.jsdelivr.net';
  if (url.origin !== location.origin && !isFont) return;
  // App files: network first so updates arrive, cache as fallback for offline.
  // Big data and fonts: cache first.
  if (req.mode === 'navigate') e.waitUntil(pulih());
  const cacheFirst = isFont || url.pathname.includes('/data/') || url.pathname.includes('/fon/');
  e.respondWith(cacheFirst
    ? caches.match(req).then(hit => hit || fetch(req).then(res => store(req, res)))
    : fetch(req, { cache: 'no-cache' }).then(res => store(req, res)).catch(() =>
        caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('index.html'))));
});

// Shafawi di alamat github.io yang sama memadam semua cache lain bila ia dikemas kini.
// Setiap kali app dibuka, isi semula fail asas yang hilang.
async function pulih() {
  const c = await caches.open(VERSION);
  await Promise.all(SHELL.map(async f => { if (!await c.match(f)) await c.add(segar(f)).catch(() => {}); }));
}

function store(req, res) {
  if (res && (res.ok || res.type === 'opaque')) {
    const copy = res.clone();
    caches.open(fonMushaf(new URL(req.url)) ? FON : VERSION).then(c => c.put(req, copy));
  }
  return res;
}
