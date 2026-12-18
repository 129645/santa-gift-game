/* 讓遊戲開過一次之後，沒有網路也能玩。更新遊戲時把 VERSION 改一個新的數字。 */
const VERSION = 'santa-gift-v2';
const FILES = [
  './', 'index.html', 'css/style.css?v=2', 'js/game.js?v=2', 'manifest.webmanifest',
  'icon-180.png', 'icon-192.png', 'icon-512.png',
  'assets/img/cover.webp', 'assets/img/sleigh.webp', 'assets/img/santa-sleigh.webp', 'assets/img/santa.webp',
  'assets/img/route.webp', 'assets/img/tree.webp',
  'assets/img/gift1.png', 'assets/img/gift2.png', 'assets/img/gift3.png', 'assets/img/gift4.png', 'assets/img/gift5.png',
  'assets/img/orn1.png', 'assets/img/orn2.png', 'assets/img/orn3.png', 'assets/img/orn4.png', 'assets/img/orn5.png',
  'assets/img/orn6.png', 'assets/img/orn7.png', 'assets/img/orn8.png', 'assets/img/orn9.png', 'assets/img/orn10.png',
  'assets/audio/bgm-carol.mp3', 'assets/audio/bgm-deliver.mp3', 'assets/audio/bgm-tree.mp3', 'assets/audio/sfx-correct.mp3',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// 音樂檔在 iPhone 上會分段讀取，這裡把存好的檔案切成需要的那一段
async function rangeResponse(req, res) {
  const buf = await res.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  const size = buf.byteLength;
  let start = m && m[1] ? +m[1] : 0, end = m && m[2] ? +m[2] : size - 1;
  if (m && !m[1] && m[2]) { start = size - +m[2]; end = size - 1; }
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206, statusText: 'Partial Content',
    headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' },
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') { // 網頁本身：有網路就拿最新的，沒有就用存好的
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req.url.split('#')[0], { ignoreVary: true }) || await caches.match(req, { ignoreVary: true });
    if (hit) return req.headers.has('range') ? rangeResponse(req, hit.clone()) : hit;
    try {
      const r = await fetch(req);
      if (r.ok && r.status === 200) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return r;
    } catch (err) { return new Response('', { status: 504 }); }
  })());
});
