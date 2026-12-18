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
 /* بيانات التحفة تلزم صفحة tuhfa/ فقط */
 const full=out;out=out.replace(/<script>window\.TU=[\s\S]*?<\/script>/,'').replace(/<script>window\.TUX=[\s\S]*?<\/script>/,'');if(out.length==full.length)throw new Error('TU block');
 fs.writeFileSync(R+'/index.html',out);
 /* صفحة متن تحفة الأطفال tuhfa/: نفس الصفحة، تُحدّد المتنَ من المسار، وكل الروابط النسبية تعود للجذر بـ <base> */
 const TD='شرح متن تحفة الأطفال والغلمان للشيخ سليمان الجمزوري: ٦١ بيتًا مشكولة مع شرح كل بيت، وتلاوة الشيخ سعد الغامدي وغيره، وأمثلة قرآنية، واختبارات، وخطة حفظ.';
 let t=full.replace('<head>','<head><base href="../">');
 t=t.replace(/<title>[^<]*<\/title>/,'<title>شرح تحفة الأطفال للجمزوري | روضة التجويد</title>')
  .replace(/(<meta name="description" content=")[^"]*/,'$1'+TD).replace(/(<meta property="og:description" content=")[^"]*/,'$1'+TD).replace(/(<meta name="twitter:description" content=")[^"]*/,'$1'+TD)
  .replace(/(<meta property="og:title" content=")[^"]*/,'$1شرح تحفة الأطفال للجمزوري').replace(/(<meta name="twitter:title" content=")[^"]*/,'$1شرح تحفة الأطفال للجمزوري')
  .replace(/(<meta name="keywords" content=")[^"]*/,'$1شرح تحفة الأطفال, تحفة الأطفال, متن التحفة, الجمزوري, تجويد, أحكام النون الساكنة والتنوين, أحكام الميم الساكنة, المدود, حفظ التحفة')
  .replace(/<link rel="canonical" href="[^"]*">/,'<link rel="canonical" href="https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/">')
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,()=>"<script type=\"application/ld+json\">[{\"@context\": \"https://schema.org\", \"@type\": \"Course\", \"name\": \"شرح تحفة الأطفال في التجويد\", \"description\": \"شرح متن تحفة الأطفال والغلمان للشيخ سليمان الجمزوري: ٦١ بيتًا مشكولة مع شرح كل بيت، وتلاوة الشيخ سعد الغامدي وغيره، وأمثلة قرآنية، واختبارات، وخطة حفظ.\", \"inLanguage\": \"ar\", \"url\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/\", \"isAccessibleForFree\": true, \"about\": [\"التجويد\", \"الجمزوري\"], \"provider\": {\"@type\": \"Organization\", \"name\": \"روضة التجويد\", \"sameAs\": \"https://khaledaseri1980-pixel.github.io/jazaryya/\"}, \"hasCourseInstance\": {\"@type\": \"CourseInstance\", \"courseMode\": \"online\", \"courseWorkload\": \"PT10H\"}, \"hasPart\": [{\"@type\": \"LearningResource\", \"name\": \"المقدمة\", \"url\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/bab/1/\"}, {\"@type\": \"LearningResource\", \"name\": \"أحكام النون الساكنة والتنوين\", \"url\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/bab/2/\"}, {\"@type\": \"LearningResource\", \"name\": \"حكم النون والميم المشددتين\", \"url\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/bab/3/\"}, {\"@type\": \"LearningResource\", \"name\": \"أحكام الميم الساكنة\", \"url\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/bab/4/\"}, {\"@type\": \"LearningResource\", \"name\": \"حكم لام أل ولام الفعل\", \"url\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/bab/5/\"}, {\"@type\": \"LearningResource\", \"name\": \"المثلان والمتقاربان والمتجانسان\", \"url\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/bab/6/\"}, {\"@type\": \"LearningResource\", \"name\": \"أقسام المد\", \"url\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/bab/7/\"}, {\"@type\": \"LearningResource\", \"name\": \"أحكام المد\", \"url\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/bab/8/\"}, {\"@type\": \"LearningResource\", \"name\": \"أقسام المد اللازم\", \"url\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/bab/9/\"}, {\"@type\": \"LearningResource\", \"name\": \"الخاتمة\", \"url\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/bab/10/\"}], \"image\": \"https://khaledaseri1980-pixel.github.io/jazaryya/tuhfa/og.jpg\"}]</script>").replace(/jazaryya\/og\.jpg/g,'jazaryya/tuhfa/og.jpg');
 if(!t.includes('<base href="../">')||!t.includes('tuhfa/">'))throw new Error('tuhfa page');
 fs.mkdirSync(R+'/tuhfa',{recursive:true});fs.writeFileSync(R+'/tuhfa/index.html',t);
 const m=await terser.minify(fs.readFileSync(R+'/src/sw.js','utf8'),TO);fs.writeFileSync(R+'/sw.js',m.code);
 console.log('built index.html',(Buffer.byteLength(out)/1024).toFixed(0)+'KB from',(Buffer.byteLength(fs.readFileSync(R+'/src/index.html'))/1024).toFixed(0)+'KB');
})().catch(e=>{console.error('BUILD FAILED:',e.message||e);process.exit(1)});
