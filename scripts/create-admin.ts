import bcrypt from "bcrypt";
import { storage } from "../server/storage.ts";

async function createDefaultAdmin() {
  try {
    console.log("إنشاء أدمن افتراضي...");
    
    const phoneNumber = "01044444444"; // رقم الموبايل الافتراضي
    const password = "123456"; // كلمة المرور الافتراضية
    const name = "مدير النظام";

    // التحقق من وجود الأدمن مسبقاً
    const existingAdmin = await storage.getAdminByPhone(phoneNumber);
    if (existingAdmin) {
      console.log("الأدمن موجود بالفعل!");
      console.log("رقم الموبايل:", phoneNumber);
      console.log("كلمة المرور:", password);
      return;
    }

    // تشفير كلمة المرور
    const hashedPassword = await bcrypt.hash(password, 10);

    // إنشاء الأدمن
    const admin = await storage.createAdmin({
      phoneNumber,
      password: hashedPassword,
      name,
      role: "super_admin",
      isActive: true,
    });

    console.log("✅ تم إنشاء الأدمن بنجاح!");
    console.log("📱 رقم الموبايل:", phoneNumber);
    console.log("🔑 كلمة المرور:", password);
    console.log("👤 الاسم:", name);
    console.log("🎯 الصلاحية:", admin.role);
    
    console.log("\n⚠️  ملاحظة هامة: يرجى تغيير كلمة المرور بعد أول تسجيل دخول");

  } catch (error) {
    console.error("❌ خطأ في إنشاء الأدمن:", error);
  }
}

createDefaultAdmin().then(() => {
  console.log("انتهى التنفيذ");
  process.exit(0);
}).catch(console.error);