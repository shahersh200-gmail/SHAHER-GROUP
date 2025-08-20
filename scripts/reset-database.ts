import dotenv from "dotenv";
dotenv.config();

import { db } from "../server/db";
import {
  users,
  books,
  categories,
  orders,
  orderItems,
  clubCodes,
  clubMemberships,
  drawWinners,
  drawEntriesPurchases,
} from "../shared/schema-sqlite";
import { sql } from "drizzle-orm";

async function resetDatabase() {
  console.log("⚠️ بدء إعادة تهيئة قاعدة البيانات حسب طلبك...");
  console.log("- سيتم حذف: كل الكتب، كل التصنيفات، كل المستخدمين، وكل البيانات المرتبطة بهم");
  console.log("- سيتم الإبقاء على حسابات الأدمن كما هي");
  console.log("- سيتم حذف جميع أكواد العضوية الحالية وإعادة توليد 1000 كود عشوائي بصيغة ROEIAxxxx");

  try {
    // ترتيب الحذف وفق الاعتمادية بين الجداول
    console.log("🧹 حذف عناصر الطلب...");
    await db.delete(orderItems);

    console.log("🧹 حذف الطلبات...");
    await db.delete(orders);

    console.log("🧹 حذف مشتريات فرص السحب...");
    await db.delete(drawEntriesPurchases);

    console.log("🧹 حذف الفائزين في السحوبات...");
    await db.delete(drawWinners);

    console.log("🧹 حذف عضويات النادي...");
    await db.delete(clubMemberships);

    console.log("🧹 حذف أكواد العضوية...");
    await db.delete(clubCodes);

    console.log("🧹 حذف الكتب...");
    await db.delete(books);

    console.log("🧹 حذف التصنيفات...");
    await db.delete(categories);

    console.log("🧹 حذف المستخدمين (الإبقاء على الأدمن)...");
    // ملاحظة: جدول admins مستقل ولن نمسه
    await db.delete(users);

    console.log("✅ تم الحذف بنجاح. بدء توليد الأكواد الجديدة...");

    // توليد 1000 كود فريد بصيغة ROEIA + 4 أرقام عشوائية غير متسلسلة
    const count = 1000;
    const codeSet = new Set<string>();
    while (codeSet.size < count) {
      const randomDigits = Math.floor(1000 + Math.random() * 9000); // 1000-9999
      codeSet.add(`ROEIA${randomDigits}`);
    }

    const codes = Array.from(codeSet).map(code => ({ code, isUsed: false }));

    console.log(`🧩 إدخال ${codes.length} كود جديد إلى قاعدة البيانات...`);
    await db.insert(clubCodes).values(codes);

    console.log("🎉 تم إنجاز العملية بالكامل بنجاح!");
  } catch (error) {
    console.error("❌ حدث خطأ أثناء إعادة التهيئة:", error);
    process.exit(1);
  }

  process.exit(0);
}

resetDatabase();