// 「보글보글 마음 팥죽」을 인터넷 없이도 열 수 있게 파일을 기기에 담아 둬요.
const CACHE = 'patjuk-v1'
const SHELL = new URL('./', self.location).pathname

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([SHELL, SHELL + 'favicon.svg'])).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('patjuk-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})
// 첫 방문 때 이미 받은 파일 목록을 화면이 알려 주면 담아 둬요.
self.addEventListener('message', (e) => {
  if (e.data?.type !== 'cache' || !Array.isArray(e.data.urls)) return
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(e.data.urls.map((u) => c.add(u).catch(() => null)))))
})
self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== location.origin) return
  if (req.mode === 'navigate') {
    // 화면은 새것 먼저, 안 되면 담아 둔 것
    // 같은 주소 아래 다른 놀이(예: hongseong/)가 팥죽 첫 화면 자리를 덮어쓰지 않게 화면마다 따로 담아요.
    const page = url.pathname === SHELL || url.pathname === SHELL + 'index.html' ? SHELL : url.pathname
    e.respondWith(
      fetch(req).then((res) => {
        if (res.ok) caches.open(CACHE).then((c) => c.put(page, res.clone()))
        return res.clone()
      }).catch(() => caches.match(page, { ignoreVary: true })),
    )
    return
  }
  // 나머지 파일은 담아 둔 것 먼저
  e.respondWith(
    caches.match(req, { ignoreVary: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) }
      return res
    })),
  )
})
