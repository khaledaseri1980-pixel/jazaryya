/* يبني الصفحة المنشورة index.html (مضغوطة ومشوّشة) من المصدر المقروء src/index.html، وsw.js من src/sw.js.
   عدّل دائمًا الملفين في src/ ثم شغّل: npm run build  (أو node scripts/build.js) */
const fs=require('fs'),path=require('path'),{minify}=require('html-minifier-terser'),terser=require('terser');
const R=path.join(__dirname,'..');
const TO={compress:{passes:2},mangle:true,format:{comments:false}};
(async()=>{
 let src=fs.readFileSync(R+'/src/index.html','utf8');
 /* السكربتات المضمّنة: تُشوَّش واحدًا واحدًا، ويتوقف البناء عند أي خطأ */
 const parts=[];let k=0;
 src=src.replace(/<script>([\s\S]*?)<\/script>/g,(m,code)=>{parts.push(code);return `<script>@@JS${k++}@@</script>`});
 const js=[];for(const c of parts){const r=await terser.minify(c,{...TO,toplevel:c.length>5000});js.push(r.code.replace(/<\/script/gi,'<\\/script'))}
 let out=await minify(src,{collapseWhitespace:true,conservativeCollapse:true,removeComments:true,minifyCSS:true,minifyJS:false,keepClosingSlash:true});
 out=out.replace(/@@JS(\d+)@@/g,(m,i)=>js[+i]);
 fs.writeFileSync(R+'/index.html',out);
 const m=await terser.minify(fs.readFileSync(R+'/src/sw.js','utf8'),TO);fs.writeFileSync(R+'/sw.js',m.code);
 console.log('built index.html',(Buffer.byteLength(out)/1024).toFixed(0)+'KB from',(Buffer.byteLength(fs.readFileSync(R+'/src/index.html'))/1024).toFixed(0)+'KB');
})().catch(e=>{console.error('BUILD FAILED:',e.message||e);process.exit(1)});
