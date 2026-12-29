// Nätet först, så att nya frågor syns direkt. Utan nät används den senast sparade versionen.
const LAGER = "trippel20-1";
const FILER = ["./", "index.html", "style.css", "app.js", "fragor.json", "manifest.webmanifest",
  "fonts/sofia-latin.woff2", "fonts/sofia-latin-ext.woff2", "fonts/sofia-smal-latin.woff2", "icons/icon.svg", "icons/icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(LAGER).then(c => c.addAll(FILER)).then(() => self.skipWaiting())); });
// Bara appens egna gamla lager tas bort: andra appar delar samma adress.
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(n => Promise.all(n.filter(x => x.startsWith("trippel20-") && x !== LAGER).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const lager = await caches.open(LAGER);
    try {
      const svar = await fetch(e.request);
      if (svar.ok) lager.put(e.request, svar.clone());
      return svar;
    } catch (fel) {
      const sparad = await lager.match(e.request, { ignoreSearch: true });
      if (sparad) return sparad;
      if (e.request.mode === "navigate") return lager.match("index.html");
      throw fel;
    }
  })());
});
