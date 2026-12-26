const CACHE = 'codice';
const SLOW_NETWORK_MS = 4000;
const LIBRARY_HOST = 'cdn.jsdelivr.net';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('message', event => {
    if (Array.isArray(event.data?.store)) event.waitUntil(storeMissing(event.data.store));
});

// Rede primeiro: com internet, o jogador sempre recebe a versão publicada.
self.addEventListener('fetch', event => {
    const { request } = event;
    const { origin, hostname } = new URL(request.url);
    if (request.method !== 'GET' || (origin !== self.location.origin && hostname !== LIBRARY_HOST)) return;
    const network = fetchAndStore(request);
    event.waitUntil(network.catch(() => {}));
    event.respondWith(answer(request, network));
});

async function answer(request, network) {
    const slow = new Promise(resolve => setTimeout(resolve, SLOW_NETWORK_MS));
    try {
        const response = await Promise.race([network, slow]);
        if (response?.ok) return response;
    } catch {
        // Sem internet: usa a cópia guardada.
    }
    return (await findStored(request)) ?? network;
}

async function findStored(request) {
    const cache = await caches.open(CACHE);
    return (await cache.match(request)) ?? (request.mode === 'navigate' ? cache.match('./') : undefined);
}

async function fetchAndStore(request) {
    const response = await fetch(request);
    if (response.ok) {
        const copy = response.clone();
        try {
            await (await caches.open(CACHE)).put(request, copy);
        } catch {
            // Sem espaço para guardar: a resposta da rede ainda serve.
        }
    }
    return response;
}

async function storeMissing(urls) {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(urls.map(async url => {
        if (!(await cache.match(url))) await cache.add(url);
    }));
}
