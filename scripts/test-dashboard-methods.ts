import { storage } from "../server/storage";

async function testDashboardMethods() {
  try {
    console.log("🧪 اختبار طرق لوحة التحكم...");
    
    console.log("1️⃣ اختبار getAllUsers...");
    try {
      const users = await storage.getAllUsers();
      console.log(`   ✅ getAllUsers: ${users.length} مستخدم`);
    } catch (error) {
      console.log(`   ❌ getAllUsers فشل:`, error);
    }

    console.log("2️⃣ اختبار getAllMemberships...");
    try {
      const memberships = await storage.getAllMemberships();
      console.log(`   ✅ getAllMemberships: ${memberships.length} عضوية`);
    } catch (error) {
      console.log(`   ❌ getAllMemberships فشل:`, error);
    }

    console.log("3️⃣ اختبار getAllOrders...");
    try {
      const orders = await storage.getAllOrders();
      console.log(`   ✅ getAllOrders: ${orders.length} طلب`);
    } catch (error) {
      console.log(`   ❌ getAllOrders فشل:`, error);
    }

    console.log("4️⃣ اختبار getAllDrawEntriesPurchases...");
    try {
      const purchases = await storage.getAllDrawEntriesPurchases();
      console.log(`   ✅ getAllDrawEntriesPurchases: ${purchases.length} مشتريات`);
    } catch (error) {
      console.log(`   ❌ getAllDrawEntriesPurchases فشل:`, error);
    }

    console.log("🎉 انتهى الاختبار!");
    
  } catch (error) {
    console.error("❌ خطأ عام:", error);
  } finally {
    process.exit(0);
  }
}

testDashboardMethods();