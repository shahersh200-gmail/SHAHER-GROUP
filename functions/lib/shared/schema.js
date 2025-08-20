"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.insertAdminSchema = exports.adminLoginSchema = exports.loginSchema = exports.insertDrawEntriesPurchaseSchema = exports.insertClubMembershipSchema = exports.insertOrderSchema = exports.insertBookSchema = exports.insertUserSchema = exports.drawWinnersRelations = exports.drawEntriesPurchasesRelations = exports.orderItemsRelations = exports.ordersRelations = exports.clubMembershipsRelations = exports.clubCodesRelations = exports.booksRelations = exports.categoriesRelations = exports.usersRelations = exports.drawWinners = exports.drawEntriesPurchases = exports.orderItems = exports.orders = exports.clubMemberships = exports.clubCodes = exports.books = exports.categories = exports.admins = exports.users = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const drizzle_orm_1 = require("drizzle-orm");
const drizzle_zod_1 = require("drizzle-zod");
const zod_1 = require("zod");
// Users table
exports.users = (0, pg_core_1.pgTable)("users", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    fullName: (0, pg_core_1.varchar)("full_name", { length: 255 }).notNull(),
    phoneNumber: (0, pg_core_1.varchar)("phone_number", { length: 15 }).notNull().unique(),
    password: (0, pg_core_1.varchar)("password", { length: 255 }).notNull(),
    address: (0, pg_core_1.text)("address").notNull(),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
    updatedAt: (0, pg_core_1.timestamp)("updated_at").defaultNow(),
});
// Admins table
exports.admins = (0, pg_core_1.pgTable)("admins", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    phoneNumber: (0, pg_core_1.varchar)("phone_number", { length: 15 }).notNull().unique(),
    password: (0, pg_core_1.varchar)("password", { length: 255 }).notNull(),
    name: (0, pg_core_1.varchar)("name", { length: 255 }).notNull(),
    role: (0, pg_core_1.varchar)("role", { length: 50 }).default("admin"), // admin, super_admin
    isActive: (0, pg_core_1.boolean)("is_active").default(true),
    lastLogin: (0, pg_core_1.timestamp)("last_login"),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
// Book categories
exports.categories = (0, pg_core_1.pgTable)("categories", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    name: (0, pg_core_1.varchar)("name", { length: 255 }).notNull(),
    description: (0, pg_core_1.text)("description"),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
// Books table
exports.books = (0, pg_core_1.pgTable)("books", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    title: (0, pg_core_1.varchar)("title", { length: 255 }).notNull(),
    author: (0, pg_core_1.varchar)("author", { length: 255 }).notNull(),
    price: (0, pg_core_1.decimal)("price", { precision: 10, scale: 2 }).notNull(),
    yearOfPublication: (0, pg_core_1.integer)("year_of_publication").notNull(),
    stockQuantity: (0, pg_core_1.integer)("stock_quantity").notNull().default(0),
    coverImageUrl: (0, pg_core_1.varchar)("cover_image_url", { length: 500 }),
    categoryId: (0, pg_core_1.integer)("category_id").references(() => exports.categories.id),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
// Knowledge Club codes
exports.clubCodes = (0, pg_core_1.pgTable)("club_codes", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    code: (0, pg_core_1.varchar)("code", { length: 9 }).notNull().unique(), // ROEIA + 4 digits
    isUsed: (0, pg_core_1.boolean)("is_used").default(false),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
// Club memberships
exports.clubMemberships = (0, pg_core_1.pgTable)("club_memberships", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    userId: (0, pg_core_1.integer)("user_id").references(() => exports.users.id).notNull(),
    clubCodeId: (0, pg_core_1.integer)("club_code_id").references(() => exports.clubCodes.id).notNull(),
    expirationDate: (0, pg_core_1.timestamp)("expiration_date").notNull(),
    drawEntries: (0, pg_core_1.integer)("draw_entries").default(1),
    referrerCodeId: (0, pg_core_1.integer)("referrer_code_id").references(() => exports.clubCodes.id),
    paymentReceiptUrl: (0, pg_core_1.varchar)("payment_receipt_url", { length: 500 }),
    isActive: (0, pg_core_1.boolean)("is_active").default(true),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
// Orders table
exports.orders = (0, pg_core_1.pgTable)("orders", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    userId: (0, pg_core_1.integer)("user_id").references(() => exports.users.id).notNull(),
    totalAmount: (0, pg_core_1.decimal)("total_amount", { precision: 10, scale: 2 }).notNull(),
    paymentMethod: (0, pg_core_1.varchar)("payment_method", { length: 50 }).notNull(), // 'vodafone' or 'instapay'
    paymentReceiptUrl: (0, pg_core_1.varchar)("payment_receipt_url", { length: 500 }),
    status: (0, pg_core_1.varchar)("status", { length: 50 }).default("pending"), // pending, confirmed, shipped, delivered
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
// Order items
exports.orderItems = (0, pg_core_1.pgTable)("order_items", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    orderId: (0, pg_core_1.integer)("order_id").references(() => exports.orders.id).notNull(),
    bookId: (0, pg_core_1.integer)("book_id").references(() => exports.books.id).notNull(),
    quantity: (0, pg_core_1.integer)("quantity").notNull(),
    price: (0, pg_core_1.decimal)("price", { precision: 10, scale: 2 }).notNull(),
});
// Draw entries purchases (separate from membership)
exports.drawEntriesPurchases = (0, pg_core_1.pgTable)("draw_entries_purchases", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    userId: (0, pg_core_1.integer)("user_id").references(() => exports.users.id).notNull(),
    clubMembershipId: (0, pg_core_1.integer)("club_membership_id").references(() => exports.clubMemberships.id).notNull(),
    entriesCount: (0, pg_core_1.integer)("entries_count").notNull(),
    totalAmount: (0, pg_core_1.decimal)("total_amount", { precision: 10, scale: 2 }).notNull(),
    paymentMethod: (0, pg_core_1.varchar)("payment_method", { length: 50 }).notNull(), // 'vodafone' or 'instapay'
    paymentReceiptUrl: (0, pg_core_1.varchar)("payment_receipt_url", { length: 500 }).notNull(),
    status: (0, pg_core_1.varchar)("status", { length: 50 }).default("pending"), // pending, confirmed
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
// Draw winners
exports.drawWinners = (0, pg_core_1.pgTable)("draw_winners", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    userId: (0, pg_core_1.integer)("user_id").references(() => exports.users.id).notNull(),
    clubCodeId: (0, pg_core_1.integer)("club_code_id").references(() => exports.clubCodes.id).notNull(),
    referrerCodeId: (0, pg_core_1.integer)("referrer_code_id").references(() => exports.clubCodes.id),
    prizeType: (0, pg_core_1.varchar)("prize_type", { length: 50 }).notNull(), // 'monthly_cash', 'umrah_trip'
    prizeAmount: (0, pg_core_1.decimal)("prize_amount", { precision: 10, scale: 2 }),
    drawDate: (0, pg_core_1.timestamp)("draw_date").notNull(),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
// Relations
exports.usersRelations = (0, drizzle_orm_1.relations)(exports.users, ({ many }) => ({
    orders: many(exports.orders),
    clubMemberships: many(exports.clubMemberships),
    drawWinners: many(exports.drawWinners),
    drawEntriesPurchases: many(exports.drawEntriesPurchases),
}));
exports.categoriesRelations = (0, drizzle_orm_1.relations)(exports.categories, ({ many }) => ({
    books: many(exports.books),
}));
exports.booksRelations = (0, drizzle_orm_1.relations)(exports.books, ({ one, many }) => ({
    category: one(exports.categories, {
        fields: [exports.books.categoryId],
        references: [exports.categories.id],
    }),
    orderItems: many(exports.orderItems),
}));
exports.clubCodesRelations = (0, drizzle_orm_1.relations)(exports.clubCodes, ({ many }) => ({
    memberships: many(exports.clubMemberships),
    referredMemberships: many(exports.clubMemberships, {
        relationName: "referrerMemberships",
    }),
    drawWinners: many(exports.drawWinners),
    referredDrawWinners: many(exports.drawWinners, {
        relationName: "referrerDrawWinners",
    }),
}));
exports.clubMembershipsRelations = (0, drizzle_orm_1.relations)(exports.clubMemberships, ({ one, many }) => ({
    user: one(exports.users, {
        fields: [exports.clubMemberships.userId],
        references: [exports.users.id],
    }),
    clubCode: one(exports.clubCodes, {
        fields: [exports.clubMemberships.clubCodeId],
        references: [exports.clubCodes.id],
    }),
    referrerCode: one(exports.clubCodes, {
        fields: [exports.clubMemberships.referrerCodeId],
        references: [exports.clubCodes.id],
        relationName: "referrerMemberships",
    }),
    drawEntriesPurchases: many(exports.drawEntriesPurchases),
}));
exports.ordersRelations = (0, drizzle_orm_1.relations)(exports.orders, ({ one, many }) => ({
    user: one(exports.users, {
        fields: [exports.orders.userId],
        references: [exports.users.id],
    }),
    orderItems: many(exports.orderItems),
}));
exports.orderItemsRelations = (0, drizzle_orm_1.relations)(exports.orderItems, ({ one }) => ({
    order: one(exports.orders, {
        fields: [exports.orderItems.orderId],
        references: [exports.orders.id],
    }),
    book: one(exports.books, {
        fields: [exports.orderItems.bookId],
        references: [exports.books.id],
    }),
}));
exports.drawEntriesPurchasesRelations = (0, drizzle_orm_1.relations)(exports.drawEntriesPurchases, ({ one }) => ({
    user: one(exports.users, {
        fields: [exports.drawEntriesPurchases.userId],
        references: [exports.users.id],
    }),
    clubMembership: one(exports.clubMemberships, {
        fields: [exports.drawEntriesPurchases.clubMembershipId],
        references: [exports.clubMemberships.id],
    }),
}));
exports.drawWinnersRelations = (0, drizzle_orm_1.relations)(exports.drawWinners, ({ one }) => ({
    user: one(exports.users, {
        fields: [exports.drawWinners.userId],
        references: [exports.users.id],
    }),
    clubCode: one(exports.clubCodes, {
        fields: [exports.drawWinners.clubCodeId],
        references: [exports.clubCodes.id],
    }),
    referrerCode: one(exports.clubCodes, {
        fields: [exports.drawWinners.referrerCodeId],
        references: [exports.clubCodes.id],
        relationName: "referrerDrawWinners",
    }),
}));
// Validation schemas
exports.insertUserSchema = (0, drizzle_zod_1.createInsertSchema)(exports.users, {
    fullName: zod_1.z.string().min(1).refine((name) => name.trim().split(/\s+/).length === 3, {
        message: "يجب أن يكون الاسم ثلاثي (ثلاث كلمات فقط)",
    }),
    phoneNumber: zod_1.z.string().regex(/^01[0-9]{9}$/, {
        message: "يجب أن يكون رقم هاتف مصري صحيح",
    }),
    password: zod_1.z.string().regex(/^[0-9]{6}$/, {
        message: "كلمة المرور يجب أن تكون 6 أرقام فقط",
    }),
    address: zod_1.z.string().min(10, {
        message: "يجب إدخال عنوان مفصل",
    }),
}).omit({ id: true, createdAt: true, updatedAt: true });
exports.insertBookSchema = (0, drizzle_zod_1.createInsertSchema)(exports.books).omit({ id: true, createdAt: true });
exports.insertOrderSchema = (0, drizzle_zod_1.createInsertSchema)(exports.orders).omit({ id: true, createdAt: true });
exports.insertClubMembershipSchema = (0, drizzle_zod_1.createInsertSchema)(exports.clubMemberships).omit({
    id: true,
    createdAt: true
});
exports.insertDrawEntriesPurchaseSchema = (0, drizzle_zod_1.createInsertSchema)(exports.drawEntriesPurchases, {
    entriesCount: zod_1.z.number().min(1, { message: "يجب شراء فرصة واحدة على الأقل" }),
    totalAmount: zod_1.z.string().refine(val => parseFloat(val) > 0, {
        message: "المبلغ يجب أن يكون أكبر من صفر"
    }),
}).omit({
    id: true,
    createdAt: true,
    status: true
});
exports.loginSchema = zod_1.z.object({
    phoneNumber: zod_1.z.string().regex(/^01[0-9]{9}$/, {
        message: "يجب أن يكون رقم هاتف مصري صحيح",
    }),
    password: zod_1.z.string().regex(/^[0-9]{6}$/, {
        message: "كلمة المرور يجب أن تكون 6 أرقام فقط",
    }),
});
exports.adminLoginSchema = zod_1.z.object({
    phoneNumber: zod_1.z.string().min(1, "رقم الهاتف مطلوب"),
    password: zod_1.z.string().min(1, "كلمة المرور مطلوبة"),
});
exports.insertAdminSchema = (0, drizzle_zod_1.createInsertSchema)(exports.admins).omit({ id: true, createdAt: true, lastLogin: true });
//# sourceMappingURL=schema.js.map