import {
  sqliteTable,
  text,
  integer,
  real,
  blob
} from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fullName: text("full_name").notNull(),
  phoneNumber: text("phone_number").notNull().unique(),
  password: text("password").notNull(),
  address: text("address").notNull(),
  createdAt: integer("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

// Book categories
export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: integer("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

// Books table
export const books = sqliteTable("books", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  author: text("author").notNull(),
  price: real("price").notNull(),
  yearOfPublication: integer("year_of_publication").notNull(),
  stockQuantity: integer("stock_quantity").notNull().default(0),
  coverImageUrl: text("cover_image_url"),
  categoryId: integer("category_id").references(() => categories.id),
  createdAt: integer("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

// Knowledge Club codes
export const clubCodes = sqliteTable("club_codes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull().unique(), // ROEIA + 4 digits
  isUsed: integer("is_used", { mode: 'boolean' }).default(false),
  createdAt: integer("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

// Club memberships
export const clubMemberships = sqliteTable("club_memberships", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id).notNull(),
  clubCodeId: integer("club_code_id").references(() => clubCodes.id).notNull(),
  expirationDate: integer("expiration_date", { mode: 'timestamp' }).notNull(),
  drawEntries: integer("draw_entries").default(1),
  referrerCodeId: integer("referrer_code_id").references(() => clubCodes.id),
  paymentReceiptUrl: text("payment_receipt_url"),
  isActive: integer("is_active", { mode: 'boolean' }).default(true),
  createdAt: integer("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

// Orders table
export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id).notNull(),
  totalAmount: real("total_amount").notNull(),
  paymentMethod: text("payment_method").notNull(), // 'vodafone' or 'instapay'
  paymentReceiptUrl: text("payment_receipt_url"),
  status: text("status").default("pending"), // pending, confirmed, shipped, delivered
  createdAt: integer("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

// Order items
export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").references(() => orders.id).notNull(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  quantity: integer("quantity").notNull(),
  price: real("price").notNull(),
});

// Admins table
export const admins = sqliteTable("admins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  phoneNumber: text("phone_number").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").default("admin"), // admin, super_admin
  isActive: integer("is_active", { mode: 'boolean' }).default(true),
  lastLogin: integer("last_login", { mode: 'timestamp' }),
  createdAt: integer("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

// Draw entries purchases (separate from membership)
export const drawEntriesPurchases = sqliteTable("draw_entries_purchases", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id).notNull(),
  clubMembershipId: integer("club_membership_id").references(() => clubMemberships.id).notNull(),
  entriesCount: integer("entries_count").notNull(),
  totalAmount: real("total_amount").notNull(),
  paymentMethod: text("payment_method").notNull(), // 'vodafone' or 'instapay'
  paymentReceiptUrl: text("payment_receipt_url").notNull(),
  status: text("status").default("pending"), // pending, confirmed
  createdAt: integer("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

// Draw winners
export const drawWinners = sqliteTable("draw_winners", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id).notNull(),
  clubCodeId: integer("club_code_id").references(() => clubCodes.id).notNull(),
  referrerCodeId: integer("referrer_code_id").references(() => clubCodes.id),
  prizeType: text("prize_type").notNull(), // 'monthly_cash', 'umrah_trip'
  prizeAmount: real("prize_amount"),
  drawDate: integer("draw_date", { mode: 'timestamp' }).notNull(),
  createdAt: integer("created_at", { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  clubMemberships: many(clubMemberships),
  drawWinners: many(drawWinners),
  drawEntriesPurchases: many(drawEntriesPurchases),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  books: many(books),
}));

export const booksRelations = relations(books, ({ one, many }) => ({
  category: one(categories, {
    fields: [books.categoryId],
    references: [categories.id],
  }),
  orderItems: many(orderItems),
}));

export const clubCodesRelations = relations(clubCodes, ({ many }) => ({
  memberships: many(clubMemberships),
  drawWinners: many(drawWinners),
}));

export const clubMembershipsRelations = relations(clubMemberships, ({ one, many }) => ({
  user: one(users, {
    fields: [clubMemberships.userId],
    references: [users.id],
  }),
  clubCode: one(clubCodes, {
    fields: [clubMemberships.clubCodeId],
    references: [clubCodes.id],
  }),
  referrerCode: one(clubCodes, {
    fields: [clubMemberships.referrerCodeId],
    references: [clubCodes.id],
  }),
  drawEntriesPurchases: many(drawEntriesPurchases),
}));

export const drawEntriesPurchasesRelations = relations(drawEntriesPurchases, ({ one }) => ({
  user: one(users, {
    fields: [drawEntriesPurchases.userId],
    references: [users.id],
  }),
  clubMembership: one(clubMemberships, {
    fields: [drawEntriesPurchases.clubMembershipId],
    references: [clubMemberships.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  orderItems: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  book: one(books, {
    fields: [orderItems.bookId],
    references: [books.id],
  }),
}));

export const drawWinnersRelations = relations(drawWinners, ({ one }) => ({
  user: one(users, {
    fields: [drawWinners.userId],
    references: [users.id],
  }),
  clubCode: one(clubCodes, {
    fields: [drawWinners.clubCodeId],
    references: [clubCodes.id],
  }),
  referrerCode: one(clubCodes, {
    fields: [drawWinners.referrerCodeId],
    references: [clubCodes.id],
  }),
}));

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users);
export const insertAdminSchema = createInsertSchema(admins);
export const insertCategorySchema = createInsertSchema(categories);
export const insertBookSchema = createInsertSchema(books);
export const insertClubCodeSchema = createInsertSchema(clubCodes);
export const insertClubMembershipSchema = createInsertSchema(clubMemberships);
export const insertOrderSchema = createInsertSchema(orders);
export const insertOrderItemSchema = createInsertSchema(orderItems);
export const insertDrawEntriesPurchaseSchema = createInsertSchema(drawEntriesPurchases);
export const insertDrawWinnerSchema = createInsertSchema(drawWinners);

// Login schemas
export const loginSchema = z.object({
  phoneNumber: z.string().min(1, "رقم الهاتف مطلوب"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

export const adminLoginSchema = z.object({
  phoneNumber: z.string().min(1, "رقم الهاتف مطلوب"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type InsertUser = typeof users.$inferInsert;

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type InsertCategory = typeof categories.$inferInsert;

export type Book = typeof books.$inferSelect;
export type NewBook = typeof books.$inferInsert;
export type InsertBook = typeof books.$inferInsert;

export type ClubCode = typeof clubCodes.$inferSelect;
export type NewClubCode = typeof clubCodes.$inferInsert;
export type InsertClubCode = typeof clubCodes.$inferInsert;

export type ClubMembership = typeof clubMemberships.$inferSelect;
export type NewClubMembership = typeof clubMemberships.$inferInsert;
export type InsertClubMembership = typeof clubMemberships.$inferInsert;

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
export type InsertOrder = typeof orders.$inferInsert;

export type OrderItem = typeof orderItems.$inferSelect;
export type NewOrderItem = typeof orderItems.$inferInsert;
export type InsertOrderItem = typeof orderItems.$inferInsert;

export type Admin = typeof admins.$inferSelect;
export type NewAdmin = typeof admins.$inferInsert;
export type InsertAdmin = typeof admins.$inferInsert;

export type DrawEntriesPurchase = typeof drawEntriesPurchases.$inferSelect;
export type NewDrawEntriesPurchase = typeof drawEntriesPurchases.$inferInsert;
export type InsertDrawEntriesPurchase = typeof drawEntriesPurchases.$inferInsert;

export type DrawWinner = typeof drawWinners.$inferSelect;
export type NewDrawWinner = typeof drawWinners.$inferInsert;
export type InsertDrawWinner = typeof drawWinners.$inferInsert;