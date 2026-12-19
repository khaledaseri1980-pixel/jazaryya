/* المزامنة بين الأجهزة عبر Firebase (تسجيل الدخول بحساب Google وحفظ التقدّم في Firestore).
   هذه القيم عامة بطبيعتها في تطبيقات الويب، والحماية تأتي من قواعد Firestore (firestore.rules). */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDSiNK3AjycrMQwGEE_M7fne1Az8rILMo8",
  authDomain: "jazaryya.firebaseapp.com",
  projectId: "jazaryya",
  storageBucket: "jazaryya.firebasestorage.app",
  messagingSenderId: "458702354497",
  appId: "1:458702354497:web:45e6d3cc173d670f4c6ec0",
  measurementId: "G-0HXC0JJHB6",
  /* مفتاح موقع reCAPTCHA Enterprise لتفعيل App Check (اتركه فارغًا لتعطيله) */
  appCheckKey: "6LfpAkwuAAAAAG_hPKlN7-E5OG8sT9U-ODmb3HDT",
  /* مفتاح Web Push (Cloud Messaging ← Web Push certificates) لتفعيل إشعارات الورد والموقع مغلق */
  vapidKey: "BIsKtKy8bjuvpyGnjldDKaviVxWtwIPLrk64ciEqqOOvu2x43_Y6Mt2nIlBkNKAQlIyr_pRUc4b9XANVTdG6OUw"
};
