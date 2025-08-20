# إعداد التطبيق مع Supabase

## الخطوات المطلوبة للانتقال من SQLite إلى Supabase:

### 1. إنشاء مشروع جديد في Supabase
1. اذهب إلى [supabase.com](https://supabase.com)
2. قم بتسجيل الدخول إلى حسابك
3. انقر على "New Project"
4. اختر Organization الخاص بك
5. أدخل اسم المشروع: `roeia-bookstore`
6. أدخل كلمة مرور قوية لقاعدة البيانات
7. اختر المنطقة الأقرب إليك
8. انقر على "Create new project"

### 2. الحصول على معلومات الاتصال
بعد إنشاء المشروع:
1. اذهب إلى Settings → Database
2. انسخ "Connection string" تحت "Connection parameters"
3. استبدل `[YOUR-PASSWORD]` بكلمة المرور التي أدخلتها

### 3. تحديث ملف .env
```env
# استبدل هذا السطر:
DATABASE_URL="file:./dev.db"

# بهذا السطر (مع رابط قاعدة البيانات الخاص بك):
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres"

# إضافة معلومات Supabase الإضافية:
SUPABASE_URL="https://[YOUR-PROJECT-REF].supabase.co"
SUPABASE_ANON_KEY="[YOUR-ANON-KEY]"
```

### 4. تحديث ملفات قاعدة البيانات
```bash
# 1. تثبيت postgres-js
npm install postgres-js

# 2. استبدال ملف db.ts
# انسخ محتوى server/db-supabase.ts إلى server/db.ts

# 3. تحديث schema
# استخدم shared/schema.ts بدلاً من shared/schema-sqlite.ts

# 4. تحديث drizzle config
# انسخ محتوى drizzle-supabase.config.ts إلى drizzle.config.ts
```

### 5. إنشاء الجداول في Supabase
```bash
# إنشاء migration files
npx drizzle-kit generate

# تطبيق التغييرات على قاعدة البيانات
npx drizzle-kit push
```

### 6. نقل البيانات (اختياري)
إذا كنت تريد نقل البيانات التجريبية:
```bash
# تشغيل seed script مع قاعدة البيانات الجديدة
npx tsx server/seed.ts
```

### 7. تشغيل التطبيق
```bash
npm run dev
```

## ملاحظات مهمة:

### الأمان:
- لا تشارك كلمة مرور قاعدة البيانات مع أحد
- استخدم Row Level Security (RLS) في Supabase
- قم بإعداد policies مناسبة للجداول

### الأداء:
- استخدم Connection Pooling
- قم بإنشاء indexes للاستعلامات المتكررة
- راقب استخدام قاعدة البيانات

### النشر:
- استخدم متغيرات البيئة في منصة النشر
- لا تضع معلومات قاعدة البيانات في الكود
- استخدم HTTPS دائماً في الإنتاج

## الحالة الحالية:
✅ التطبيق يعمل محلياً مع SQLite
✅ تم إنشاء البيانات التجريبية
✅ جاهز للانتقال إلى Supabase

## للمساعدة:
إذا واجهت أي مشاكل، تأكد من:
1. صحة رابط قاعدة البيانات
2. أن المشروع في Supabase نشط
3. أن كلمة المرور صحيحة
4. أن الشبكة تسمح بالاتصال بـ Supabase