const fs=require('fs'),path=require('path');const R=require('path').join(__dirname,'..');const BASE='https://khaledaseri1980-pixel.github.io/jazaryya/';
let s=fs.readFileSync(R+'/src/index.html','utf8');
const i=s.indexOf('const ALL=[');const j=s.indexOf('\n];',i);const ALL=new Function(s.slice(i,j+3)+';return ALL')();
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const strip=h=>String(h).replace(/<[^>]+>/g,'');
const TOT=ALL.reduce((a,c)=>a+c.v.length,0);
const css=`*{box-sizing:border-box}body{margin:0;font:17px/1.8 "IBM Plex Sans Arabic",Tahoma,sans-serif;color:#1d1615;background:#fff}header{background:#5b1a24;color:#fbeee6;padding:18px 5vw}header a{color:#e0b04e;text-decoration:none;font-weight:700}h1{font:700 clamp(30px,5vw,44px)/1.3 Amiri,serif;margin:8px 0}main{max-width:900px;margin:auto;padding:20px 5vw 60px}.v{border:1px solid #e6d8d4;border-radius:14px;padding:14px 16px;margin:12px 0}.v .t{font:clamp(19px,2.6vw,23px)/2 Amiri,serif;color:#8a1b2b;display:grid;grid-template-columns:1fr 1fr;gap:4px 20px}.v .n{color:#b07d1a;font-weight:700}.v p{margin:6px 0 0}.cta{display:inline-block;background:#b07d1a;color:#1d1615;font-weight:700;padding:10px 20px;border-radius:999px;text-decoration:none;margin:10px 0}nav.pg{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:24px}nav.pg a,footer a{color:#8a1b2b}ul{padding-inline-start:20px}footer{border-top:1px solid #e6d8d4;padding:16px 5vw;font-size:14px;color:#6b5d59}footer ol{columns:2;font-size:15px}@media(max-width:600px){.v .t{grid-template-columns:1fr}footer ol{columns:1}}`;
const list=cur=>`<ol>${ALL.map((c,k)=>`<li>${k==cur?`<b>${c.t}</b>`:`<a href="${BASE}bab/${k+1}/">${c.t}</a>`}</li>`).join('')}</ol>`;
ALL.forEach((c,k)=>{const n=k+1,url=`${BASE}bab/${n}/`,a=c.v[0][0],b=c.v[c.v.length-1][0];
 const title=`شرح ${c.t} – الباب ${ar(n)} من المقدمة الجزرية (الأبيات ${ar(a)}–${ar(b)})`;
 const desc=strip(`${c.d} شرح الأبيات ${ar(a)}–${ar(b)} من متن المقدمة الجزرية لابن الجزري في التجويد، مع التلاوة والاختبارات.`).slice(0,300);
 const ld={"@context":"https://schema.org","@type":"LearningResource","name":title,"description":desc,"inLanguage":"ar","url":url,"image":BASE+"og.jpg","learningResourceType":"شرح","educationalLevel":"مبتدئ","about":["التجويد","المقدمة الجزرية","ابن الجزري"],"isPartOf":{"@type":"Course","name":"شرح المقدمة الجزرية","url":BASE},"author":{"@type":"Person","name":"محمد بن الجزري"},"position":n};
 const bc={"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"شرح المقدمة الجزرية","item":BASE},{"@type":"ListItem","position":2,"name":c.t,"item":url}]};
 const html=`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="google-site-verification" content="fCxFxUbrWr-s9TYtRqPeAKRpP98Q_1KpqHHWgbHbL6Y">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#5b1a24"><link rel="icon" href="../../icons/icon-192.png" type="image/png">
<meta property="og:type" content="article"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="شرح المقدمة الجزرية">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${BASE}og.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;700&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="application/ld+json">${JSON.stringify(bc)}</script>
<style>${css}</style>
</head>
<body>
<header><a href="${BASE}">شرح المقدمة الجزرية</a><h1>${esc(c.t)}</h1><p>الباب ${ar(n)} من ${ar(ALL.length)} · الأبيات ${ar(a)}–${ar(b)}</p></header>
<main>
<p>${c.d}</p>
<a class="cta" href="${BASE}#ch${n}">افتح الباب في الموقع التفاعلي: التلاوة والحفظ والاختبار ←</a>
<h2>الأبيات وشرحها</h2>
${c.v.map(v=>`<article class="v" id="b${v[0]}"><div class="t"><span><span class="n">${ar(v[0])}.</span> ${v[1]}</span><span>${v[2]}</span></div><p>${v[3]}</p></article>`).join('\n')}
${c.pts&&c.pts.length?`<h2>خلاصة الباب</h2><ul>${c.pts.map(p=>`<li>${p}</li>`).join('')}</ul>`:''}
<nav class="pg">${k>0?`<a href="${BASE}bab/${k}/">→ ${ALL[k-1].t}</a>`:'<span></span>'}${k<ALL.length-1?`<a href="${BASE}bab/${k+2}/">${ALL[k+1].t} ←</a>`:`<a href="${BASE}">الموقع التفاعلي ←</a>`}</nav>
</main>
<footer><b>أبواب المقدمة الجزرية</b>${list(k)}<p>المتن للإمام محمد بن الجزري (٧٥١–٨٣٣هـ). <a href="${BASE}">شرح المقدمة الجزرية التفاعلي</a></p></footer>
<script data-goatcounter="https://jazaryya.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
</body>
</html>
`;fs.mkdirSync(`${R}/bab/${n}`,{recursive:true});fs.writeFileSync(`${R}/bab/${n}/index.html`,html)});
const today=new Date().toISOString().slice(0,10);
fs.writeFileSync(R+'/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${BASE}</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>
<url><loc>${BASE}tuhfa/</loc><lastmod>${today}</lastmod><priority>0.9</priority></url>
${ALL.map((c,k)=>`<url><loc>${BASE}bab/${k+1}/</loc><lastmod>${today}</lastmod><priority>0.8</priority></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(R+'/robots.txt',`User-agent: *\nAllow: /\nDisallow: /jazaryya/beta/\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log('pages',ALL.length,'verses',TOT);
