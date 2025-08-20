# 📚 ROEIA - نظام إدارة المكتبة ونادي المعرفة

تطبيق ويب شامل لإدارة مكتبة إلكترونية مع نظام نادي المعرفة، مبني بـ React و Node.js.

## ✨ المميزات

### 🛒 إدارة المكتبة
- عرض وتصفح الكتب حسب الفئات
- نظام البحث والفلترة
- إدارة المخزون والأسعار
- نظام الطلبات والدفع (فودافون كاش، إنستاباي)
- تتبع حالة الطلبات

### 🎫 نادي المعرفة
- نظام أكواد العضوية (ROEIA + 4 أرقام)
- نظام الإحالة والمكافآت
- سحوبات شهرية ورحلات عمرة
- إدارة العضويات وتواريخ الانتهاء

### 👥 إدارة المستخدمين
- تسجيل الدخول والتسجيل
- ملفات المستخدمين الشخصية
- تاريخ الطلبات والعضويات

## 🚀 التشغيل السريع

### المتطلبات
- Node.js 18+ 
- npm أو yarn

### التثبيت والتشغيل
```bash
# تثبيت المكتبات
npm install

# إنشاء قاعدة البيانات والجداول
npm run db:generate
npm run db:push

# إضافة بيانات تجريبية
npm run db:seed

# تشغيل التطبيق
npm run dev
```

التطبيق سيعمل على: http://localhost:3000

## 🗄️ قاعدة البيانات

### الوضع الحالي: SQLite (للتطوير)
- قاعدة بيانات محلية سريعة
- مناسبة للتطوير والاختبار
- ملف `dev.db` في المجلد الرئيسي

### الانتقال إلى Supabase (للإنتاج)
```bash
# التبديل إلى Supabase
npm run switch:supabase

# العودة إلى SQLite
npm run switch:sqlite
```

راجع [SETUP-SUPABASE.md](./SETUP-SUPABASE.md) للتفاصيل الكاملة.

## 📁 هيكل المشروع

```
├── client/                 # تطبيق React الأمامي
│   ├── src/
│   │   ├── components/     # مكونات React
│   │   ├── pages/         # صفحات التطبيق
│   │   ├── hooks/         # React hooks مخصصة
│   │   └── lib/           # مكتبات مساعدة
├── server/                # خادم Node.js
│   ├── index.ts          # نقطة البداية
│   ├── routes.ts         # API routes
│   ├── db.ts             # إعدادات قاعدة البيانات
│   ├── seed.ts           # بيانات تجريبية
│   └── storage.ts        # إدارة الملفات
├── shared/               # كود مشترك
│   ├── schema.ts         # PostgreSQL schema
│   └── schema-sqlite.ts  # SQLite schema
├── mobile-app/           # تطبيق الموبايل (React Native)
└── scripts/              # سكريبتات مساعدة
```

## 🛠️ الأوامر المتاحة

```bash
# التطوير
npm run dev              # تشغيل التطبيق في وضع التطوير
npm run build            # بناء التطبيق للإنتاج
npm run start            # تشغيل التطبيق المبني

# قاعدة البيانات
npm run db:generate      # إنشاء migration files
npm run db:push          # تطبيق التغييرات على قاعدة البيانات
npm run db:seed          # إضافة بيانات تجريبية

# التبديل بين قواعد البيانات
npm run switch:supabase  # التبديل إلى Supabase
npm run switch:sqlite    # التبديل إلى SQLite

# فحص الكود
npm run check            # فحص TypeScript
```

## 🔧 التكنولوجيا المستخدمة

### Frontend
- **React 18** - مكتبة واجهة المستخدم
- **TypeScript** - لغة البرمجة
- **Tailwind CSS** - إطار عمل CSS
- **Radix UI** - مكونات UI
- **React Query** - إدارة البيانات
- **React Hook Form** - إدارة النماذج
- **Wouter** - التنقل بين الصفحات

### Backend
- **Node.js** - بيئة التشغيل
- **Express** - إطار عمل الخادم
- **TypeScript** - لغة البرمجة
- **Drizzle ORM** - إدارة قاعدة البيانات
- **bcrypt** - تشفير كلمات المرور
- **Multer** - رفع الملفات

### قاعدة البيانات
- **SQLite** (التطوير) - قاعدة بيانات محلية
- **PostgreSQL/Supabase** (الإنتاج) - قاعدة بيانات سحابية

## 📱 تطبيق الموبايل

يتضمن المشروع تطبيق موبايل مبني بـ React Native في مجلد `mobile-app/`.

## 🔐 الأمان

- تشفير كلمات المرور باستخدام bcrypt
- جلسات آمنة مع express-session
- التحقق من صحة البيانات باستخدام Zod
- حماية API endpoints

## 🚀 النشر

### Firebase Hosting
1. إنشاء مشروع Firebase جديد
2. تثبيت Firebase CLI
3. إعداد ملفات النشر
4. نشر التطبيق

### Supabase Database
1. إنشاء مشروع Supabase
2. تحديث متغيرات البيئة
3. تشغيل migrations
4. إعداد Row Level Security

## 📊 البيانات التجريبية

يتضمن التطبيق بيانات تجريبية:
- 5 فئات كتب
- 8 كتب متنوعة
- 2 مستخدم تجريبي
- 10 أكواد نادي معرفة
- طلب تجريبي واحد

**بيانات تسجيل الدخول التجريبية:**
- رقم الهاتف: `01234567890`
- كلمة المرور: `123456`

## 🤝 المساهمة

1. Fork المشروع
2. إنشاء branch جديد (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push إلى Branch (`git push origin feature/amazing-feature`)
5. فتح Pull Request

## 📄 الترخيص

هذا المشروع مرخص تحت رخصة MIT - راجع ملف [LICENSE](LICENSE) للتفاصيل.

## 📞 الدعم

إذا واجهت أي مشاكل أو لديك أسئلة:
1. تحقق من [SETUP-SUPABASE.md](./SETUP-SUPABASE.md) للمساعدة في إعداد قاعدة البيانات
2. راجع الـ issues في GitHub
3. أنشئ issue جديد إذا لم تجد الحل

---

**تم تطوير هذا المشروع بـ ❤️ لخدمة مجتمع القراءة العربي**