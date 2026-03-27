// ─── SERVICE WORKER · Band of Brothers Explorer ──────────────────────────────
const CACHE_NAME = "bob-explorer-v1";

// Assets estáticos a pre-cachear al instalar el SW
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// ─── INSTALL: pre-cache assets estáticos ──────────────────────────────────────
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[SW] Pre-cacheando assets estáticos...");
      return cache.addAll(STATIC_ASSETS);
    })
  );
  // Activa el nuevo SW inmediatamente sin esperar que se cierren las pestañas
  self.skipWaiting();
});

// ─── ACTIVATE: limpiar caches antiguas ────────────────────────────────────────
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => {
            console.log("[SW] Eliminando cache antigua:", key);
            return caches.delete(key);
          })
      )
    )
  );
  // Toma control de todas las pestañas abiertas de inmediato
  self.clients.claim();
});

// ─── FETCH: estrategia mixta ───────────────────────────────────────────────────
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Llamadas a la API de TMDB → Network-first (datos siempre frescos)
  if (url.hostname.includes("themoviedb.org") || url.hostname.includes("tmdb.org")) {
    event.respondWith(networkFirst(event.request));
    return;
  }

  // Imágenes de TMDB → Cache-first (evita re-descargarlas)
  if (url.hostname.includes("image.tmdb.org")) {
    event.respondWith(cacheFirst(event.request));
    return;
  }

  // Assets locales → Cache-first
  event.respondWith(cacheFirst(event.request));
});

// ─── ESTRATEGIA: Cache-first ───────────────────────────────────────────────────
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    // Sin red y sin cache → página de fallback si es navegación
    if (request.mode === "navigate") {
      const fallback = await caches.match("./index.html");
      if (fallback) return fallback;
    }
    return new Response("Sin conexión", { status: 503, statusText: "Service Unavailable" });
  }
}

// ─── ESTRATEGIA: Network-first ────────────────────────────────────────────────
async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response(JSON.stringify({ error: "Sin conexión" }), {
      status: 503,
      headers: { "Content-Type": "application/json" }
    });
  }
}
