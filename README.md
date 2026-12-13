# شرح المقدمة الجزرية

موقع تفاعلي لشرح متن المقدمة الجزرية: الأبيات مع التلاوة والشرح والاختبارات وخطة الحفظ.
يعمل تطبيقًا قابلًا للتثبيت ودون إنترنت بعد أول زيارة.

## النشر (GitHub Pages)
Settings ← Pages ← Source: Deploy from a branch ← `main` / `(root)`.

## تفعيل المزامنة بين الأجهزة (Firebase)
1. أنشئ مشروعًا في https://console.firebase.google.com
2. Build ← Authentication ← Get started ← Sign-in method ← Google ← Enable.
3. Authentication ← Settings ← Authorized domains ← أضف `khaledaseri1980-pixel.github.io`.
4. Build ← Firestore Database ← Create database (Production mode)، ثم في Rules الصق محتوى `firestore.rules` واضغط Publish.
5. Project settings ← Your apps ← أيقونة الويب `</>` ← سجّل التطبيق وانسخ `firebaseConfig`.
6. ضعه في `firebase-config.js` مكان `null`.

بعدها يظهر في الإعدادات زر «الدخول بحساب Google». رمز النسخ والاستعادة يبقى متاحًا احتياطًا.

## عند تحديث الموقع
غيّر `VERSION` في `sw.js` ليحصل المثبّتون على الملفات الجديدة.

## البناء (مهم)
الملفان المنشوران `index.html` و`sw.js` **مولَّدان ومشوَّشان**: لا تعدّلهما. عدّل المصدر المقروء في `src/index.html` و`src/sw.js`، ثم شغّل:

```
npm install   # أول مرة فقط
npm run build
```

وارفع `VERSION` في `src/sw.js` عند كل تحديث. وصفحات الأبواب الثابتة تُولَّد بـ `node scripts/build-pages.js` من `src/index.html`.
