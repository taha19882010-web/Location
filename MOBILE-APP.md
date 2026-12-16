# تطبيق منظومة متابعة الفريق — Android & iOS

هذا المسار يجهّز تطبيق Capacitor للنظامين مع إبقاء واجهة الويب وواجهات API وقاعدة بيانات Neon الحالية هي المصدر الموحد للبيانات.

## الهوية والتكامل
- App ID: `eg.teamtracker.location`
- App name: منظومة متابعة الفريق
- Production origin: https://location-active-a34b.vercel.app
- لا توجد قاعدة بيانات منفصلة للتطبيق؛ تسجيل الدخول والصلاحيات والبيانات تظل عبر نفس خادم Vercel وNeon.

## تجهيز بيئة التطوير
1. تثبيت Node.js 22 أو أحدث متوافق مع المشروع.
2. تشغيل `npm install`.
3. إضافة منصة Android: `npm run cap:add:android`.
4. إضافة منصة iOS على جهاز macOS فقط: `npm run cap:add:ios`.
5. تشغيل `npm run cap:sync`.
6. فتح Android Studio عبر `npm run cap:open:android` أو Xcode عبر `npm run cap:open:ios`.

## ملاحظات الإصدار
- ملف `capacitor.config.ts` يوجّه التطبيق إلى عنوان الإنتاج الحالي، لذلك يستخدم نفس الجلسات والحسابات والصلاحيات.
- يتطلب إخراج APK/AAB إعداد Android SDK وتوقيع إصدار الإنتاج.
- يتطلب إخراج IPA/App Store جهاز macOS وXcode وحساب Apple Developer وشهادات التوقيع.
- مجلدات Android وiOS يتم إنشاؤها بأوامر Capacitor في بيئة البناء؛ لم يتم تضمين مفاتيح توقيع أو بيانات اعتماد في المستودع.
- ملف `www/index.html` شاشة احتياطية محلية في حالة تعذر تحميل عنوان الخدمة.
