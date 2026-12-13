/* يرسل تذكير الورد اليومي لكل جهاز فعّل الإشعارات، في وقته (يُشغَّل من GitHub Actions كل ربع ساعة).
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
  let sent = 0, bad = 0;
  for (const d of snap.docs) {
    const x = d.data(), s = (x.h | 0) * 60 + (x.m | 0), diff = (nm - s + 1440) % 1440;
    if (diff >= WIN) continue;
    const day = new Date(now.getTime() - diff * 60000).toISOString().slice(0, 10);
    if (x.last === day) continue;
    try {
      const mt = x.mt === "t" ? "t" : "j", pre = mt === "t" ? "tuhfa/" : "", P = DQ[mt] || [];
      const dn = Math.floor(new Date(day + "T12:00:00Z").getTime() / 864e5), q = x.q && P.length ? P[dn % P.length] : null;
      const note = q ? { title: "سؤال اليوم · روضة التجويد", body: q[2] + "\nاضغط لتجيب، ثم أكمل وردك." } : { title: "حان وقت وردك في روضة التجويد", body: "راجع أبياتك وأكمل وردك اليوم." };
      await ms.send({ token: x.tk, webpush: { notification: Object.assign(note, { icon: BASE + "icons/icon-192.png", dir: "rtl", lang: "ar", tag: "jz-wird" }), fcmOptions: { link: BASE + pre + (q ? "#dq=" + q[0] + "." + q[1] : "#home") } } });
      await d.ref.update({ last: day }); sent++;
    } catch (e) {
      const c = e && (e.code || (e.errorInfo && e.errorInfo.code)) || "";
      if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(c)) { await d.ref.delete().catch(() => {}); bad++; }
      else console.log("send error", c);
    }
  }
  console.log(`sent ${sent}, removed ${bad}, devices ${snap.size}`);
})().catch(e => { console.error(e); process.exit(1); });
