/* النسخة التجريبية في beta/ (https://khaledaseri1980-pixel.github.io/jazaryya/beta/)
   node scripts/beta.js build    ← ينسخ الموقع الأساسي إلى beta/ (يمحو تعديلات beta غير المنشورة)
   node scripts/beta.js promote  ← ينشر beta/ على الموقع الأساسي (بعد موافقة صاحب الموقع)
   التعديلات الجديدة تُكتب في beta/ أولًا، والصور والتلاوات تبقى في الجذر وتشير إليها beta بـ ../ */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), B = path.join(R, "beta");
const FILES = ["index.html", "sw.js", "firebase-config.js", "manifest.webmanifest", "privacy.html", "qr.svg"];
const BANNER = '<div class="betab" style="position:sticky;top:0;z-index:60;background:#b26a00;color:#fff;text-align:center;font:700 14px/1.6 system-ui,sans-serif;padding:4px 8px">نسخة تجريبية · التقدّم هنا منفصل عن <a href="../" style="color:#fff">الموقع الأساسي</a></div>';
const GC = '<script data-goatcounter="https://jazaryya.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>';
/* [في الأساسي, في التجريبي] */
const P = {
  "index.html": [['src="sl/', 'src="../sl/'], ['src="mk/${', 'src="../mk/${'], ['src:"audio/', 'src:"../audio/'],
    ['localStorage.getItem("jz")', 'localStorage.getItem("jzb")'], ['localStorage.setItem("jz",', 'localStorage.setItem("jzb",'],
    ["<head>\n", '<head>\n<meta name="robots" content="noindex,nofollow">\n'], ["<body>\n", "<body>\n" + BANNER + "\n"], [GC, "<!--gc-->"]],
  "sw.js": [['"jz-shell-"', '"jzb-shell-"'], ['"jz-runtime"', '"jzb-runtime"'], ['"mk/', '"../mk/'], ['"icons/', '"icons/']],
  "privacy.html": [[GC, "<!--gc-->"], ["<head>\n", '<head>\n<meta name="robots" content="noindex,nofollow">\n']],
};
const cnt = (s, a) => s.split(a).length - 1;
function conv(f, s, fwd) {
  for (const [a, b] of P[f] || []) { const [x, y] = fwd ? [a, b] : [b, a]; if (x == y) continue;
    if (cnt(s, y) && !cnt(s, x) && x.length < y.length && y.includes(x)) continue;
    if (!cnt(s, x)) throw new Error(`${f}: لم يوجد ${x.slice(0, 40)}`); s = s.split(x).join(y); }
  return s;
}
const mode = process.argv[2];
if (mode == "build") { fs.mkdirSync(B, { recursive: true }); fs.mkdirSync(path.join(B, "icons"), { recursive: true });
  for (const f of FILES) fs.writeFileSync(path.join(B, f), conv(f, fs.readFileSync(path.join(R, f), "utf8"), true));
  for (const f of fs.readdirSync(path.join(R, "icons"))) fs.copyFileSync(path.join(R, "icons", f), path.join(B, "icons", f));
  console.log("beta/ مبنية من الموقع الأساسي");
} else if (mode == "promote") {
  for (const f of FILES) fs.writeFileSync(path.join(R, f), conv(f, fs.readFileSync(path.join(B, f), "utf8"), false));
  console.log("نُقلت beta/ إلى الموقع الأساسي. شغّل: node scripts/build-pages.js ثم ارفع VERSION في sw.js إن لزم");
} else console.log("الاستعمال: node scripts/beta.js build|promote");
