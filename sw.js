const assets = {"index.wasm":{"parts":["index.wasm.part0","index.wasm.part1"],"size":32012415},"index.pck":{"parts":["index.pck.part0","index.pck.part1","index.pck.part2","index.pck.part3"],"size":74741876}};
self.addEventListener("install", e => e.waitUntil(self.skipWaiting()));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  for (const [name, asset] of Object.entries(assets)) {
    if (event.request.url !== new URL(name, self.registration.scope).href) continue;
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for (const part of asset.parts) {
            const response = await fetch(new URL(part, self.registration.scope), {cache:"no-store"});
            if (!response.ok) throw new Error("Falha ao carregar " + part);
            const reader = response.body.getReader();
            while (true) {
              const {value, done} = await reader.read();
              if (done) break;
              controller.enqueue(value);
            }
          }
          controller.close();
        } catch (error) { controller.error(error); }
      }
    });
    event.respondWith(new Response(stream, {headers:{
      "Content-Type":name.endsWith(".wasm") ? "application/wasm" : "application/octet-stream",
      "Content-Length":String(asset.size),
      "Cache-Control":"no-store"
    }}));
    return;
  }
});