import { db } from "../server/db";
import { users, clubMemberships, orders, drawEntriesPurchases } from "../shared/schema-sqlite";
import { eq, notInArray } from "drizzle-orm";

async function cleanupOrphanedData() {
  try {
    console.log("🧹 تنظيف البيانات اليتيمة...");
    
    // جلب جميع معرفات المستخدمين الموجودين
    const existingUsers = await db.select({ id: users.id }).from(users);
    const existingUserIds = existingUsers.map(u => u.id);
    
    if (existingUserIds.length === 0) {
      console.log("⚠️ لا يوجد مستخدمين في قاعدة البيانات!");
      return;
    }
    
    console.log(`✅ تم العثور على ${existingUserIds.length} مستخدم`);

    // حذف العضويات اليتيمة
    const orphanedMemberships = await db.select().from(clubMemberships)
      .where(notInArray(clubMemberships.userId, existingUserIds));
    
    if (orphanedMemberships.length > 0) {
      console.log(`❌ تم العثور على ${orphanedMemberships.length} عضوية يتيمة`);
      await db.delete(clubMemberships).where(notInArray(clubMemberships.userId, existingUserIds));
      console.log("✅ تم حذف العضويات اليتيمة");
    } else {
      console.log("✅ لا توجد عضويات يتيمة");
    }

    // حذف الطلبات اليتيمة
    const orphanedOrders = await db.select().from(orders)
      .where(notInArray(orders.userId, existingUserIds));
    
    if (orphanedOrders.length > 0) {
      console.log(`❌ تم العثور على ${orphanedOrders.length} طلب يتيم`);
      await db.delete(orders).where(notInArray(orders.userId, existingUserIds));
      console.log("✅ تم حذف الطلبات اليتيمة");
    } else {
      console.log("✅ لا توجد طلبات يتيمة");
    }

    // حذف مشتريات فرص الفوز اليتيمة
    const orphanedPurchases = await db.select().from(drawEntriesPurchases)
      .where(notInArray(drawEntriesPurchases.userId, existingUserIds));
    
    if (orphanedPurchases.length > 0) {
      console.log(`❌ تم العثور على ${orphanedPurchases.length} مشترى فرص فوز يتيمة`);
      await db.delete(drawEntriesPurchases).where(notInArray(drawEntriesPurchases.userId, existingUserIds));
      console.log("✅ تم حذف مشتريات فرص الفوز اليتيمة");
    } else {
      console.log("✅ لا توجد مشتريات فرص فوز يتيمة");
    }

    console.log("🎉 انتهى التنظيف!");
    
  } catch (error) {
    console.error("❌ خطأ:", error);
  } finally {
    process.exit(0);
  }
}

cleanupOrphanedData();