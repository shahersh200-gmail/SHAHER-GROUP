"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.storage = exports.DatabaseStorage = void 0;
const schema_sqlite_1 = require("@shared/schema-sqlite");
const db_1 = require("./db");
const drizzle_orm_1 = require("drizzle-orm");
class DatabaseStorage {
    // User operations
    async getUser(id) {
        const [user] = await db_1.db.select().from(schema_sqlite_1.users).where((0, drizzle_orm_1.eq)(schema_sqlite_1.users.id, id));
        return user || undefined;
    }
    async getUserByPhone(phoneNumber) {
        const [user] = await db_1.db.select().from(schema_sqlite_1.users).where((0, drizzle_orm_1.eq)(schema_sqlite_1.users.phoneNumber, phoneNumber));
        return user || undefined;
    }
    async createUser(insertUser) {
        const [user] = await db_1.db
            .insert(schema_sqlite_1.users)
            .values(insertUser)
            .returning();
        return user;
    }
    // Book operations
    async getBooks() {
        return await db_1.db
            .select({
            id: schema_sqlite_1.books.id,
            title: schema_sqlite_1.books.title,
            author: schema_sqlite_1.books.author,
            price: schema_sqlite_1.books.price,
            yearOfPublication: schema_sqlite_1.books.yearOfPublication,
            stockQuantity: schema_sqlite_1.books.stockQuantity,
            coverImageUrl: schema_sqlite_1.books.coverImageUrl,
            categoryId: schema_sqlite_1.books.categoryId,
            createdAt: schema_sqlite_1.books.createdAt,
            category: schema_sqlite_1.categories,
        })
            .from(schema_sqlite_1.books)
            .leftJoin(schema_sqlite_1.categories, (0, drizzle_orm_1.eq)(schema_sqlite_1.books.categoryId, schema_sqlite_1.categories.id))
            .orderBy((0, drizzle_orm_1.desc)(schema_sqlite_1.books.createdAt));
    }
    async getBooksByCategory(categoryId) {
        return await db_1.db
            .select({
            id: schema_sqlite_1.books.id,
            title: schema_sqlite_1.books.title,
            author: schema_sqlite_1.books.author,
            price: schema_sqlite_1.books.price,
            yearOfPublication: schema_sqlite_1.books.yearOfPublication,
            stockQuantity: schema_sqlite_1.books.stockQuantity,
            coverImageUrl: schema_sqlite_1.books.coverImageUrl,
            categoryId: schema_sqlite_1.books.categoryId,
            createdAt: schema_sqlite_1.books.createdAt,
            category: schema_sqlite_1.categories,
        })
            .from(schema_sqlite_1.books)
            .leftJoin(schema_sqlite_1.categories, (0, drizzle_orm_1.eq)(schema_sqlite_1.books.categoryId, schema_sqlite_1.categories.id))
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.books.categoryId, categoryId))
            .orderBy((0, drizzle_orm_1.desc)(schema_sqlite_1.books.createdAt));
    }
    async getBook(id) {
        const [book] = await db_1.db
            .select({
            id: schema_sqlite_1.books.id,
            title: schema_sqlite_1.books.title,
            author: schema_sqlite_1.books.author,
            price: schema_sqlite_1.books.price,
            yearOfPublication: schema_sqlite_1.books.yearOfPublication,
            stockQuantity: schema_sqlite_1.books.stockQuantity,
            coverImageUrl: schema_sqlite_1.books.coverImageUrl,
            categoryId: schema_sqlite_1.books.categoryId,
            createdAt: schema_sqlite_1.books.createdAt,
            category: schema_sqlite_1.categories,
        })
            .from(schema_sqlite_1.books)
            .leftJoin(schema_sqlite_1.categories, (0, drizzle_orm_1.eq)(schema_sqlite_1.books.categoryId, schema_sqlite_1.categories.id))
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.books.id, id));
        return book || undefined;
    }
    async updateBookStock(bookId, newStock) {
        await db_1.db
            .update(schema_sqlite_1.books)
            .set({ stockQuantity: newStock })
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.books.id, bookId));
    }
    // Category operations
    async getCategories() {
        return await db_1.db
            .select({
            id: schema_sqlite_1.categories.id,
            name: schema_sqlite_1.categories.name,
            description: schema_sqlite_1.categories.description,
            createdAt: schema_sqlite_1.categories.createdAt,
            bookCount: (0, drizzle_orm_1.sql) `cast(count(${schema_sqlite_1.books.id}) as int)`,
            totalStock: (0, drizzle_orm_1.sql) `cast(coalesce(sum(${schema_sqlite_1.books.stockQuantity}), 0) as int)`,
        })
            .from(schema_sqlite_1.categories)
            .leftJoin(schema_sqlite_1.books, (0, drizzle_orm_1.eq)(schema_sqlite_1.categories.id, schema_sqlite_1.books.categoryId))
            .groupBy(schema_sqlite_1.categories.id)
            .orderBy(schema_sqlite_1.categories.name);
    }
    async getCategory(id) {
        const [category] = await db_1.db.select().from(schema_sqlite_1.categories).where((0, drizzle_orm_1.eq)(schema_sqlite_1.categories.id, id));
        return category || undefined;
    }
    // Book admin operations
    async createBook(insertBook) {
        const [book] = await db_1.db
            .insert(schema_sqlite_1.books)
            .values(insertBook)
            .returning();
        return book;
    }
    async updateBook(bookId, updateData) {
        const [book] = await db_1.db
            .update(schema_sqlite_1.books)
            .set(updateData)
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.books.id, bookId))
            .returning();
        return book;
    }
    async deleteBook(bookId) {
        await db_1.db.delete(schema_sqlite_1.books).where((0, drizzle_orm_1.eq)(schema_sqlite_1.books.id, bookId));
    }
    // Category admin operations
    async createCategory(insertCategory) {
        const [category] = await db_1.db
            .insert(schema_sqlite_1.categories)
            .values(insertCategory)
            .returning();
        return category;
    }
    async updateCategory(categoryId, updateData) {
        const [category] = await db_1.db
            .update(schema_sqlite_1.categories)
            .set(updateData)
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.categories.id, categoryId))
            .returning();
        return category;
    }
    async deleteCategory(categoryId) {
        await db_1.db.delete(schema_sqlite_1.categories).where((0, drizzle_orm_1.eq)(schema_sqlite_1.categories.id, categoryId));
    }
    // Order operations
    async createOrder(insertOrder) {
        const [order] = await db_1.db
            .insert(schema_sqlite_1.orders)
            .values(insertOrder)
            .returning();
        return order;
    }
    async createOrderItems(items) {
        return await db_1.db
            .insert(schema_sqlite_1.orderItems)
            .values(items)
            .returning();
    }
    async getUserOrders(userId) {
        const userOrders = await db_1.db
            .select()
            .from(schema_sqlite_1.orders)
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.orders.userId, userId))
            .orderBy((0, drizzle_orm_1.desc)(schema_sqlite_1.orders.createdAt));
        const ordersWithItems = [];
        for (const order of userOrders) {
            const items = await db_1.db
                .select({
                id: schema_sqlite_1.orderItems.id,
                orderId: schema_sqlite_1.orderItems.orderId,
                bookId: schema_sqlite_1.orderItems.bookId,
                quantity: schema_sqlite_1.orderItems.quantity,
                price: schema_sqlite_1.orderItems.price,
                book: schema_sqlite_1.books,
            })
                .from(schema_sqlite_1.orderItems)
                .innerJoin(schema_sqlite_1.books, (0, drizzle_orm_1.eq)(schema_sqlite_1.orderItems.bookId, schema_sqlite_1.books.id))
                .where((0, drizzle_orm_1.eq)(schema_sqlite_1.orderItems.orderId, order.id));
            ordersWithItems.push({
                ...order,
                orderItems: items,
            });
        }
        return ordersWithItems;
    }
    async getOrder(id) {
        const [order] = await db_1.db.select().from(schema_sqlite_1.orders).where((0, drizzle_orm_1.eq)(schema_sqlite_1.orders.id, id));
        if (!order)
            return undefined;
        const items = await db_1.db
            .select({
            id: schema_sqlite_1.orderItems.id,
            orderId: schema_sqlite_1.orderItems.orderId,
            bookId: schema_sqlite_1.orderItems.bookId,
            quantity: schema_sqlite_1.orderItems.quantity,
            price: schema_sqlite_1.orderItems.price,
            book: schema_sqlite_1.books,
        })
            .from(schema_sqlite_1.orderItems)
            .innerJoin(schema_sqlite_1.books, (0, drizzle_orm_1.eq)(schema_sqlite_1.orderItems.bookId, schema_sqlite_1.books.id))
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.orderItems.orderId, order.id));
        return {
            ...order,
            orderItems: items,
        };
    }
    // Club operations
    async generateClubCodes(count) {
        const codes = [];
        for (let i = 0; i < count; i++) {
            const randomDigits = Math.floor(1000 + Math.random() * 9000);
            const code = `ROEIA${randomDigits}`;
            codes.push({ code });
        }
        return await db_1.db
            .insert(schema_sqlite_1.clubCodes)
            .values(codes)
            .returning();
    }
    async getAvailableClubCode() {
        const [code] = await db_1.db
            .select()
            .from(schema_sqlite_1.clubCodes)
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.clubCodes.isUsed, false))
            .limit(1);
        return code || undefined;
    }
    async createClubMembership(insertMembership) {
        const [membership] = await db_1.db
            .insert(schema_sqlite_1.clubMemberships)
            .values(insertMembership)
            .returning();
        // Mark the club code as used
        await db_1.db
            .update(schema_sqlite_1.clubCodes)
            .set({ isUsed: true })
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.clubCodes.id, insertMembership.clubCodeId));
        return membership;
    }
    async getUserClubMembership(userId) {
        const [membership] = await db_1.db
            .select({
            id: schema_sqlite_1.clubMemberships.id,
            userId: schema_sqlite_1.clubMemberships.userId,
            clubCodeId: schema_sqlite_1.clubMemberships.clubCodeId,
            expirationDate: schema_sqlite_1.clubMemberships.expirationDate,
            drawEntries: schema_sqlite_1.clubMemberships.drawEntries,
            referrerCodeId: schema_sqlite_1.clubMemberships.referrerCodeId,
            paymentReceiptUrl: schema_sqlite_1.clubMemberships.paymentReceiptUrl,
            isActive: schema_sqlite_1.clubMemberships.isActive,
            createdAt: schema_sqlite_1.clubMemberships.createdAt,
            clubCode: schema_sqlite_1.clubCodes,
        })
            .from(schema_sqlite_1.clubMemberships)
            .innerJoin(schema_sqlite_1.clubCodes, (0, drizzle_orm_1.eq)(schema_sqlite_1.clubMemberships.clubCodeId, schema_sqlite_1.clubCodes.id))
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_sqlite_1.clubMemberships.userId, userId), (0, drizzle_orm_1.eq)(schema_sqlite_1.clubMemberships.isActive, true)));
        return membership || undefined;
    }
    async getClubCodeByCode(code) {
        const [clubCode] = await db_1.db
            .select()
            .from(schema_sqlite_1.clubCodes)
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.clubCodes.code, code));
        return clubCode || undefined;
    }
    async getReferredMembers(referrerCodeId) {
        return await db_1.db
            .select({
            id: schema_sqlite_1.clubMemberships.id,
            userId: schema_sqlite_1.clubMemberships.userId,
            clubCodeId: schema_sqlite_1.clubMemberships.clubCodeId,
            expirationDate: schema_sqlite_1.clubMemberships.expirationDate,
            drawEntries: schema_sqlite_1.clubMemberships.drawEntries,
            referrerCodeId: schema_sqlite_1.clubMemberships.referrerCodeId,
            paymentReceiptUrl: schema_sqlite_1.clubMemberships.paymentReceiptUrl,
            isActive: schema_sqlite_1.clubMemberships.isActive,
            createdAt: schema_sqlite_1.clubMemberships.createdAt,
            user: schema_sqlite_1.users,
            clubCode: schema_sqlite_1.clubCodes,
        })
            .from(schema_sqlite_1.clubMemberships)
            .innerJoin(schema_sqlite_1.users, (0, drizzle_orm_1.eq)(schema_sqlite_1.clubMemberships.userId, schema_sqlite_1.users.id))
            .innerJoin(schema_sqlite_1.clubCodes, (0, drizzle_orm_1.eq)(schema_sqlite_1.clubMemberships.clubCodeId, schema_sqlite_1.clubCodes.id))
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.clubMemberships.referrerCodeId, referrerCodeId));
    }
    // Draw operations
    async getDrawWinners() {
        const winners = await db_1.db
            .select({
            id: schema_sqlite_1.drawWinners.id,
            userId: schema_sqlite_1.drawWinners.userId,
            clubCodeId: schema_sqlite_1.drawWinners.clubCodeId,
            referrerCodeId: schema_sqlite_1.drawWinners.referrerCodeId,
            prizeType: schema_sqlite_1.drawWinners.prizeType,
            prizeAmount: schema_sqlite_1.drawWinners.prizeAmount,
            drawDate: schema_sqlite_1.drawWinners.drawDate,
            createdAt: schema_sqlite_1.drawWinners.createdAt,
            user: schema_sqlite_1.users,
            clubCode: schema_sqlite_1.clubCodes,
        })
            .from(schema_sqlite_1.drawWinners)
            .innerJoin(schema_sqlite_1.users, (0, drizzle_orm_1.eq)(schema_sqlite_1.drawWinners.userId, schema_sqlite_1.users.id))
            .innerJoin(schema_sqlite_1.clubCodes, (0, drizzle_orm_1.eq)(schema_sqlite_1.drawWinners.clubCodeId, schema_sqlite_1.clubCodes.id))
            .orderBy((0, drizzle_orm_1.desc)(schema_sqlite_1.drawWinners.drawDate));
        // Get referrer codes separately
        const winnersWithReferrers = [];
        for (const winner of winners) {
            let referrerCode = undefined;
            if (winner.referrerCodeId) {
                const [refCode] = await db_1.db
                    .select()
                    .from(schema_sqlite_1.clubCodes)
                    .where((0, drizzle_orm_1.eq)(schema_sqlite_1.clubCodes.id, winner.referrerCodeId));
                referrerCode = refCode;
            }
            winnersWithReferrers.push({
                ...winner,
                referrerCode,
            });
        }
        return winnersWithReferrers;
    }
    async createDrawWinner(insertWinner) {
        const [winner] = await db_1.db
            .insert(schema_sqlite_1.drawWinners)
            .values(insertWinner)
            .returning();
        return winner;
    }
    // Draw entries purchase operations
    async createDrawEntriesPurchase(insertPurchase) {
        const [purchase] = await db_1.db
            .insert(schema_sqlite_1.drawEntriesPurchases)
            .values(insertPurchase)
            .returning();
        return purchase;
    }
    async getUserDrawEntriesPurchases(userId) {
        return await db_1.db
            .select()
            .from(schema_sqlite_1.drawEntriesPurchases)
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.drawEntriesPurchases.userId, userId))
            .orderBy((0, drizzle_orm_1.desc)(schema_sqlite_1.drawEntriesPurchases.createdAt));
    }
    async getUserTotalDrawEntries(userId) {
        // Get base entry from membership (1 entry for basic membership)
        const membership = await this.getUserClubMembership(userId);
        let totalEntries = membership ? 1 : 0;
        // Add purchased entries that are confirmed
        const purchases = await db_1.db
            .select({ entriesCount: schema_sqlite_1.drawEntriesPurchases.entriesCount })
            .from(schema_sqlite_1.drawEntriesPurchases)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_sqlite_1.drawEntriesPurchases.userId, userId), (0, drizzle_orm_1.eq)(schema_sqlite_1.drawEntriesPurchases.status, 'confirmed')));
        const purchasedEntries = purchases.reduce((sum, purchase) => sum + purchase.entriesCount, 0);
        return totalEntries + purchasedEntries;
    }
    // Admin operations
    async getAdminById(id) {
        const [admin] = await db_1.db
            .select()
            .from(schema_sqlite_1.admins)
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.admins.id, id));
        return admin;
    }
    async getAdminByPhone(phoneNumber) {
        const [admin] = await db_1.db
            .select()
            .from(schema_sqlite_1.admins)
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.admins.phoneNumber, phoneNumber));
        return admin;
    }
    async createAdmin(insertAdmin) {
        const [admin] = await db_1.db
            .insert(schema_sqlite_1.admins)
            .values(insertAdmin)
            .returning();
        return admin;
    }
    async updateAdminLastLogin(id) {
        await db_1.db
            .update(schema_sqlite_1.admins)
            .set({ lastLogin: new Date() })
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.admins.id, id));
    }
    // Admin management operations
    async getAllUsers() {
        return await db_1.db
            .select()
            .from(schema_sqlite_1.users)
            .orderBy((0, drizzle_orm_1.desc)(schema_sqlite_1.users.createdAt));
    }
    async getAllMemberships() {
        return await db_1.db
            .select({
            id: schema_sqlite_1.clubMemberships.id,
            userId: schema_sqlite_1.clubMemberships.userId,
            clubCodeId: schema_sqlite_1.clubMemberships.clubCodeId,
            expirationDate: schema_sqlite_1.clubMemberships.expirationDate,
            drawEntries: schema_sqlite_1.clubMemberships.drawEntries,
            referrerCodeId: schema_sqlite_1.clubMemberships.referrerCodeId,
            paymentReceiptUrl: schema_sqlite_1.clubMemberships.paymentReceiptUrl,
            isActive: schema_sqlite_1.clubMemberships.isActive,
            createdAt: schema_sqlite_1.clubMemberships.createdAt,
            user: schema_sqlite_1.users,
            clubCode: schema_sqlite_1.clubCodes,
        })
            .from(schema_sqlite_1.clubMemberships)
            .innerJoin(schema_sqlite_1.users, (0, drizzle_orm_1.eq)(schema_sqlite_1.clubMemberships.userId, schema_sqlite_1.users.id))
            .innerJoin(schema_sqlite_1.clubCodes, (0, drizzle_orm_1.eq)(schema_sqlite_1.clubMemberships.clubCodeId, schema_sqlite_1.clubCodes.id))
            .orderBy((0, drizzle_orm_1.desc)(schema_sqlite_1.clubMemberships.createdAt));
    }
    async getAllOrders() {
        const ordersWithUsers = await db_1.db
            .select()
            .from(schema_sqlite_1.orders)
            .innerJoin(schema_sqlite_1.users, (0, drizzle_orm_1.eq)(schema_sqlite_1.orders.userId, schema_sqlite_1.users.id))
            .orderBy((0, drizzle_orm_1.desc)(schema_sqlite_1.orders.createdAt));
        // Get order items for each order
        const result = [];
        for (const orderRow of ordersWithUsers) {
            const items = await db_1.db
                .select()
                .from(schema_sqlite_1.orderItems)
                .innerJoin(schema_sqlite_1.books, (0, drizzle_orm_1.eq)(schema_sqlite_1.orderItems.bookId, schema_sqlite_1.books.id))
                .where((0, drizzle_orm_1.eq)(schema_sqlite_1.orderItems.orderId, orderRow.orders.id));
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
    async getAllDrawEntriesPurchases() {
        return await db_1.db
            .select({
            id: schema_sqlite_1.drawEntriesPurchases.id,
            userId: schema_sqlite_1.drawEntriesPurchases.userId,
            clubMembershipId: schema_sqlite_1.drawEntriesPurchases.clubMembershipId,
            entriesCount: schema_sqlite_1.drawEntriesPurchases.entriesCount,
            totalAmount: schema_sqlite_1.drawEntriesPurchases.totalAmount,
            paymentMethod: schema_sqlite_1.drawEntriesPurchases.paymentMethod,
            paymentReceiptUrl: schema_sqlite_1.drawEntriesPurchases.paymentReceiptUrl,
            status: schema_sqlite_1.drawEntriesPurchases.status,
            createdAt: schema_sqlite_1.drawEntriesPurchases.createdAt,
            user: schema_sqlite_1.users,
            clubMembership: schema_sqlite_1.clubMemberships,
        })
            .from(schema_sqlite_1.drawEntriesPurchases)
            .innerJoin(schema_sqlite_1.users, (0, drizzle_orm_1.eq)(schema_sqlite_1.drawEntriesPurchases.userId, schema_sqlite_1.users.id))
            .innerJoin(schema_sqlite_1.clubMemberships, (0, drizzle_orm_1.eq)(schema_sqlite_1.drawEntriesPurchases.clubMembershipId, schema_sqlite_1.clubMemberships.id))
            .orderBy((0, drizzle_orm_1.desc)(schema_sqlite_1.drawEntriesPurchases.createdAt));
    }
    async updateMembershipStatus(membershipId, isActive) {
        await db_1.db
            .update(schema_sqlite_1.clubMemberships)
            .set({ isActive })
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.clubMemberships.id, membershipId));
    }
    async updateOrderStatus(orderId, status) {
        await db_1.db
            .update(schema_sqlite_1.orders)
            .set({ status })
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.orders.id, orderId));
    }
    async updateDrawEntriesPurchaseStatus(purchaseId, status) {
        await db_1.db
            .update(schema_sqlite_1.drawEntriesPurchases)
            .set({ status })
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.drawEntriesPurchases.id, purchaseId));
    }
    async deleteUser(userId) {
        await db_1.db.delete(schema_sqlite_1.users).where((0, drizzle_orm_1.eq)(schema_sqlite_1.users.id, userId));
    }
    async deleteMembership(membershipId) {
        await db_1.db.delete(schema_sqlite_1.clubMemberships).where((0, drizzle_orm_1.eq)(schema_sqlite_1.clubMemberships.id, membershipId));
    }
    async updateUserDrawEntries(membershipId, drawEntries) {
        await db_1.db
            .update(schema_sqlite_1.clubMemberships)
            .set({ drawEntries })
            .where((0, drizzle_orm_1.eq)(schema_sqlite_1.clubMemberships.id, membershipId));
    }
}
exports.DatabaseStorage = DatabaseStorage;
exports.storage = new DatabaseStorage();
//# sourceMappingURL=storage.js.map