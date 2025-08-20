@echo off
echo ========================================
echo        تطبيق الروائع للنشر
echo ========================================
echo.
echo جاري تشغيل التطبيق...
echo.

cd /d "c:\Users\SHAHER\Desktop\ROEIA-E\ROEIA SHAHER"

echo تحقق من التبعيات...
call npm install

echo.
echo بدء الخادم...
echo التطبيق سيكون متاح على: http://localhost:4000
echo.
echo بيانات تسجيل الدخول للمدير:
echo رقم الهاتف: 01044444444
echo كلمة المرور: 123456
echo.
echo اضغط Ctrl+C لإيقاف الخادم
echo ========================================
echo.

call npm run dev

pause