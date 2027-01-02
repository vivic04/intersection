// Offline support: app shell is cached on install; everything else is cached as it's fetched.
const CACHE = "intersection-v87";
const SHELL = ["./", "index.html", "app.css", "app.js", "tree.js", "plan.js", "day.js", "casegame.js", "vacation.js", "stories.js", "delivery.js", "interview.js", "manifest.webmanifest",
  "content/core.js", "content/questions.js", "content/comms.js", "content/execution.js",
  "content/negotiation.js", "content/sales.js", "content/challenges.js", "content/variants.js", "content/more_q.js", "content/more_c.js", "content/more_e.js", "content/more_n.js", "content/more_s.js", "content/ownership.js", "content/view.js", "content/moments.js", "content/when.js", "content/surprise2.js", "content/quizx_q.js", "content/quizx_c.js", "content/quizx_e.js", "content/quizx_n.js", "content/quizx_s.js", "content/quizx_v.js", "content/quizx_fix.js", "content/quizx_fix2.js", "content/quizx_fix3.js", "content/quizx2_q.js", "content/quizx2_c.js", "content/quizx2_e.js", "content/quizx2_n.js", "content/quizx2_s.js", "content/quizx2_v.js", "content/quizx2_fix.js", "content/cases.js", "content/playcases.js", "content/playcases2.js", "content/playcases3.js", "content/lifemoves.js",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "api.anthropic.com") return;
  const sameOrigin = url.origin === location.origin;
  if (sameOrigin) {
    // Network first for the app itself so updates arrive; fall back to cache offline.
    e.respondWith(fetch(req, { cache: "no-cache" }).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; }).catch(() => caches.match(req).then(r => r || caches.match("index.html"))));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })));
  }
});

// Daily nudge
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data && e.data.text() }; }
  // Replace any earlier nudge instead of stacking (iOS doesn't always honour the tag).
  e.waitUntil(self.registration.getNotifications().then(ns => ns.forEach(n => n.close())).then(() => self.registration.showNotification(d.title || "Today's play is ready", { body: d.body || "About five minutes. Tap to start.", icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "daily", data: { url: d.url || "./" } })));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./";
  // If the app is already open, tell it which screen to show; otherwise open it at that screen.
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ("focus" in c) { c.postMessage({ type: "open", url }); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
