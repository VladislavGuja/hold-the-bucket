const cacheName = "hold-the-bucket-mobile-v4";
const files = [
  "./", "./index.html", "./style.css", "./levels.js", "./i18n.js", "./physics.js",
  "./art.js", "./runner.js", "./game.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "./fig-leaf-rag.flac", "./MUSIC.txt",
];

async function cachedAsset(request) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request.url);
  if (!cached) return fetch(request);

  const range = request.headers.get("Range");
  if (!range) return cached;
  const match = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!match) return fetch(request);

  const audio = await cached.blob();
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), audio.size - 1) : audio.size - 1;
  if (start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + audio.size } });
  }
  return new Response(audio.slice(start, end + 1), {
    status: 206,
    headers: {
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Range": `bytes ${start}-${end}/${audio.size}`,
      "Content-Type": cached.headers.get("Content-Type") || "audio/flac",
    },
  });
}

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("hold-the-bucket-mobile-") && key !== cacheName)
      .map(key => caches.delete(key)),
  )));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  const relative = "./" + request.url.slice(self.registration.scope.length);
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.open(cacheName).then(cache => cache.match("./index.html"))));
  } else if (files.includes(relative)) {
    event.respondWith(cachedAsset(request));
  }
});
