// ใช้แอปออฟไลน์ได้: หน้าแอปโหลดจากเน็ตก่อนเสมอ ถ้าไม่มีเน็ตจึงใช้สำเนาในเครื่อง
// ถ้าเปลี่ยนไฟล์ใน vendor/ ให้เพิ่มเลขเวอร์ชันของ VENDOR
const PREFIX = 'loan-tracker-';
const SHELL = PREFIX + 'shell-v2';
const VENDOR = PREFIX + 'vendor-v1';
const SHELL_FILES = ['./', 'offers.html', 'app.css', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png'];
const VENDOR_FILES = [
  'vendor/chart.umd.min.js',
  'vendor/icons/icons.css',
  'vendor/icons/Phosphor-Bold.woff2',
  'vendor/icons/Phosphor-Fill.woff2',
  'vendor/fonts/prompt.css',
  'vendor/fonts/prompt-thai-400.woff2',
  'vendor/fonts/prompt-latin-400.woff2',
  'vendor/fonts/prompt-thai-500.woff2',
  'vendor/fonts/prompt-latin-500.woff2',
  'vendor/fonts/prompt-thai-600.woff2',
  'vendor/fonts/prompt-latin-600.woff2',
  'vendor/fonts/prompt-thai-700.woff2',
  'vendor/fonts/prompt-latin-700.woff2',
  'vendor/fonts/prompt-thai-800.woff2',
  'vendor/fonts/prompt-latin-800.woff2',
  'vendor/fonts/prompt-thai-900.woff2',
  'vendor/fonts/prompt-latin-900.woff2',
];
// ตัวอ่านสลิป (vendor/ocr) ใหญ่ จึงเก็บเมื่อใช้ครั้งแรก

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    await (await caches.open(SHELL)).addAll(SHELL_FILES.map(f => new Request(f, { cache: 'reload' })));
    await (await caches.open(VENDOR)).addAll(VENDOR_FILES);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // โดเมน github.io ใช้ร่วมกับแอปอื่น จึงลบเฉพาะแคชของแอปนี้
    const old = (await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== SHELL && k !== VENDOR);
    await Promise.all(old.map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function cacheFirst(request) {
  const cache = await caches.open(VENDOR);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(SHELL);
  const isPage = request.mode === 'navigate';
  // หน้าเทียบข้อเสนอต้องมีแคชแยก ไม่งั้นจะไปทับหน้าแอปหลัก
  const isOffers = new URL(request.url).pathname.endsWith('/offers.html');
  const key = isPage ? (isOffers ? 'offers.html' : './') : request;
  const network = fetch(request).then(async response => {
    if (response.ok && !response.redirected) await cache.put(key, response.clone());
    return response;
  });
  network.catch(() => {});
  const cached = await cache.match(key);
  if (!cached) return network;
  const slow = new Promise(resolve => setTimeout(resolve, 4000, cached));
  return Promise.race([network.catch(() => cached), slow]);
}

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const scope = new URL(self.registration.scope);
  if (event.request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  event.respondWith(url.pathname.startsWith(scope.pathname + 'vendor/') ? cacheFirst(event.request) : networkFirst(event.request));
});
