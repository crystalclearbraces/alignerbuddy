/* عامل الخدمة: التطبيق يفتح من غير نت، والصفحة دايمًا بتيجي من الشبكة الأول. */
var CACHE = "alignerbuddy-v2";
var SHELL = [
  "./manifest.webmanifest",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: "reload" }); }));
  }).catch(function () { /* لو حاجة ناقصة، التطبيق يفضل شغال من الشبكة */ })
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("message", function (e) {
  if (e.data === "cc-clear") {
    e.waitUntil(caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return caches.delete(k); }));
    }).then(function () { if (self.registration.unregister) return self.registration.unregister(); }));
  }
});

/* الصفحة والملفات: الشبكة الأول دايمًا، والكاش بس لما النت يقطع.
   كده أي تحديث بيوصل من غير ما نسخة قديمة تقفل الشاشة. */
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(fetch(req).then(function (r) {
    if (r && r.status === 200 && r.type === "basic") {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return r;
  }).catch(function () {
    return caches.match(req).then(function (m) {
      if (m) return m;
      if (req.mode === "navigate") return caches.match("./");
      return Response.error();
    });
  }));
});

/* مكان الإشعارات: لما نضيف مفاتيح الويب بوش، الرسالة هتتقرأ هنا */
self.addEventListener("push", function (e) {
  var data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) { data = { title: "AlignerBuddy", body: String(e.data && e.data.text ? e.data.text() : "") }; }
  e.waitUntil(self.registration.showNotification(data.title || "AlignerBuddy", {
    body: data.body || "فيه حاجة جديدة عند بادي.",
    icon: "./assets/icon-192.png",
    badge: "./assets/icon-192.png",
    dir: "rtl",
    lang: "ar",
    data: { url: data.url || "./" }
  }));
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(clients.matchAll({ type: "window" }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ("focus" in list[i]) { list[i].navigate(url); return list[i].focus(); } }
    if (clients.openWindow) return clients.openWindow(url);
  }));
});
