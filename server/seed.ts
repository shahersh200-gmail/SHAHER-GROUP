import dotenv from "dotenv";
dotenv.config();

import { db } from "./db";
import * as schema from "@shared/schema-sqlite";
import bcrypt from "bcrypt";

async function seed() {
  console.log("🌱 Starting database seeding...");

  try {
    // إنشاء فئات الكتب
    const categories = await db.insert(schema.categories).values([
      {
        name: "الأدب العربي",
        description: "كتب الأدب والشعر العربي الكلاسيكي والمعاصر"
      },
      {
        name: "التاريخ الإسلامي",
        description: "كتب التاريخ الإسلامي والسيرة النبوية"
      },
      {
        name: "التنمية الذاتية",
        description: "كتب التطوير الشخصي والنجاح"
      },
      {
        name: "العلوم والتكنولوجيا",
        description: "كتب العلوم الحديثة والتكنولوجيا"
      },
      {
        name: "الفلسفة والفكر",
        description: "كتب الفلسفة والفكر الإسلامي والعربي"
      }
    ]).returning();

    console.log("✅ تم إنشاء فئات الكتب");

    // إنشاء كتب تجريبية
    const books = await db.insert(schema.books).values([
      {
        title: "مئة عام من العزلة",
        author: "غابرييل غارسيا ماركيز",
        price: 45.00,
        yearOfPublication: 1967,
        stockQuantity: 25,
        categoryId: categories[0].id,
        coverImageUrl: "/images/books/hundred-years.jpg"
      },
      {
        title: "السيرة النبوية",
        author: "ابن هشام",
        price: 35.00,
        yearOfPublication: 2020,
        stockQuantity: 30,
        categoryId: categories[1].id,
        coverImageUrl: "/images/books/sira.jpg"
      },
      {
        title: "العادات السبع للناس الأكثر فعالية",
        author: "ستيفن كوفي",
        price: 40.00,
        yearOfPublication: 2018,
        stockQuantity: 20,
        categoryId: categories[2].id,
        coverImageUrl: "/images/books/seven-habits.jpg"
      },
      {
        title: "تاريخ موجز للزمن",
        author: "ستيفن هوكينغ",
        price: 50.00,
        yearOfPublication: 2019,
        stockQuantity: 15,
        categoryId: categories[3].id,
        coverImageUrl: "/images/books/brief-history.jpg"
      },
      {
        title: "مقدمة ابن خلدون",
        author: "ابن خلدون",
        price: 55.00,
        yearOfPublication: 2021,
        stockQuantity: 18,
        categoryId: categories[4].id,
        coverImageUrl: "/images/books/muqaddimah.jpg"
      },
      {
        title: "الأسود يليق بك",
        author: "أحلام مستغانمي",
        price: 38.00,
        yearOfPublication: 2020,
        stockQuantity: 22,
        categoryId: categories[0].id,
        coverImageUrl: "/images/books/black-suits.jpg"
      },
      {
        title: "قصة الحضارة",
        author: "ول ديورانت",
        price: 120.00,
        yearOfPublication: 2019,
        stockQuantity: 8,
        categoryId: categories[1].id,
        coverImageUrl: "/images/books/civilization.jpg"
      },
      {
        title: "فكر تصبح غنياً",
        author: "نابليون هيل",
        price: 32.00,
        yearOfPublication: 2018,
        stockQuantity: 35,
        categoryId: categories[2].id,
        coverImageUrl: "/images/books/think-grow-rich.jpg"
      }
    ]).returning();

    console.log("✅ تم إنشاء الكتب");

    // إنشاء مستخدم تجريبي
    const hashedPassword = await bcrypt.hash("123456", 10);
    const users = await db.insert(schema.users).values([
      {
        fullName: "أحمد محمد علي",
        phoneNumber: "01234567890",
        password: hashedPassword,
        address: "القاهرة، مصر"
      },
      {
        fullName: "فاطمة أحمد",
        phoneNumber: "01987654321",
        password: hashedPassword,
        address: "الإسكندرية، مصر"
      }
    ]).returning();

    console.log("✅ تم إنشاء المستخدمين");

    // إنشاء أكواد نادي المعرفة
    const clubCodes = await db.insert(schema.clubCodes).values([
      { code: "ROEIA0001", isUsed: false },
      { code: "ROEIA0002", isUsed: false },
      { code: "ROEIA0003", isUsed: false },
      { code: "ROEIA0004", isUsed: false },
      { code: "ROEIA0005", isUsed: false },
      { code: "ROEIA0006", isUsed: true },
      { code: "ROEIA0007", isUsed: true },
      { code: "ROEIA0008", isUsed: false },
      { code: "ROEIA0009", isUsed: false },
      { code: "ROEIA0010", isUsed: false }
    ]).returning();

    console.log("✅ تم إنشاء أكواد نادي المعرفة");

    // إنشاء عضوية نادي المعرفة للمستخدم الأول
    const membership = await db.insert(schema.clubMemberships).values({
      userId: users[0].id,
      clubCodeId: clubCodes[5].id, // كود مستخدم
      expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // سنة من الآن
      drawEntries: 1,
      isActive: true
    }).returning();

    console.log("✅ تم إنشاء عضوية نادي المعرفة");

    // إنشاء طلب تجريبي
    const order = await db.insert(schema.orders).values({
      userId: users[0].id,
      totalAmount: 123.00,
      paymentMethod: "vodafone",
      status: "confirmed"
    }).returning();

    // إنشاء عناصر الطلب
    await db.insert(schema.orderItems).values([
      {
        orderId: order[0].id,
        bookId: books[0].id,
        quantity: 2,
        price: 45.00
      },
      {
        orderId: order[0].id,
        bookId: books[2].id,
        quantity: 1,
        price: 40.00
      }
    ]);

    console.log("✅ تم إنشاء الطلبات");

    console.log("🎉 تم إكمال إنشاء البيانات التجريبية بنجاح!");
    console.log(`📚 تم إنشاء ${categories.length} فئات`);
    console.log(`📖 تم إنشاء ${books.length} كتب`);
    console.log(`👥 تم إنشاء ${users.length} مستخدمين`);
    console.log(`🎫 تم إنشاء ${clubCodes.length} أكواد نادي المعرفة`);
    console.log(`🛒 تم إنشاء طلب واحد`);

  } catch (error) {
    console.error("❌ خطأ في إنشاء البيانات التجريبية:", error);
  }
}

// تشغيل الـ seeding
seed().then(() => {
  console.log("✨ انتهى إنشاء البيانات التجريبية");
  process.exit(0);
}).catch((error) => {
  console.error("💥 فشل في إنشاء البيانات التجريبية:", error);
  process.exit(1);
});