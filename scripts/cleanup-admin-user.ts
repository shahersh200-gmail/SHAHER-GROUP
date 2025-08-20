import { db } from "../server/db";
import { users, admins } from "../shared/schema-sqlite";
import { eq } from "drizzle-orm";

async function cleanupAdminUser() {
  try {
    console.log("🧹 تنظيف المستخدمين المتضاربين مع الإدمن...");
    
    // حذف أي مستخدم عادي يستخدم رقم الإدمن
    const adminPhoneNumber = "01044444444";
    
    // البحث عن المستخدم العادي
    const existingUser = await db.select().from(users).where(eq(users.phoneNumber, adminPhoneNumber));
    
    if (existingUser.length > 0) {
      console.log(`❌ تم العثور على مستخدم عادي برقم الإدمن: ${adminPhoneNumber}`);
      
      // حذف المستخدم العادي
      await db.delete(users).where(eq(users.phoneNumber, adminPhoneNumber));
      console.log("✅ تم حذف المستخدم العادي المتضارب");
    } else {
      console.log("✅ لا يوجد مستخدم عادي متضارب");
    }

    // التأكد من وجود الإدمن
    const adminExists = await db.select().from(admins).where(eq(admins.phoneNumber, adminPhoneNumber));
    
    if (adminExists.length > 0) {
      console.log("✅ الإدمن موجود بشكل صحيح");
      console.log("📱 رقم الإدمن:", adminPhoneNumber);
      console.log("👤 اسم الإدمن:", adminExists[0].name);
    } else {
      console.log("❌ الإدمن غير موجود!");
    }

    console.log("🎉 انتهى التنظيف!");
    
  } catch (error) {
    console.error("❌ خطأ:", error);
  } finally {
    process.exit(0);
  }
}

cleanupAdminUser();