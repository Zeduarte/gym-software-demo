const cacheName = "gymsoftware-demo-v23";
const shell = [
    "./index.html", "./demo.css", "./demo.js", "./data.js", "./views.js",
    "./examples.js", "./brand.js", "./workouts.js", "./questionnaires.js", "./catalogo.json", "./icon.svg", "./icon-192.png", "./icon-512.png", "./manifest.webmanifest",
    "./hero-ginasio.png", "./news-pilates.webp", "./news-strength.webp", "./news-nutrition.webp",
];

self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(shell)));
});

self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
        for (const name of await caches.keys()) {
            if (name.startsWith("gymsoftware-demo-") && name !== cacheName) {
                await caches.delete(name);
            }
        }
        await self.clients.claim();
    })());
});

self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;

    event.respondWith((async () => {
        const cache = await caches.open(cacheName);
        try {
            const response = await fetch(request);
            if (response.ok) await cache.put(request, response.clone());
            return response;
        } catch {
            const saved = await cache.match(request);
            if (saved) return saved;
            if (request.mode === "navigate") return cache.match("./index.html");
            return Response.error();
        }
    })());
});
