// Solo se guarda la página pública. Las salas y sus claves quedan fuera de la caché.
const inicio = self.registration.scope;
const cacheJuego = 'ajedrez-riq-v1';
self.addEventListener('install', evento => {
  evento.waitUntil(caches.open(cacheJuego).then(cache => cache.add(new Request(inicio, {cache:'reload'}))));
});
self.addEventListener('activate', evento => evento.waitUntil(self.clients.claim()));
self.addEventListener('fetch', evento => {
  const url = new URL(evento.request.url);
  if (evento.request.mode !== 'navigate' || evento.request.method !== 'GET' ||
      ![inicio, inicio + 'index.html'].includes(url.origin + url.pathname)) return;
  evento.respondWith((async () => {
    const cache = await caches.open(cacheJuego);
    try {
      const respuesta = await fetch(evento.request);
      if (!respuesta.ok) return (await cache.match(inicio)) || respuesta;
      if (!url.search && !respuesta.redirected) await cache.put(inicio, respuesta.clone()).catch(() => {});
      return respuesta;
    } catch (error) {
      const guardada = await cache.match(inicio);
      if (guardada) return guardada;
      throw error;
    }
  })());
});
