const CACHE_NAME = "stayfinder-offline-page-v3";
const CACHE_PREFIX = "stayfinder-offline-page-";

const OFFLINE_URL = "/offline.html";
const OFFLINE_ASSETS = [
    OFFLINE_URL,
    "/app/image/stayfinder_icon.svg",
    "/app/image/offline_wifi.svg",
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE_NAME);
            await cache.addAll(OFFLINE_ASSETS);
            await self.skipWaiting();
        })(),
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        (async () => {
            const cacheNames = await caches.keys();

            await Promise.all(
                cacheNames
                    .filter(
                        (name) =>
                            name.startsWith(CACHE_PREFIX) &&
                            name !== CACHE_NAME,
                    )
                    .map((name) => caches.delete(name)),
            );

            await self.clients.claim();
        })(),
    );
});

self.addEventListener("fetch", (event) => {
    const request = event.request;
    const requestUrl = new URL(request.url);

    if (request.method !== "GET" || requestUrl.origin !== self.location.origin) {
        return;
    }

    if (request.mode === "navigate") {
        event.respondWith(
            (async () => {
                try {
                    return await fetch(request);
                } catch {
                    const offlinePage = await caches.match(OFFLINE_URL);

                    if (offlinePage) {
                        return offlinePage;
                    }

                    throw new Error("The cached offline page is unavailable.");
                }
            })(),
        );
        return;
    }

    if (OFFLINE_ASSETS.includes(requestUrl.pathname)) {
        event.respondWith(
            (async () => {
                const cachedAsset = await caches.match(requestUrl.pathname);

                if (cachedAsset) {
                    return cachedAsset;
                }

                return fetch(request);
            })(),
        );
    }
});