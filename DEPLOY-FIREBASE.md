# 🚀 نشر التطبيق على Firebase

## الخطوات المطلوبة:

### 1. إعداد Firebase
```bash
# تثبيت Firebase CLI
npm install -g firebase-tools

# تسجيل الدخول
firebase login

# إنشاء مشروع Firebase جديد
firebase init
```

### 2. إعداد ملفات النشر

#### إنشاء `firebase.json`:
```json
{
  "hosting": {
    "public": "dist/public",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "/api/**",
        "function": "api"
      },
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  },
  "functions": {
    "source": "functions",
    "runtime": "nodejs18"
  }
}
```

#### إنشاء `functions/package.json`:
```json
{
  "name": "functions",
  "scripts": {
    "build": "tsc",
    "serve": "npm run build && firebase emulators:start --only functions",
    "shell": "npm run build && firebase functions:shell",
    "start": "npm run shell",
    "deploy": "firebase deploy --only functions",
    "logs": "firebase functions:log"
  },
  "engines": {
    "node": "18"
  },
  "main": "lib/index.js",
  "dependencies": {
    "firebase-admin": "^11.8.0",
    "firebase-functions": "^4.3.1"
  },
  "devDependencies": {
    "typescript": "^4.9.0"
  }
}
```

### 3. تحويل الخادم إلى Firebase Functions

#### إنشاء `functions/src/index.ts`:
```typescript
import * as functions from 'firebase-functions';
import express from 'express';
// استيراد التطبيق الحالي
import app from '../../server/index';

export const api = functions.https.onRequest(app);
```

### 4. تحديث إعدادات البناء

#### تحديث `package.json`:
```json
{
  "scripts": {
    "build:firebase": "npm run build && npm run build:functions",
    "build:functions": "cd functions && npm run build",
    "deploy": "npm run build:firebase && firebase deploy"
  }
}
```

### 5. إعداد متغيرات البيئة في Firebase

```bash
# إعداد متغيرات البيئة
firebase functions:config:set database.url="YOUR_SUPABASE_URL"
firebase functions:config:set supabase.url="YOUR_SUPABASE_URL"
firebase functions:config:set supabase.key="YOUR_SUPABASE_ANON_KEY"
```

### 6. النشر

```bash
# بناء التطبيق
npm run build

# نشر على Firebase
firebase deploy
```

## البديل الأسهل: استخدام Vercel

### 1. إعداد Vercel
```bash
# تثبيت Vercel CLI
npm install -g vercel

# تسجيل الدخول
vercel login

# نشر التطبيق
vercel
```

### 2. إنشاء `vercel.json`:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server/index.ts",
      "use": "@vercel/node"
    },
    {
      "src": "client/**/*",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/server/index.ts"
    },
    {
      "src": "/(.*)",
      "dest": "/client/$1"
    }
  ],
  "env": {
    "DATABASE_URL": "@database_url",
    "SUPABASE_URL": "@supabase_url",
    "SUPABASE_ANON_KEY": "@supabase_anon_key"
  }
}
```

### 3. إعداد متغيرات البيئة في Vercel:
1. اذهب إلى Vercel Dashboard
2. اختر مشروعك
3. اذهب إلى Settings → Environment Variables
4. أضف المتغيرات المطلوبة

## ملاحظات مهمة:

### قبل النشر:
1. ✅ تأكد من إعداد Supabase
2. ✅ اختبر التطبيق محلياً
3. ✅ تحديث متغيرات البيئة
4. ✅ بناء التطبيق بنجاح

### بعد النشر:
1. اختبر جميع الوظائف
2. تحقق من الـ API endpoints
3. اختبر تسجيل الدخول والتسجيل
4. تحقق من رفع الملفات

### استكشاف الأخطاء:
- تحقق من logs في Firebase/Vercel
- تأكد من صحة متغيرات البيئة
- اختبر الاتصال بقاعدة البيانات
- تحقق من CORS settings

## الدعم:
إذا واجهت مشاكل في النشر، تحقق من:
1. Firebase/Vercel documentation
2. Supabase connection settings
3. Build logs للأخطاء
4. Network settings والـ CORS