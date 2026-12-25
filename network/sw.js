// Keeps a copy of the page so it opens right away, even without a
// connection. Requests in a service worker are relative to its own folder, so
// "./" is the page.

// Updating the copy is done here and not by the page, so that a version of the
// page with a mistake in it can still be replaced. Returns the page's text, or
// null if the server didn't send the page.
async function saveLatest() {
  // "no-cache" asks the server if the page changed, even if the browser has
  // a copy that hasn't expired.
  const response = await fetch("./", { cache: "no-cache" });
  const cache = await caches.open("network");
  if (response.redirected) {
    // The page moved. Browsers refuse to open a saved redirect, so let the
    // next visit go to the server and follow it.
    await cache.delete("./");
    return null;
  }
  if (!response.ok) {
    return null;
  }

  await cache.put("./", response.clone());
  return response.text();
}

// Tells the page if the server has a newer version than the one it's showing.
async function update(shown, pageId) {
  const shownText = await shown.text();
  const latestText = await saveLatest();
  if (latestText === null || latestText === shownText) {
    return;
  }

  // Waits for the page to open. It's missing if the page was closed already.
  const openedPage = await self.clients.get(pageId);
  openedPage?.postMessage("new version");
}

async function getPage(event) {
  const saved = await caches.match("./");
  if (saved === undefined) {
    // Failing to save is fine, since the page itself still loads.
    event.waitUntil(saveLatest().catch(() => {}));
    return fetch(event.request);
  }

  // Keeps going after the page is shown. Failing is fine when offline.
  event.waitUntil(update(saved.clone(), event.resultingClientId).catch(() => {}));
  return saved;
}

self.addEventListener("install", (event) => {
  // Replace an older version of this file now, not once every tab is closed.
  self.skipWaiting();
  event.waitUntil(saveLatest());
});

self.addEventListener("fetch", (event) => {
  // Only loading the page itself. The page's tests must reach the network.
  if (event.request.mode === "navigate") {
    event.respondWith(getPage(event));
  }
});
