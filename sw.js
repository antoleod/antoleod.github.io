// The site moved to oryxen.cloud: this worker removes itself and its old copies.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => /^oryxen-(pro-)?v\d+$/.test(k)).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
  );
});
