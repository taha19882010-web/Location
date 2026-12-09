# منظومة متابعة الفريق

موقع ثابت (HTML) بيشتغل على **Supabase** (قاعدة بيانات + تخزين ملفات + تسجيل دخول) ومنشور على **Vercel**.

## 1) إعداد Supabase
1. أنشئ مشروع جديد على supabase.com.
2. من **SQL Editor** الصق محتوى `supabase.sql` واضغط Run.
3. من **Authentication → Users → Add user** أنشئ حساب (إيميل + كلمة سر) لكل مستخدم.
4. من **Authentication → Sign In / Providers** أوقف **Allow new users to sign up** عشان محدش يسجّل لوحده.
5. من **Project Settings → API** انسخ **Project URL** و **anon public key**.

## 2) ضبط المشروع
افتح `config.js` وحط الرابط والمفتاح مكان `YOUR-...`.

## 3) الرفع على GitHub
```
git init
git add .
git commit -m "team tracker"
git branch -M main
git remote add origin https://github.com/USERNAME/team-tracker.git
git push -u origin main
```

## 4) النشر على Vercel
1. vercel.com → **Add New → Project** → اختار المستودع.
2. **Framework Preset: Other**، سيب Build Command فاضي، و Output Directory فاضي (أو `.`).
3. اضغط **Deploy**.

## ملاحظات
- المفتاح `anon` عام بطبيعته، والحماية الفعلية من سياسات الصلاحيات (RLS) في `supabase.sql`: الدخول بحساب مسجّل بس.
- ملفات الوورد بتتخزن في bucket اسمه `files` ورابطها عام لكن غير قابل للتخمين.
- بيانات التسجيل القديمة على منصة Claude مبتتنقلش تلقائيًا، الموظفين بس بيتضافوا من `supabase.sql`.
