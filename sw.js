/* عامل الخدمة: التطبيق يفتح من غير نت، والصفحة دايمًا بتيجي من الشبكة الأول. */
var CACHE = "alignerbuddy-v3";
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

/* الصفحة: من الشبكة دايمًا، وبنعدّي كاش المتصفح نفسه كمان،
   عشان لو المتصفح معاه نسخة قديمة من الصفحة ميرجّعهاش.
   والكاش بس لما النت يقطع فعلاً. */
var OFFLINE = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>بادي</title><body style="font-family:system-ui,sans-serif;background:#eaf4fd;color:#0f173c;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;text-align:center"><div><p style="font-size:18px;margin:0 0 8px">مفيش نت دلوقتي</p><p style="font-size:14px;color:#4b5563;margin:0">جرّبي تاني أول ما الشبكة ترجع.</p></div></body></html>';

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    e.respondWith(fetch(req, { cache: "no-store" }).then(function (r) {
      if (r && r.status === 200 && r.type === "basic") {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return r;
    }).catch(function () {
      return caches.match(req).then(function (m) {
        if (m) return m;
        return caches.match("./index.html").then(function (h) {
          return h || new Response(OFFLINE, { headers: { "Content-Type": "text/html; charset=utf-8" } });
        });
      });
    }));
    return;
  }

  /* الملفات: الشبكة الأول، والكاش بس لو النت قطع */
  e.respondWith(fetch(req).then(function (r) {
    if (r && r.status === 200 && r.type === "basic") {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return r;
  }).catch(function () {
    return caches.match(req).then(function (m) { return m || Response.error(); });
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
