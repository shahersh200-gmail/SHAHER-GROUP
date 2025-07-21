import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  decimal,
  boolean,
  unique
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  phoneNumber: varchar("phone_number", { length: 15 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  address: text("address").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Book categories
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Books table
export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  author: varchar("author", { length: 255 }).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  yearOfPublication: integer("year_of_publication").notNull(),
  stockQuantity: integer("stock_quantity").notNull().default(0),
  coverImageUrl: varchar("cover_image_url", { length: 500 }),
  categoryId: integer("category_id").references(() => categories.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Knowledge Club codes
export const clubCodes = pgTable("club_codes", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 9 }).notNull().unique(), // ROEIA + 4 digits
  isUsed: boolean("is_used").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Club memberships
export const clubMemberships = pgTable("club_memberships", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  clubCodeId: integer("club_code_id").references(() => clubCodes.id).notNull(),
  expirationDate: timestamp("expiration_date").notNull(),
  drawEntries: integer("draw_entries").default(1),
  referrerCodeId: integer("referrer_code_id").references(() => clubCodes.id),
  paymentReceiptUrl: varchar("payment_receipt_url", { length: 500 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Orders table
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(), // 'vodafone' or 'instapay'
  paymentReceiptUrl: varchar("payment_receipt_url", { length: 500 }),
  status: varchar("status", { length: 50 }).default("pending"), // pending, confirmed, shipped, delivered
  createdAt: timestamp("created_at").defaultNow(),
});

// Order items
export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id).notNull(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  quantity: integer("quantity").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
});

// Draw winners
export const drawWinners = pgTable("draw_winners", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  clubCodeId: integer("club_code_id").references(() => clubCodes.id).notNull(),
  referrerCodeId: integer("referrer_code_id").references(() => clubCodes.id),
  prizeType: varchar("prize_type", { length: 50 }).notNull(), // 'monthly_cash', 'umrah_trip'
  prizeAmount: decimal("prize_amount", { precision: 10, scale: 2 }),
  drawDate: timestamp("draw_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  clubMemberships: many(clubMemberships),
  drawWinners: many(drawWinners),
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
  referredMemberships: many(clubMemberships, {
    relationName: "referrerMemberships",
  }),
  drawWinners: many(drawWinners),
  referredDrawWinners: many(drawWinners, {
    relationName: "referrerDrawWinners",
  }),
}));

export const clubMembershipsRelations = relations(clubMemberships, ({ one }) => ({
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
    relationName: "referrerMemberships",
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
    relationName: "referrerDrawWinners",
  }),
}));

// Schema types
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

export type Book = typeof books.$inferSelect;
export type InsertBook = typeof books.$inferInsert;

export type ClubCode = typeof clubCodes.$inferSelect;
export type InsertClubCode = typeof clubCodes.$inferInsert;

export type ClubMembership = typeof clubMemberships.$inferSelect;
export type InsertClubMembership = typeof clubMemberships.$inferInsert;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

export type DrawWinner = typeof drawWinners.$inferSelect;
export type InsertDrawWinner = typeof drawWinners.$inferInsert;

// Validation schemas
export const insertUserSchema = createInsertSchema(users, {
  fullName: z.string().min(1).refine((name) => name.trim().split(/\s+/).length === 3, {
    message: "يجب أن يكون الاسم ثلاثي (ثلاث كلمات فقط)",
  }),
  phoneNumber: z.string().regex(/^01[0-9]{9}$/, {
    message: "يجب أن يكون رقم هاتف مصري صحيح",
  }),
  password: z.string().regex(/^[0-9]{6}$/, {
    message: "كلمة المرور يجب أن تكون 6 أرقام فقط",
  }),
  address: z.string().min(10, {
    message: "يجب إدخال عنوان مفصل",
  }),
}).omit({ id: true, createdAt: true, updatedAt: true });

export const insertBookSchema = createInsertSchema(books).omit({ id: true, createdAt: true });

export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true });

export const insertClubMembershipSchema = createInsertSchema(clubMemberships).omit({ 
  id: true, 
  createdAt: true 
});

export const loginSchema = z.object({
  phoneNumber: z.string().regex(/^01[0-9]{9}$/, {
    message: "يجب أن يكون رقم هاتف مصري صحيح",
  }),
  password: z.string().regex(/^[0-9]{6}$/, {
    message: "كلمة المرور يجب أن تكون 6 أرقام فقط",
  }),
});
