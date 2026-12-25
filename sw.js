// Keeps a copy of the home page for when there's no connection. Otherwise the
// page loads as if this file didn't exist.

// Requests in a service worker are relative to its own folder, so "./" is the
// home page.
const HOME_PATH = new URL("./", self.location.href).pathname;

async function save(response) {
  const cache = await caches.open("home");
  await cache.put("./", response);
}

async function saveFirstCopy() {
  const response = await fetch("./");
  if (response.ok) {
    await save(response);
  }
}

async function getPage(event) {
  let response;
  try {
    // The browser's own request, so its usual caching applies.
    response = await fetch(event.request);
  } catch (error) {
    const saved = await caches.match("./");
    if (saved === undefined) {
      throw error;
    }
    event.waitUntil(announceSavedCopy());
    return saved;
  }

  if (response.ok) {
    event.waitUntil(save(response.clone()));
  }
  return response;
}

// Being on a network doesn't mean the internet works, so the page can't always
// tell that it's offline.
async function announceSavedCopy() {
  // A page that's still opening can't be sent messages yet.
  await new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });
  for (const openPage of await self.clients.matchAll()) {
    openPage.postMessage("saved copy");
  }
}

self.addEventListener("install", (event) => {
  // Replace an older version of this file now, not once every tab is closed.
  self.skipWaiting();
  event.waitUntil(saveFirstCopy());
});

self.addEventListener("fetch", (event) => {
  // This also gets the requests of every tool, which are left alone.
  const { pathname } = new URL(event.request.url);
  const isHome = pathname === HOME_PATH || pathname === `${HOME_PATH}index.html`;
  if (event.request.mode === "navigate" && isHome) {
    event.respondWith(getPage(event));
  }
});
