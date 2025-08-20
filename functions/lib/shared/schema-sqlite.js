"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminLoginSchema = exports.loginSchema = exports.insertDrawWinnerSchema = exports.insertDrawEntriesPurchaseSchema = exports.insertOrderItemSchema = exports.insertOrderSchema = exports.insertClubMembershipSchema = exports.insertClubCodeSchema = exports.insertBookSchema = exports.insertCategorySchema = exports.insertAdminSchema = exports.insertUserSchema = exports.drawWinnersRelations = exports.orderItemsRelations = exports.ordersRelations = exports.drawEntriesPurchasesRelations = exports.clubMembershipsRelations = exports.clubCodesRelations = exports.booksRelations = exports.categoriesRelations = exports.usersRelations = exports.drawWinners = exports.drawEntriesPurchases = exports.admins = exports.orderItems = exports.orders = exports.clubMemberships = exports.clubCodes = exports.books = exports.categories = exports.users = void 0;
const sqlite_core_1 = require("drizzle-orm/sqlite-core");
const drizzle_orm_1 = require("drizzle-orm");
const drizzle_zod_1 = require("drizzle-zod");
const zod_1 = require("zod");
// Users table
exports.users = (0, sqlite_core_1.sqliteTable)("users", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    fullName: (0, sqlite_core_1.text)("full_name").notNull(),
    phoneNumber: (0, sqlite_core_1.text)("phone_number").notNull().unique(),
    password: (0, sqlite_core_1.text)("password").notNull(),
    address: (0, sqlite_core_1.text)("address").notNull(),
    createdAt: (0, sqlite_core_1.integer)("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
    updatedAt: (0, sqlite_core_1.integer)("updated_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});
// Book categories
exports.categories = (0, sqlite_core_1.sqliteTable)("categories", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    name: (0, sqlite_core_1.text)("name").notNull(),
    description: (0, sqlite_core_1.text)("description"),
    createdAt: (0, sqlite_core_1.integer)("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});
// Books table
exports.books = (0, sqlite_core_1.sqliteTable)("books", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    title: (0, sqlite_core_1.text)("title").notNull(),
    author: (0, sqlite_core_1.text)("author").notNull(),
    price: (0, sqlite_core_1.real)("price").notNull(),
    yearOfPublication: (0, sqlite_core_1.integer)("year_of_publication").notNull(),
    stockQuantity: (0, sqlite_core_1.integer)("stock_quantity").notNull().default(0),
    coverImageUrl: (0, sqlite_core_1.text)("cover_image_url"),
    categoryId: (0, sqlite_core_1.integer)("category_id").references(() => exports.categories.id),
    createdAt: (0, sqlite_core_1.integer)("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});
// Knowledge Club codes
exports.clubCodes = (0, sqlite_core_1.sqliteTable)("club_codes", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    code: (0, sqlite_core_1.text)("code").notNull().unique(), // ROEIA + 4 digits
    isUsed: (0, sqlite_core_1.integer)("is_used", { mode: 'boolean' }).default(false),
    createdAt: (0, sqlite_core_1.integer)("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});
// Club memberships
exports.clubMemberships = (0, sqlite_core_1.sqliteTable)("club_memberships", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    userId: (0, sqlite_core_1.integer)("user_id").references(() => exports.users.id).notNull(),
    clubCodeId: (0, sqlite_core_1.integer)("club_code_id").references(() => exports.clubCodes.id).notNull(),
    expirationDate: (0, sqlite_core_1.integer)("expiration_date", { mode: 'timestamp' }).notNull(),
    drawEntries: (0, sqlite_core_1.integer)("draw_entries").default(1),
    referrerCodeId: (0, sqlite_core_1.integer)("referrer_code_id").references(() => exports.clubCodes.id),
    paymentReceiptUrl: (0, sqlite_core_1.text)("payment_receipt_url"),
    isActive: (0, sqlite_core_1.integer)("is_active", { mode: 'boolean' }).default(true),
    createdAt: (0, sqlite_core_1.integer)("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});
// Orders table
exports.orders = (0, sqlite_core_1.sqliteTable)("orders", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    userId: (0, sqlite_core_1.integer)("user_id").references(() => exports.users.id).notNull(),
    totalAmount: (0, sqlite_core_1.real)("total_amount").notNull(),
    paymentMethod: (0, sqlite_core_1.text)("payment_method").notNull(), // 'vodafone' or 'instapay'
    paymentReceiptUrl: (0, sqlite_core_1.text)("payment_receipt_url"),
    status: (0, sqlite_core_1.text)("status").default("pending"), // pending, confirmed, shipped, delivered
    createdAt: (0, sqlite_core_1.integer)("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});
// Order items
exports.orderItems = (0, sqlite_core_1.sqliteTable)("order_items", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    orderId: (0, sqlite_core_1.integer)("order_id").references(() => exports.orders.id).notNull(),
    bookId: (0, sqlite_core_1.integer)("book_id").references(() => exports.books.id).notNull(),
    quantity: (0, sqlite_core_1.integer)("quantity").notNull(),
    price: (0, sqlite_core_1.real)("price").notNull(),
});
// Admins table
exports.admins = (0, sqlite_core_1.sqliteTable)("admins", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    phoneNumber: (0, sqlite_core_1.text)("phone_number").notNull().unique(),
    password: (0, sqlite_core_1.text)("password").notNull(),
    name: (0, sqlite_core_1.text)("name").notNull(),
    role: (0, sqlite_core_1.text)("role").default("admin"), // admin, super_admin
    isActive: (0, sqlite_core_1.integer)("is_active", { mode: 'boolean' }).default(true),
    lastLogin: (0, sqlite_core_1.integer)("last_login", { mode: 'timestamp' }),
    createdAt: (0, sqlite_core_1.integer)("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});
// Draw entries purchases (separate from membership)
exports.drawEntriesPurchases = (0, sqlite_core_1.sqliteTable)("draw_entries_purchases", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    userId: (0, sqlite_core_1.integer)("user_id").references(() => exports.users.id).notNull(),
    clubMembershipId: (0, sqlite_core_1.integer)("club_membership_id").references(() => exports.clubMemberships.id).notNull(),
    entriesCount: (0, sqlite_core_1.integer)("entries_count").notNull(),
    totalAmount: (0, sqlite_core_1.real)("total_amount").notNull(),
    paymentMethod: (0, sqlite_core_1.text)("payment_method").notNull(), // 'vodafone' or 'instapay'
    paymentReceiptUrl: (0, sqlite_core_1.text)("payment_receipt_url").notNull(),
    status: (0, sqlite_core_1.text)("status").default("pending"), // pending, confirmed
    createdAt: (0, sqlite_core_1.integer)("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});
// Draw winners
exports.drawWinners = (0, sqlite_core_1.sqliteTable)("draw_winners", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    userId: (0, sqlite_core_1.integer)("user_id").references(() => exports.users.id).notNull(),
    clubCodeId: (0, sqlite_core_1.integer)("club_code_id").references(() => exports.clubCodes.id).notNull(),
    referrerCodeId: (0, sqlite_core_1.integer)("referrer_code_id").references(() => exports.clubCodes.id),
    prizeType: (0, sqlite_core_1.text)("prize_type").notNull(), // 'monthly_cash', 'umrah_trip'
    prizeAmount: (0, sqlite_core_1.real)("prize_amount"),
    drawDate: (0, sqlite_core_1.integer)("draw_date", { mode: 'timestamp' }).notNull(),
    createdAt: (0, sqlite_core_1.integer)("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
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
    drawWinners: many(exports.drawWinners),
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
    }),
    drawEntriesPurchases: many(exports.drawEntriesPurchases),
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
    }),
}));
// Zod schemas for validation
exports.insertUserSchema = (0, drizzle_zod_1.createInsertSchema)(exports.users);
exports.insertAdminSchema = (0, drizzle_zod_1.createInsertSchema)(exports.admins);
exports.insertCategorySchema = (0, drizzle_zod_1.createInsertSchema)(exports.categories);
exports.insertBookSchema = (0, drizzle_zod_1.createInsertSchema)(exports.books);
exports.insertClubCodeSchema = (0, drizzle_zod_1.createInsertSchema)(exports.clubCodes);
exports.insertClubMembershipSchema = (0, drizzle_zod_1.createInsertSchema)(exports.clubMemberships);
exports.insertOrderSchema = (0, drizzle_zod_1.createInsertSchema)(exports.orders);
exports.insertOrderItemSchema = (0, drizzle_zod_1.createInsertSchema)(exports.orderItems);
exports.insertDrawEntriesPurchaseSchema = (0, drizzle_zod_1.createInsertSchema)(exports.drawEntriesPurchases);
exports.insertDrawWinnerSchema = (0, drizzle_zod_1.createInsertSchema)(exports.drawWinners);
// Login schemas
exports.loginSchema = zod_1.z.object({
    phoneNumber: zod_1.z.string().min(1, "رقم الهاتف مطلوب"),
    password: zod_1.z.string().min(1, "كلمة المرور مطلوبة"),
});
exports.adminLoginSchema = zod_1.z.object({
    phoneNumber: zod_1.z.string().min(1, "رقم الهاتف مطلوب"),
    password: zod_1.z.string().min(1, "كلمة المرور مطلوبة"),
});
//# sourceMappingURL=schema-sqlite.js.map