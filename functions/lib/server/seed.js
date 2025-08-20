"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const db_1 = require("./db");
const schema = __importStar(require("@shared/schema"));
const bcrypt_1 = __importDefault(require("bcrypt"));
async function seed() {
    console.log("🌱 Starting database seeding...");
    try {
        // إنشاء فئات الكتب
        const categories = await db_1.db.insert(schema.categories).values([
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
        const books = await db_1.db.insert(schema.books).values([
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
        const hashedPassword = await bcrypt_1.default.hash("123456", 10);
        const users = await db_1.db.insert(schema.users).values([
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
        const clubCodes = await db_1.db.insert(schema.clubCodes).values([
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
        const membership = await db_1.db.insert(schema.clubMemberships).values({
            userId: users[0].id,
            clubCodeId: clubCodes[5].id, // كود مستخدم
            expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // سنة من الآن
            drawEntries: 1,
            isActive: true
        }).returning();
        console.log("✅ تم إنشاء عضوية نادي المعرفة");
        // إنشاء طلب تجريبي
        const order = await db_1.db.insert(schema.orders).values({
            userId: users[0].id,
            totalAmount: 123.00,
            paymentMethod: "vodafone",
            status: "confirmed"
        }).returning();
        // إنشاء عناصر الطلب
        await db_1.db.insert(schema.orderItems).values([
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
    }
    catch (error) {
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
//# sourceMappingURL=seed.js.map