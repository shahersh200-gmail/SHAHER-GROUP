# 🚀 سكريبت النشر السريع

Write-Host "🌟 مرحباً بك في سكريبت نشر مؤسسة رؤية للطباعة والنشر!" -ForegroundColor Green
Write-Host ""

# التحقق من وجود Node.js
Write-Host "🔍 التحقق من Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js موجود: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js غير موجود. يرجى تثبيته أولاً." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📋 اختر طريقة النشر:" -ForegroundColor Cyan
Write-Host "1. الوصول المحلي (الشبكة المحلية)" -ForegroundColor White
Write-Host "2. نشر على Vercel (مجاني)" -ForegroundColor White
Write-Host "3. نشر على Netlify (مجاني)" -ForegroundColor White
Write-Host "4. إعداد للنشر على VPS" -ForegroundColor White
Write-Host ""

$choice = Read-Host "اختر رقم (1-4)"

switch ($choice) {
    "1" {
        Write-Host "🏠 تشغيل الخادم محلياً..." -ForegroundColor Green
        Write-Host ""
        Write-Host "📱 يمكنك الوصول للتطبيق من:" -ForegroundColor Cyan
        Write-Host "   • على نفس الجهاز: http://localhost:3000" -ForegroundColor White
        Write-Host "   • من الموبايل/أجهزة أخرى: http://192.168.43.22:3000" -ForegroundColor White
        Write-Host ""
        Write-Host "⚠️  تأكد من أن الأجهزة متصلة بنفس الشبكة (WiFi)" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "🚀 بدء تشغيل الخادم..." -ForegroundColor Green
        npx tsx server/index.ts
    }
    
    "2" {
        Write-Host "🌐 النشر على Vercel..." -ForegroundColor Green
        Write-Host ""
        
        # التحقق من وجود Vercel CLI
        try {
            vercel --version | Out-Null
            Write-Host "✅ Vercel CLI موجود" -ForegroundColor Green
        } catch {
            Write-Host "📦 تثبيت Vercel CLI..." -ForegroundColor Yellow
            npm install -g vercel
        }
        
        Write-Host "🚀 نشر التطبيق..." -ForegroundColor Green
        vercel --prod
        
        Write-Host ""
        Write-Host "🎉 تم النشر بنجاح!" -ForegroundColor Green
        Write-Host "🔗 ستحصل على رابط للوصول للتطبيق من أي مكان في العالم" -ForegroundColor Cyan
    }
    
    "3" {
        Write-Host "🌐 النشر على Netlify..." -ForegroundColor Green
        Write-Host ""
        
        # بناء التطبيق
        Write-Host "🔨 بناء التطبيق..." -ForegroundColor Yellow
        npm run build
        
        # التحقق من وجود Netlify CLI
        try {
            netlify --version | Out-Null
            Write-Host "✅ Netlify CLI موجود" -ForegroundColor Green
        } catch {
            Write-Host "📦 تثبيت Netlify CLI..." -ForegroundColor Yellow
            npm install -g netlify-cli
        }
        
        Write-Host "🚀 نشر التطبيق..." -ForegroundColor Green
        netlify deploy --prod --dir=dist
        
        Write-Host ""
        Write-Host "🎉 تم النشر بنجاح!" -ForegroundColor Green
    }
    
    "4" {
        Write-Host "🖥️  إعداد للنشر على VPS..." -ForegroundColor Green
        Write-Host ""
        Write-Host "📋 ملفات الإعداد المطلوبة:" -ForegroundColor Cyan
        Write-Host "   • .env (متغيرات البيئة)" -ForegroundColor White
        Write-Host "   • nginx.conf (إعداد Nginx)" -ForegroundColor White
        Write-Host "   • ecosystem.config.js (إعداد PM2)" -ForegroundColor White
        Write-Host ""
        Write-Host "📖 راجع ملف DEPLOYMENT-GUIDE.md للتفاصيل الكاملة" -ForegroundColor Yellow
        
        # إنشاء ملف ecosystem.config.js
        @"
module.exports = {
  apps: [{
    name: 'roeia-app',
    script: 'server/index.ts',
    interpreter: 'npx',
    interpreter_args: 'tsx',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}
"@ | Out-File -FilePath "ecosystem.config.js" -Encoding UTF8
        
        Write-Host "✅ تم إنشاء ملف ecosystem.config.js" -ForegroundColor Green
    }
    
    default {
        Write-Host "❌ اختيار غير صحيح" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "🎊 شكراً لاستخدام مؤسسة رؤية للطباعة والنشر!" -ForegroundColor Green