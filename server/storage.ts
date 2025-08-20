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
  admins,
  type User,
  type InsertUser,
  type Book,
  type InsertBook,
  type Category,
  type InsertCategory,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type ClubCode,
  type InsertClubCode,
  type ClubMembership,
  type InsertClubMembership,
  type DrawWinner,
  type InsertDrawWinner,
  type DrawEntriesPurchase,
  type InsertDrawEntriesPurchase,
  type Admin,
  type InsertAdmin,
} from "@shared/schema-sqlite";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByPhone(phoneNumber: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Book operations
  getBooks(): Promise<(Book & { category: Category | null })[]>;
  getBooksByCategory(categoryId: number): Promise<(Book & { category: Category | null })[]>;
  getBook(id: number): Promise<(Book & { category: Category | null }) | undefined>;
  updateBookStock(bookId: number, newStock: number): Promise<void>;

  // Category operations
  getCategories(): Promise<(Category & { bookCount: number })[]>;
  getCategory(id: number): Promise<Category | undefined>;

  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  createOrderItems(items: InsertOrderItem[]): Promise<OrderItem[]>;
  getUserOrders(userId: number): Promise<(Order & { orderItems: (OrderItem & { book: Book })[] })[]>;
  getOrder(id: number): Promise<(Order & { orderItems: (OrderItem & { book: Book })[] }) | undefined>;

  // Club operations
  generateClubCodes(count: number): Promise<ClubCode[]>;
  getAvailableClubCode(): Promise<ClubCode | undefined>;
  createClubMembership(membership: InsertClubMembership): Promise<ClubMembership>;
  getUserClubMembership(userId: number): Promise<(ClubMembership & { clubCode: ClubCode }) | undefined>;
  getClubCodeByCode(code: string): Promise<ClubCode | undefined>;
  getReferredMembers(referrerCodeId: number): Promise<(ClubMembership & { user: User; clubCode: ClubCode })[]>;

  // Draw operations
  getDrawWinners(): Promise<(DrawWinner & { user: User; clubCode: ClubCode; referrerCode?: ClubCode })[]>;
  createDrawWinner(winner: InsertDrawWinner): Promise<DrawWinner>;

  // Draw entries purchase operations
  createDrawEntriesPurchase(purchase: InsertDrawEntriesPurchase): Promise<DrawEntriesPurchase>;
  getUserDrawEntriesPurchases(userId: number): Promise<DrawEntriesPurchase[]>;
  getUserTotalDrawEntries(userId: number): Promise<number>;

  // Admin operations
  getAdminById(id: number): Promise<Admin | undefined>;
  getAdminByPhone(phoneNumber: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  updateAdminLastLogin(id: number): Promise<void>;
  
  // Admin management operations
  getAllUsers(): Promise<User[]>;
  getAllMemberships(): Promise<(ClubMembership & { user: User; clubCode: ClubCode })[]>;
  getAllOrders(): Promise<(Order & { user: User; orderItems: (OrderItem & { book: Book })[] })[]>;
  getAllDrawEntriesPurchases(): Promise<(DrawEntriesPurchase & { user: User; clubMembership: ClubMembership })[]>;
  updateMembershipStatus(membershipId: number, isActive: boolean): Promise<void>;
  updateOrderStatus(orderId: number, status: string): Promise<void>;
  updateDrawEntriesPurchaseStatus(purchaseId: number, status: string): Promise<void>;
  deleteUser(userId: number): Promise<void>;
  deleteMembership(membershipId: number): Promise<void>;
  updateUserDrawEntries(membershipId: number, drawEntries: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByPhone(phoneNumber: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phoneNumber, phoneNumber));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Book operations
  async getBooks(): Promise<(Book & { category: Category | null })[]> {
    return await db
      .select({
        id: books.id,
        title: books.title,
        author: books.author,
        price: books.price,
        yearOfPublication: books.yearOfPublication,
        stockQuantity: books.stockQuantity,
        coverImageUrl: books.coverImageUrl,
        categoryId: books.categoryId,
        createdAt: books.createdAt,
        category: categories,
      })
      .from(books)
      .leftJoin(categories, eq(books.categoryId, categories.id))
      .orderBy(desc(books.createdAt));
  }

  async getBooksByCategory(categoryId: number): Promise<(Book & { category: Category | null })[]> {
    return await db
      .select({
        id: books.id,
        title: books.title,
        author: books.author,
        price: books.price,
        yearOfPublication: books.yearOfPublication,
        stockQuantity: books.stockQuantity,
        coverImageUrl: books.coverImageUrl,
        categoryId: books.categoryId,
        createdAt: books.createdAt,
        category: categories,
      })
      .from(books)
      .leftJoin(categories, eq(books.categoryId, categories.id))
      .where(eq(books.categoryId, categoryId))
      .orderBy(desc(books.createdAt));
  }

  async getBook(id: number): Promise<(Book & { category: Category | null }) | undefined> {
    const [book] = await db
      .select({
        id: books.id,
        title: books.title,
        author: books.author,
        price: books.price,
        yearOfPublication: books.yearOfPublication,
        stockQuantity: books.stockQuantity,
        coverImageUrl: books.coverImageUrl,
        categoryId: books.categoryId,
        createdAt: books.createdAt,
        category: categories,
      })
      .from(books)
      .leftJoin(categories, eq(books.categoryId, categories.id))
      .where(eq(books.id, id));
    return book || undefined;
  }

  async updateBookStock(bookId: number, newStock: number): Promise<void> {
    await db
      .update(books)
      .set({ stockQuantity: newStock })
      .where(eq(books.id, bookId));
  }

  // Category operations
  async getCategories(): Promise<(Category & { bookCount: number })[]> {
    return await db
      .select({
        id: categories.id,
        name: categories.name,
        description: categories.description,
        createdAt: categories.createdAt,
        bookCount: sql<number>`cast(count(${books.id}) as int)`,
        totalStock: sql<number>`cast(coalesce(sum(${books.stockQuantity}), 0) as int)`,
      })
      .from(categories)
      .leftJoin(books, eq(categories.id, books.categoryId))
      .groupBy(categories.id)
      .orderBy(categories.name);
  }

  async getCategory(id: number): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || undefined;
  }

  // Book admin operations
  async createBook(insertBook: InsertBook): Promise<Book> {
    const [book] = await db
      .insert(books)
      .values(insertBook)
      .returning();
    return book;
  }

  async updateBook(bookId: number, updateData: Partial<InsertBook>): Promise<Book> {
    const [book] = await db
      .update(books)
      .set(updateData)
      .where(eq(books.id, bookId))
      .returning();
    return book;
  }

  async deleteBook(bookId: number): Promise<void> {
    await db.delete(books).where(eq(books.id, bookId));
  }

  // Category admin operations
  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(insertCategory)
      .returning();
    return category;
  }

  async updateCategory(categoryId: number, updateData: Partial<InsertCategory>): Promise<Category> {
    const [category] = await db
      .update(categories)
      .set(updateData)
      .where(eq(categories.id, categoryId))
      .returning();
    return category;
  }

  async deleteCategory(categoryId: number): Promise<void> {
    await db.delete(categories).where(eq(categories.id, categoryId));
  }

  // Order operations
  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db
      .insert(orders)
      .values(insertOrder)
      .returning();
    return order;
  }

  async createOrderItems(items: InsertOrderItem[]): Promise<OrderItem[]> {
    return await db
      .insert(orderItems)
      .values(items)
      .returning();
  }

  async getUserOrders(userId: number): Promise<(Order & { orderItems: (OrderItem & { book: Book })[] })[]> {
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));

    const ordersWithItems = [];
    for (const order of userOrders) {
      const items = await db
        .select({
          id: orderItems.id,
          orderId: orderItems.orderId,
          bookId: orderItems.bookId,
          quantity: orderItems.quantity,
          price: orderItems.price,
          book: books,
        })
        .from(orderItems)
        .innerJoin(books, eq(orderItems.bookId, books.id))
        .where(eq(orderItems.orderId, order.id));

      ordersWithItems.push({
        ...order,
        orderItems: items,
      });
    }

    return ordersWithItems;
  }

  async getOrder(id: number): Promise<(Order & { orderItems: (OrderItem & { book: Book })[] }) | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order) return undefined;

    const items = await db
      .select({
        id: orderItems.id,
        orderId: orderItems.orderId,
        bookId: orderItems.bookId,
        quantity: orderItems.quantity,
        price: orderItems.price,
        book: books,
      })
      .from(orderItems)
      .innerJoin(books, eq(orderItems.bookId, books.id))
      .where(eq(orderItems.orderId, order.id));

    return {
      ...order,
      orderItems: items,
    };
  }

  // Club operations
  async generateClubCodes(count: number): Promise<ClubCode[]> {
    const codes = [];
    for (let i = 0; i < count; i++) {
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const code = `ROEIA${randomDigits}`;
      codes.push({ code });
    }

    return await db
      .insert(clubCodes)
      .values(codes)
      .returning();
  }

  async getAvailableClubCode(): Promise<ClubCode | undefined> {
    const [code] = await db
      .select()
      .from(clubCodes)
      .where(eq(clubCodes.isUsed, false))
      .limit(1);
    return code || undefined;
  }

  async createClubMembership(insertMembership: InsertClubMembership): Promise<ClubMembership> {
    const [membership] = await db
      .insert(clubMemberships)
      .values(insertMembership)
      .returning();

    // Mark the club code as used
    await db
      .update(clubCodes)
      .set({ isUsed: true })
      .where(eq(clubCodes.id, insertMembership.clubCodeId));

    return membership;
  }

  async getUserClubMembership(userId: number): Promise<(ClubMembership & { clubCode: ClubCode }) | undefined> {
    const [membership] = await db
      .select({
        id: clubMemberships.id,
        userId: clubMemberships.userId,
        clubCodeId: clubMemberships.clubCodeId,
        expirationDate: clubMemberships.expirationDate,
        drawEntries: clubMemberships.drawEntries,
        referrerCodeId: clubMemberships.referrerCodeId,
        paymentReceiptUrl: clubMemberships.paymentReceiptUrl,
        isActive: clubMemberships.isActive,
        createdAt: clubMemberships.createdAt,
        clubCode: clubCodes,
      })
      .from(clubMemberships)
      .innerJoin(clubCodes, eq(clubMemberships.clubCodeId, clubCodes.id))
      .where(and(eq(clubMemberships.userId, userId), eq(clubMemberships.isActive, true)));

    return membership || undefined;
  }

  async getClubCodeByCode(code: string): Promise<ClubCode | undefined> {
    const [clubCode] = await db
      .select()
      .from(clubCodes)
      .where(eq(clubCodes.code, code));
    return clubCode || undefined;
  }

  async getReferredMembers(referrerCodeId: number): Promise<(ClubMembership & { user: User; clubCode: ClubCode })[]> {
    return await db
      .select({
        id: clubMemberships.id,
        userId: clubMemberships.userId,
        clubCodeId: clubMemberships.clubCodeId,
        expirationDate: clubMemberships.expirationDate,
        drawEntries: clubMemberships.drawEntries,
        referrerCodeId: clubMemberships.referrerCodeId,
        paymentReceiptUrl: clubMemberships.paymentReceiptUrl,
        isActive: clubMemberships.isActive,
        createdAt: clubMemberships.createdAt,
        user: users,
        clubCode: clubCodes,
      })
      .from(clubMemberships)
      .innerJoin(users, eq(clubMemberships.userId, users.id))
      .innerJoin(clubCodes, eq(clubMemberships.clubCodeId, clubCodes.id))
      .where(eq(clubMemberships.referrerCodeId, referrerCodeId));
  }

  // Draw operations
  async getDrawWinners(): Promise<(DrawWinner & { user: User; clubCode: ClubCode; referrerCode?: ClubCode })[]> {
    const winners = await db
      .select({
        id: drawWinners.id,
        userId: drawWinners.userId,
        clubCodeId: drawWinners.clubCodeId,
        referrerCodeId: drawWinners.referrerCodeId,
        prizeType: drawWinners.prizeType,
        prizeAmount: drawWinners.prizeAmount,
        drawDate: drawWinners.drawDate,
        createdAt: drawWinners.createdAt,
        user: users,
        clubCode: clubCodes,
      })
      .from(drawWinners)
      .innerJoin(users, eq(drawWinners.userId, users.id))
      .innerJoin(clubCodes, eq(drawWinners.clubCodeId, clubCodes.id))
      .orderBy(desc(drawWinners.drawDate));

    // Get referrer codes separately
    const winnersWithReferrers = [];
    for (const winner of winners) {
      let referrerCode = undefined;
      if (winner.referrerCodeId) {
        const [refCode] = await db
          .select()
          .from(clubCodes)
          .where(eq(clubCodes.id, winner.referrerCodeId));
        referrerCode = refCode;
      }

      winnersWithReferrers.push({
        ...winner,
        referrerCode,
      });
    }

    return winnersWithReferrers;
  }

  async createDrawWinner(insertWinner: InsertDrawWinner): Promise<DrawWinner> {
    const [winner] = await db
      .insert(drawWinners)
      .values(insertWinner)
      .returning();
    return winner;
  }

  // Draw entries purchase operations
  async createDrawEntriesPurchase(insertPurchase: InsertDrawEntriesPurchase): Promise<DrawEntriesPurchase> {
    const [purchase] = await db
      .insert(drawEntriesPurchases)
      .values(insertPurchase)
      .returning();
    return purchase;
  }

  async getUserDrawEntriesPurchases(userId: number): Promise<DrawEntriesPurchase[]> {
    return await db
      .select()
      .from(drawEntriesPurchases)
      .where(eq(drawEntriesPurchases.userId, userId))
      .orderBy(desc(drawEntriesPurchases.createdAt));
  }

  async getUserTotalDrawEntries(userId: number): Promise<number> {
    // Get base entry from membership (1 entry for basic membership)
    const membership = await this.getUserClubMembership(userId);
    let totalEntries = membership ? 1 : 0;

    // Add purchased entries that are confirmed
    const purchases = await db
      .select({ entriesCount: drawEntriesPurchases.entriesCount })
      .from(drawEntriesPurchases)
      .where(
        and(
          eq(drawEntriesPurchases.userId, userId),
          eq(drawEntriesPurchases.status, 'confirmed')
        )
      );

    const purchasedEntries = purchases.reduce((sum, purchase) => sum + purchase.entriesCount, 0);
    
    return totalEntries + purchasedEntries;
  }

  // Admin operations
  async getAdminById(id: number): Promise<Admin | undefined> {
    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.id, id));
    return admin;
  }

  async getAdminByPhone(phoneNumber: string): Promise<Admin | undefined> {
    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.phoneNumber, phoneNumber));
    return admin;
  }

  async createAdmin(insertAdmin: InsertAdmin): Promise<Admin> {
    const [admin] = await db
      .insert(admins)
      .values(insertAdmin)
      .returning();
    return admin;
  }

  async updateAdminLastLogin(id: number): Promise<void> {
    await db
      .update(admins)
      .set({ lastLogin: new Date() })
      .where(eq(admins.id, id));
  }

  // Admin management operations
  async getAllUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
  }

  async getAllMemberships(): Promise<(ClubMembership & { user: User; clubCode: ClubCode })[]> {
    return await db
      .select({
        id: clubMemberships.id,
        userId: clubMemberships.userId,
        clubCodeId: clubMemberships.clubCodeId,
        expirationDate: clubMemberships.expirationDate,
        drawEntries: clubMemberships.drawEntries,
        referrerCodeId: clubMemberships.referrerCodeId,
        paymentReceiptUrl: clubMemberships.paymentReceiptUrl,
        isActive: clubMemberships.isActive,
        createdAt: clubMemberships.createdAt,
        user: users,
        clubCode: clubCodes,
      })
      .from(clubMemberships)
      .innerJoin(users, eq(clubMemberships.userId, users.id))
      .innerJoin(clubCodes, eq(clubMemberships.clubCodeId, clubCodes.id))
      .orderBy(desc(clubMemberships.createdAt));
  }

  async getAllOrders(): Promise<(Order & { user: User; orderItems: (OrderItem & { book: Book })[] })[]> {
    const ordersWithUsers = await db
      .select()
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .orderBy(desc(orders.createdAt));

    // Get order items for each order
    const result = [];
    for (const orderRow of ordersWithUsers) {
      const items = await db
        .select()
        .from(orderItems)
        .innerJoin(books, eq(orderItems.bookId, books.id))
        .where(eq(orderItems.orderId, orderRow.orders.id));

      result.push({
        ...orderRow.orders,
        user: orderRow.users,
        orderItems: items.map(item => ({
          ...item.order_items,
          book: item.books
        })),
      });
    }

    return result;
  }

  async getAllDrawEntriesPurchases(): Promise<(DrawEntriesPurchase & { user: User; clubMembership: ClubMembership })[]> {
    return await db
      .select({
        id: drawEntriesPurchases.id,
        userId: drawEntriesPurchases.userId,
        clubMembershipId: drawEntriesPurchases.clubMembershipId,
        entriesCount: drawEntriesPurchases.entriesCount,
        totalAmount: drawEntriesPurchases.totalAmount,
        paymentMethod: drawEntriesPurchases.paymentMethod,
        paymentReceiptUrl: drawEntriesPurchases.paymentReceiptUrl,
        status: drawEntriesPurchases.status,
        createdAt: drawEntriesPurchases.createdAt,
        user: users,
        clubMembership: clubMemberships,
      })
      .from(drawEntriesPurchases)
      .innerJoin(users, eq(drawEntriesPurchases.userId, users.id))
      .innerJoin(clubMemberships, eq(drawEntriesPurchases.clubMembershipId, clubMemberships.id))
      .orderBy(desc(drawEntriesPurchases.createdAt));
  }

  async updateMembershipStatus(membershipId: number, isActive: boolean): Promise<void> {
    await db
      .update(clubMemberships)
      .set({ isActive })
      .where(eq(clubMemberships.id, membershipId));
  }

  async updateOrderStatus(orderId: number, status: string): Promise<void> {
    await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, orderId));
  }

  async updateDrawEntriesPurchaseStatus(purchaseId: number, status: string): Promise<void> {
    await db
      .update(drawEntriesPurchases)
      .set({ status })
      .where(eq(drawEntriesPurchases.id, purchaseId));
  }

  async deleteUser(userId: number): Promise<void> {
    await db.delete(users).where(eq(users.id, userId));
  }

  async deleteMembership(membershipId: number): Promise<void> {
    await db.delete(clubMemberships).where(eq(clubMemberships.id, membershipId));
  }

  async updateUserDrawEntries(membershipId: number, drawEntries: number): Promise<void> {
    await db
      .update(clubMemberships)
      .set({ drawEntries })
      .where(eq(clubMemberships.id, membershipId));
  }
}

export const storage = new DatabaseStorage();
