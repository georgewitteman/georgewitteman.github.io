// Keeps a copy of the page so it opens right away, even without a
// connection. Requests in a service worker are relative to its own folder, so
// "./" is the page.

// Updating the copy is done here and not by the page, so that a version of the
// page with a mistake in it can still be replaced.
async function fetchLatest() {
  // "no-cache" asks the server if the page changed, even if the browser has
  // a copy that hasn't expired.
  const response = await fetch("./", { cache: "no-cache" });
  if (!response.ok) {
    return response;
  }

  const cache = await caches.open("network");
  const saved = await cache.match("./");
  const latestText = await response.clone().text();
  const isNewer = saved !== undefined && (await saved.text()) !== latestText;
  await cache.put("./", response.clone());
  if (isNewer) {
    await announceNewVersion();
  }
  return response;
}

async function announceNewVersion() {
  // A page that's still opening can't be sent messages yet.
  await new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });
  for (const openPage of await self.clients.matchAll()) {
    openPage.postMessage("new version");
  }
}

async function getPage(latest) {
  const saved = await caches.match("./");
  return saved ?? latest;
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
  // Keep going after the saved copy is shown. Failing is fine when offline.
  event.waitUntil(latest.catch(() => {}));
});
