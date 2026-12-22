/* يعمل الموقع دون إنترنت: تُخزَّن ملفاته عند أول زيارة. غيّر VERSION عند كل تحديث. */
const VERSION = "v149";
const SHELL = "jz-shell-" + VERSION, RUNTIME = "jz-runtime-" + VERSION, AUDIO = "jz-audio";
/* التلاوة الكاملة (٨ م.ب) لا تُنزَّل تلقائيًا: يُنزّلها المستخدم من الإعدادات إلى AUDIO، ولا تُحذف عند التحديث */
const FILES = ["./", "index.html", "tuhfa/", "firebase-config.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-180.png",
   "mk/b.jpg",  "mk/d.jpg",  "mk/f.jpg",  "mk/halq.jpg",  "mk/j.jpg",  "mk/jawf.jpg",  "mk/k.jpg",  "mk/kh.jpg",  "mk/l.jpg",  "mk/m.jpg",  "mk/n.jpg",  "mk/q.jpg",  "mk/r.jpg",  "mk/s.jpg",  "mk/sh.jpg",  "mk/t.jpg",  "mk/td.jpg",  "mk/thdh.jpg",  "mk/w.jpg",  "mk/y.jpg",  "mk/zh.jpg",  "mk/zs.jpg",  "mk/p/asnan.jpg",  "mk/p/osul.jpg",  "mk/p/atraf.jpg",  "mk/p/litha.jpg",  "mk/p/hanak.jpg",  "mk/p/lahyan.jpg",  "mk/p/lahat.jpg",  "mk/p/thahr.jpg",  "mk/p/batn.jpg",  "mk/p/hafat.jpg",  "mk/p/thalq.jpg",  "mk/p/asala.jpg",  "mk/p/shajr.jpg",  "mk/p/halq2.jpg",  "mk/p/jawf2.jpg",];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(async ks => {
    const old = ks.filter(k => k.startsWith("jz-shell-") && k !== SHELL);
    /* مخزن الملفات العابرة يتجدّد مع كل إصدار حتى لا تبقى صورة أو ملف قديم إلى الأبد بعد تعديله */
    await Promise.all(ks.filter(k => (k === "jz-runtime" || k.startsWith("jz-runtime-")) && k !== RUNTIME).map(k => caches.delete(k)));
    /* من نزّل التلاوة في إصدار قديم تُنقل إلى مخزنها الدائم */
    for (const k of old) { const r = await (await caches.open(k)).match("audio/matn.mp3"); if (r) await (await caches.open(AUDIO)).put("audio/matn.mp3", r); }
    return Promise.all(old.map(k => caches.delete(k)));
  })
    .then(() => self.clients.claim()));
});

/* الصوت: يُجاب على طلبات المقاطع (Range) من النسخة المخزّنة ليعمل التنقل في التلاوة دون إنترنت */
async function rangeFrom(req, res) {
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  if (!m) return res;
  /* Blob بدل arrayBuffer: لا يُنسخ الملف كله (٨ م.ب) إلى الذاكرة عند كل تقديم أو تأخير في التلاوة */
  const blob = await res.blob(), n = blob.size;
  const s = m[1] ? +m[1] : Math.max(0, n - +m[2]), e = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (!(s >= 0 && s <= e && s < n)) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${n}` } });
  return new Response(blob.slice(s, e + 1), { status: 206, headers: {
    "Content-Type": res.headers.get("Content-Type") || "audio/mpeg",
    "Content-Range": `bytes ${s}-${e}/${n}`, "Content-Length": String(e - s + 1), "Accept-Ranges": "bytes" } });
}

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (url.origin === location.origin) {
    if (req.mode === "navigate") {
      /* الصفحة: من الشبكة أولًا لتصل التحديثات، ومن المخزّن دون إنترنت */
      /* صفحات الأبواب الثابتة (bab/N/) تُخزَّن باسمها، والصفحة الرئيسية باسم index.html */
      const home = new URL(self.registration.scope).pathname, isHome = url.pathname === home || url.pathname === home + "index.html";
      e.respondWith(fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) { const c = r.clone(); caches.open(SHELL).then(x => x.put(isHome ? "index.html" : req, c)); } return r; })
        .catch(() => isHome ? caches.match("index.html") : caches.match(req).then(m => m || caches.match("index.html"))));
      return;
    }
    if (url.pathname.endsWith("/firebase-config.js")) {
      e.respondWith(fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) { const c = r.clone(); caches.open(SHELL).then(x => x.put("firebase-config.js", c)); } return r; })
        .catch(() => caches.match("firebase-config.js")));
      return;
    }
    if (url.pathname.endsWith(".mp3")) {
      e.respondWith(caches.match(url.pathname.replace(/^.*\/audio\//, "audio/"), { ignoreSearch: true })
        .then(r => r ? rangeFrom(req, r) : fetch(req)));
      return;
    }
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(n => {
      if (n.ok && n.status === 200) { const c = n.clone(); caches.open(RUNTIME).then(x => x.put(req, c)); } return n; })));
    return;
  }
  /* الخطوط ومكتبة Firebase: تُخزَّن عند أول تحميل */
  if (/^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname) || url.href.startsWith("https://www.gstatic.com/firebasejs/")) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => {
      if (n.ok || n.type === "opaque") { const c = n.clone(); caches.open(RUNTIME).then(x => x.put(req, c)); } return n; })));
  }
});

/* إشعار الورد القادم من الخادم (Firebase Cloud Messaging) */
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  const n = d.notification || d.data || {};
  /* رابط الإشعار (سؤال اليوم، الحلقة، صفحة التحفة) يأتي في fcmOptions.link أو click_action؛ ويُقبل من نطاق الموقع فقط */
  let link = (d.fcmOptions && d.fcmOptions.link) || n.click_action || (d.data && d.data.link) || "";
  if (!link.startsWith(self.registration.scope)) link = self.registration.scope + "#home";
  e.waitUntil(self.registration.showNotification(n.title || "حان وقت وردك في روضة التجويد", { body: n.body || "راجع أبياتك وأكمل وردك اليوم.", icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: n.tag || "jz-wird", lang: "ar", dir: "rtl", data: { url: link } }));
});

/* فتح الموقع عند الضغط على تنبيه الورد */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.startsWith(self.registration.scope) && "focus" in w) { w.navigate(url).catch(() => {}); return w.focus(); }
    return clients.openWindow(url);
  }));
});
