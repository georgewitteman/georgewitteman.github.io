// Keeps a copy of the page so it opens without a connection. Requests in a
// service worker are relative to its own folder, so "./" is the page.

// The server's copy is used whenever it answers in time, so changes to the
// page show up right away.
const WAIT_MS = 2000;

async function fetchLatest() {
  // "no-cache" asks the server if the page changed, even if the browser has
  // a copy that hasn't expired.
  const response = await fetch("./", { cache: "no-cache" });
  if (response.ok) {
    const cache = await caches.open("network");
    await cache.put("./", response.clone());
  }
  return response;
}

async function getPage(latest) {
  const saved = await caches.match("./");
  if (saved === undefined) {
    return latest;
  }

  const savedAfterWait = new Promise((resolve) => {
    setTimeout(() => resolve(saved), WAIT_MS);
  });
  try {
    return await Promise.race([latest, savedAfterWait]);
  } catch {
    return saved;
  }
}

self.addEventListener("install", (event) => {
  // Replace an older version of this file now, not once every tab is closed.
  self.skipWaiting();
  event.waitUntil(fetchLatest());
});

self.addEventListener("fetch", (event) => {
  // Only loading the page itself. The page's tests must reach the network.
  if (event.request.mode !== "navigate") {
    return;
  }

  const latest = fetchLatest();
  event.respondWith(getPage(latest));
  // Let a slow download finish and be saved for next time.
  event.waitUntil(latest.catch(() => {}));
});
