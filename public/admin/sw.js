// Network-only admin worker. No private data, credentials, API responses or HTML cached.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{ /* Browser network path is unchanged. */ });
