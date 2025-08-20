# 🔥 سكريبت النشر على Firebase + إعداد APK

Write-Host "🔥 مرحباً بك في سكريبت نشر مؤسسة رؤية على Firebase!" -ForegroundColor Green
Write-Host ""

# التحقق من Firebase CLI
Write-Host "🔍 التحقق من Firebase CLI..." -ForegroundColor Yellow
try {
    $firebaseVersion = firebase --version
    Write-Host "✅ Firebase CLI موجود: $firebaseVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Firebase CLI غير موجود. جاري التثبيت..." -ForegroundColor Red
    npm install -g firebase-tools
    Write-Host "✅ تم تثبيت Firebase CLI" -ForegroundColor Green
}

Write-Host ""
Write-Host "📋 اختر العملية المطلوبة:" -ForegroundColor Cyan
Write-Host "1. إعداد مشروع Firebase جديد" -ForegroundColor White
Write-Host "2. بناء ونشر التطبيق" -ForegroundColor White
Write-Host "3. إنشاء APK للأندرويد" -ForegroundColor White
Write-Host "4. عمل كل شيء (الإعداد + النشر + APK)" -ForegroundColor White
Write-Host ""

$choice = Read-Host "اختر رقم (1-4)"

switch ($choice) {
    "1" {
        Write-Host "🔧 إعداد مشروع Firebase..." -ForegroundColor Green
        Write-Host ""
        Write-Host "📝 ستحتاج إلى:" -ForegroundColor Yellow
        Write-Host "   • حساب Google" -ForegroundColor White
        Write-Host "   • إنشاء مشروع جديد في Firebase Console" -ForegroundColor White
        Write-Host ""
        
        # تسجيل الدخول
        Write-Host "🔐 تسجيل الدخول إلى Firebase..." -ForegroundColor Green
        firebase login
        
        # إعداد المشروع
        Write-Host "🏗️  إعداد المشروع..." -ForegroundColor Green
        firebase init
        
        Write-Host "✅ تم إعداد المشروع!" -ForegroundColor Green
    }
    
    "2" {
        Write-Host "🔨 بناء ونشر التطبيق..." -ForegroundColor Green
        Write-Host ""
        
        # بناء التطبيق
        Write-Host "📦 بناء التطبيق..." -ForegroundColor Yellow
        npm run build
        
        # نشر على Firebase
        Write-Host "🚀 نشر على Firebase..." -ForegroundColor Green
        firebase deploy
        
        Write-Host ""
        Write-Host "🎉 تم النشر بنجاح!" -ForegroundColor Green
        Write-Host "🔗 ستحصل على رابط مثل: https://your-project.web.app" -ForegroundColor Cyan
    }
    
    "3" {
        Write-Host "📱 إنشاء APK للأندرويد..." -ForegroundColor Green
        Write-Host ""
        
        # التحقق من وجود PWA Builder CLI
        try {
            pwa-builder --version | Out-Null
            Write-Host "✅ PWA Builder موجود" -ForegroundColor Green
        } catch {
            Write-Host "📦 تثبيت PWA Builder..." -ForegroundColor Yellow
            npm install -g @pwabuilder/cli
        }
        
        Write-Host "🔧 إنشاء APK..." -ForegroundColor Green
        Write-Host "📝 ستحتاج إلى رابط التطبيق المنشور على Firebase" -ForegroundColor Yellow
        $appUrl = Read-Host "أدخل رابط التطبيق (مثل: https://your-project.web.app)"
        
        if ($appUrl) {
            pwa-builder $appUrl -p android
            Write-Host "✅ تم إنشاء APK في مجلد PWABuilder" -ForegroundColor Green
        }
    }
    
    "4" {
        Write-Host "🚀 تنفيذ جميع العمليات..." -ForegroundColor Green
        Write-Host ""
        
        # 1. تسجيل الدخول
        Write-Host "🔐 تسجيل الدخول إلى Firebase..." -ForegroundColor Green
        firebase login
        
        # 2. إعداد المشروع (إذا لم يكن معداً)
        if (-not (Test-Path ".firebaserc")) {
            Write-Host "🏗️  إعداد المشروع..." -ForegroundColor Green
            firebase init
        }
        
        # 3. بناء التطبيق
        Write-Host "📦 بناء التطبيق..." -ForegroundColor Yellow
        npm run build
        
        # 4. نشر على Firebase
        Write-Host "🚀 نشر على Firebase..." -ForegroundColor Green
        firebase deploy
        
        # 5. الحصول على رابط التطبيق
        Write-Host ""
        Write-Host "🎉 تم النشر بنجاح!" -ForegroundColor Green
        Write-Host "📋 معلومات التطبيق:" -ForegroundColor Cyan
        
        # قراءة معلومات المشروع
        if (Test-Path ".firebaserc") {
            $firebaseConfig = Get-Content ".firebaserc" | ConvertFrom-Json
            $projectId = $firebaseConfig.projects.default
            $appUrl = "https://$projectId.web.app"
            
            Write-Host "🔗 رابط التطبيق: $appUrl" -ForegroundColor White
            Write-Host "📱 يمكن الوصول إليه من أي مكان في العالم!" -ForegroundColor Green
            
            # 6. إنشاء APK
            Write-Host ""
            $createApk = Read-Host "هل تريد إنشاء APK للأندرويد؟ (y/n)"
            if ($createApk -eq "y" -or $createApk -eq "Y") {
                Write-Host "📱 إنشاء APK..." -ForegroundColor Green
                
                # تثبيت PWA Builder إذا لم يكن موجوداً
                try {
                    pwa-builder --version | Out-Null
                } catch {
                    Write-Host "📦 تثبيت PWA Builder..." -ForegroundColor Yellow
                    npm install -g @pwabuilder/cli
                }
                
                pwa-builder $appUrl -p android
                Write-Host "✅ تم إنشاء APK!" -ForegroundColor Green
                Write-Host "📁 ستجد ملف APK في مجلد PWABuilder" -ForegroundColor Cyan
            }
        }
    }
    
    default {
        Write-Host "❌ اختيار غير صحيح" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "📋 ملاحظات مهمة:" -ForegroundColor Yellow
Write-Host "• الدومين المجاني: your-project.web.app" -ForegroundColor White
Write-Host "• يمكن ربط دومين مخصص من إعدادات Firebase" -ForegroundColor White
Write-Host "• التطبيق يدعم PWA ويمكن تثبيته على الموبايل" -ForegroundColor White
Write-Host "• APK متاح للأندرويد عبر PWA Builder" -ForegroundColor White
Write-Host ""
Write-Host "🎊 شكراً لاستخدام مؤسسة رؤية للطباعة والنشر!" -ForegroundColor Green