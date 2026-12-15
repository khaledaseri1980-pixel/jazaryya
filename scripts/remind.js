/* يرسل تذكير الورد اليومي وإشعارات الحلقات لكل جهاز فعّل الإشعارات، في وقته (يُشغَّل من GitHub Actions كل ربع ساعة).
   يحتاج السرّ FIREBASE_SA: محتوى ملف مفتاح حساب الخدمة من Firebase (Project settings ← Service accounts). */
const admin = require("firebase-admin");
const sa = process.env.FIREBASE_SA;
if (!sa) { console.log("FIREBASE_SA غير موجود؛ لا إرسال."); process.exit(0); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(sa)) });
const db = admin.firestore(), ms = admin.messaging();
const WIN = 180;
const DQ = (() => { try { return require("./dq.json"); } catch (e) { return { j: [], t: [] }; } })();
const BASE = "https://khaledaseri1980-pixel.github.io/jazaryya/"; // يُرسل خلال ٣ ساعات من الموعد إن تأخر التشغيل
(async () => {
  const now = new Date(), nm = now.getUTCHours() * 60 + now.getUTCMinutes();
  const snap = await db.collection("push").where("on", "==", true).get();
  let sent = 0, bad = 0, hsent = 0;
  /* إشعارات الحلقات تعمل فقط إذا شغّل صاحب الموقع مفتاح الحلقات (tmode) */
  let tmode = false;
  try { const p = await db.doc("site/pub").get(); tmode = p.exists && (JSON.parse(p.get("j") || "{}").on || []).includes("tmode"); } catch (e) {}
  const HQ = {}, MB = {};
  const hqGet = async c => (c in HQ ? HQ[c] : (HQ[c] = await db.doc("halaqat/" + c).get().then(r => r.exists ? r.data() : null).catch(() => null)));
  const mbGet = async (c, u) => { const k = c + "/" + u; return k in MB ? MB[k] : (MB[k] = await db.doc("halaqat/" + c + "/members/" + u).get().then(r => r.exists ? r.data() : null).catch(() => null)); };
  const drop = async (d, e) => {
    const c = e && (e.code || (e.errorInfo && e.errorInfo.code)) || "";
    if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(c)) { await d.ref.delete().catch(() => {}); bad++; return true; }
    console.log("send error", c); return false;
  };
  for (const d of snap.docs) {
    const x = d.data();
    /* إشعارات الحلقة: تكليف جديد أو إعلان جديد من المعلّم، لعضو مقبول فقط */
    if (tmode && x.u && Array.isArray(x.hq) && x.hq.length) {
      const hs = x.hs || {}, up = {};
      let gone = false;
      for (const c of x.hq.slice(0, 10)) {
        if (!/^[A-Z0-9]{6}$/.test(c)) continue;
        const H = await hqGet(c); if (!H) continue;
        const staff = H.own === x.u || (H.as || []).includes(x.u);
        const M = staff ? null : await mbGet(c, x.u);
        if (!staff && !(M && M.ok === true)) continue;
        const ids = (H.tk || []).map(t => String(t.i || "")).filter(Boolean), ann = String(H.ann || ""), prev = hs[c];
        up["hs." + c] = { t: ids, a: ann };
        if (!prev || staff) continue; // أول مرة: نحفظ الحالة دون إرسال، والمعلّم لا يُشعَر بما كتبه
        const nw = (H.tk || []).filter(t => t.i && !(prev.t || []).includes(String(t.i)));
        const nm2 = String(H.nm || "حلقتي").slice(0, 60);
        let note = null;
        if (nw.length) note = { title: nw.length > 1 ? `${nw.length} تكليفات جديدة في «${nm2}»` : `تكليف جديد في «${nm2}»`, body: nw.map(t => String(t.t || "")).filter(Boolean).join("، ").slice(0, 180) || "افتح حلقتك لترى التكليف." };
        else if (ann && ann !== prev.a) note = { title: `إعلان من معلّم «${nm2}»`, body: ann.slice(0, 180) };
        if (!note) continue;
        try {
          const pre = x.mt === "t" ? "tuhfa/" : "";
          await ms.send({ token: x.tk, webpush: { notification: Object.assign(note, { icon: BASE + "icons/icon-192.png", dir: "rtl", lang: "ar", tag: "jz-hq-" + c }), fcmOptions: { link: BASE + pre + "#hqtab" } } });
          hsent++;
        } catch (e) { if (await drop(d, e)) { gone = true; break; } }
      }
      if (gone) continue;
      if (Object.keys(up).length) await d.ref.update(up).catch(() => {});
    }
    if (x.w === false) continue; // التذكير اليومي موقوف على هذا الجهاز
    const s = (x.h | 0) * 60 + (x.m | 0), diff = (nm - s + 1440) % 1440;
    if (diff >= WIN) continue;
    const day = new Date(now.getTime() - diff * 60000).toISOString().slice(0, 10);
    if (x.last === day) continue;
    try {
      const mt = x.mt === "t" ? "t" : "j", pre = mt === "t" ? "tuhfa/" : "", P = DQ[mt] || [];
      const dn = Math.floor(new Date(day + "T12:00:00Z").getTime() / 864e5), q = x.q && P.length ? P[dn % P.length] : null;
      const note = q ? { title: "سؤال اليوم · روضة التجويد", body: q[2] + "\nاضغط لتجيب، ثم أكمل وردك." } : { title: "حان وقت وردك في روضة التجويد", body: "راجع أبياتك وأكمل وردك اليوم." };
      await ms.send({ token: x.tk, webpush: { notification: Object.assign(note, { icon: BASE + "icons/icon-192.png", dir: "rtl", lang: "ar", tag: "jz-wird" }), fcmOptions: { link: BASE + pre + (q ? "#dq=" + q[0] + "." + q[1] : "#home") } } });
      await d.ref.update({ last: day }); sent++;
    } catch (e) { await drop(d, e); }
  }
  /* ردود صاحب الموقع على الاستفسارات: إشعار لجهاز المرسل (tk) ولأجهزة حسابه المسجّلة للتذكير (u) */
  let rsent = 0;
  try {
    const fq = await db.collection("feedback").where("rpn", "==", false).limit(100).get();
    for (const f of fq.docs) {
      const x = f.data(), toks = new Set();
      if (x.tk) toks.add(x.tk);
      if (x.u) { try { (await db.collection("push").where("u", "==", x.u).get()).docs.forEach(p => p.get("tk") && toks.add(p.get("tk"))); } catch (e) {} }
      const pre = String(x.page || "").includes("tuhfa") ? "tuhfa/" : "";
      for (const tk of toks) {
        try { await ms.send({ token: tk, webpush: { notification: { title: "وصلك ردّ على استفسارك", body: String(x.rp || "").slice(0, 180), icon: BASE + "icons/icon-192.png", dir: "rtl", lang: "ar", tag: "jz-rp-" + f.id }, fcmOptions: { link: BASE + pre + "#myq" } } }); rsent++; }
        catch (e) { console.log("reply send error", e && (e.code || (e.errorInfo && e.errorInfo.code))); }
      }
      await f.ref.update({ rpn: true }).catch(() => {});
    }
  } catch (e) { console.log("replies error", e && e.message); }
  console.log(`sent ${sent}, halaqa ${hsent}, replies ${rsent}, removed ${bad}, devices ${snap.size}`);
})().catch(e => { console.error(e); process.exit(1); });
