# 🎨 أمثلة استخدام اللوجو

## 📋 الاستخدامات المختلفة للوجو

### 1. في الـ Header الرئيسي
```tsx
// في Layout.tsx - تم تطبيقه بالفعل
<Link href="/">
  <Logo size="md" variant="full" className="cursor-pointer hover:opacity-80 transition-opacity" />
</Link>
```

### 2. في صفحة تسجيل الدخول
```tsx
// في AuthModal.tsx أو صفحة Login
<div className="text-center mb-6">
  <Logo size="lg" variant="full" className="mx-auto" />
  <h2 className="mt-4 text-2xl font-bold">مرحباً بك في روائع المعرفة</h2>
</div>
```

### 3. في الـ Footer
```tsx
// في Footer component
<div className="flex flex-col items-center">
  <Logo size="sm" variant="icon" />
  <p className="mt-2 text-sm text-gray-600">© 2024 روائع المعرفة</p>
</div>
```

### 4. في Loading Screen
```tsx
// في Loading component
<div className="flex flex-col items-center justify-center min-h-screen">
  <Logo size="xl" variant="full" className="animate-pulse" />
  <p className="mt-4 text-gray-600">جاري التحميل...</p>
</div>
```

### 5. في الـ Mobile Menu
```tsx
// في Sheet/Drawer للموبايل
<div className="p-4 border-b">
  <Logo size="md" variant="text" />
</div>
```

### 6. في Email Templates
```tsx
// في email header
<div style="text-align: center; padding: 20px;">
  <Logo size="lg" variant="full" />
  <h1>شكراً لك على طلبك</h1>
</div>
```

## 🎯 الحالات المختلفة

### عند عدم وجود ملف الصورة:
سيظهر اللوجو الاحتياطي تلقائياً:
- **Full Logo:** أيقونة "R" + نص "روائع المعرفة ROEIA"
- **Icon Only:** مربع ملون بحرف "R"
- **Text Only:** نص فقط بدون صورة

### على الشاشات الصغيرة:
```tsx
// تبديل تلقائي حسب حجم الشاشة
<div className="flex items-center">
  <div className="hidden md:block">
    <Logo size="md" variant="full" />
  </div>
  <div className="md:hidden">
    <Logo size="sm" variant="icon" />
  </div>
</div>
```

### في الوضع المظلم:
```tsx
// اللوجو يتكيف تلقائياً مع الألوان
<div className="dark:bg-gray-900">
  <Logo size="md" variant="full" className="dark:filter dark:invert" />
</div>
```

## 🔧 تخصيص إضافي

### إضافة تأثيرات حركية:
```tsx
<Logo 
  size="md" 
  variant="full" 
  className="hover:scale-105 transition-transform duration-300" 
/>
```

### مع خلفية ملونة:
```tsx
<div className="bg-primary p-4 rounded-lg">
  <Logo 
    size="lg" 
    variant="full" 
    className="filter brightness-0 invert" // يجعل اللوجو أبيض
  />
</div>
```

### في Card أو Modal:
```tsx
<Card className="p-6">
  <div className="flex items-center mb-4">
    <Logo size="sm" variant="icon" />
    <h3 className="mr-3 text-lg font-bold">إشعار من روائع المعرفة</h3>
  </div>
  <p>محتوى الرسالة...</p>
</Card>
```

## 📱 في تطبيق الموبايل

### React Native:
```tsx
// في mobile-app
import Logo from '../components/Logo';

// في الـ Header
<View style={styles.header}>
  <Logo size="md" variant="icon" />
  <Text style={styles.title}>روائع المعرفة</Text>
</View>
```

### في Splash Screen:
```tsx
<View style={styles.splash}>
  <Logo size="xl" variant="full" />
  <ActivityIndicator style={styles.loader} />
</View>
```

## 🎨 نصائح التصميم

### 1. المساحات:
- اترك مساحة كافية حول اللوجو
- لا تضع نصوص أو عناصر قريبة جداً

### 2. الأحجام:
- استخدم `sm` للأيقونات الصغيرة
- استخدم `md` للـ headers العادية
- استخدم `lg` للصفحات المهمة
- استخدم `xl` للـ splash screens

### 3. الألوان:
- اللوجو يتكيف مع ألوان الموقع تلقائياً
- استخدم `filter` CSS للتحكم في الألوان عند الحاجة

### 4. الاستجابة:
- اختبر اللوجو على جميع أحجام الشاشات
- استخدم أحجام مختلفة للموبايل والديسكتوب

---

**بهذه الطريقة ستحصل على لوجو متسق وجميل في جميع أنحاء التطبيق! 🎨**