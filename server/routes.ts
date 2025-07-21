import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, loginSchema, insertOrderSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import session from "express-session";
import multer from "multer";
import path from "path";
import fs from "fs/promises";

const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

declare module "express-session" {
  interface SessionData {
    userId?: number;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(session({
    secret: process.env.SESSION_SECRET || "roeia-bookstore-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
  }));

  // Ensure uploads directory exists
  try {
    await fs.access("uploads");
  } catch {
    await fs.mkdir("uploads", { recursive: true });
  }

  // Auth middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    next();
  };

  // Initialize club codes if none exist
  app.get("/api/init", async (req, res) => {
    try {
      const availableCode = await storage.getAvailableClubCode();
      if (!availableCode) {
        await storage.generateClubCodes(1000);
      }
      res.json({ message: "Initialization complete" });
    } catch (error) {
      res.status(500).json({ message: "Initialization failed" });
    }
  });

  // Auth routes
  app.post("/api/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByPhone(userData.phoneNumber);
      if (existingUser) {
        return res.status(400).json({ message: "رقم الهاتف مستخدم بالفعل" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      req.session.userId = user.id;
      res.json({ user: { ...user, password: undefined } });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "فشل في التسجيل" });
    }
  });

  app.post("/api/login", async (req, res) => {
    try {
      const { phoneNumber, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByPhone(phoneNumber);
      if (!user) {
        return res.status(401).json({ message: "رقم الهاتف أو كلمة المرور غير صحيحة" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "رقم الهاتف أو كلمة المرور غير صحيحة" });
      }

      req.session.userId = user.id;
      res.json({ user: { ...user, password: undefined } });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "فشل في تسجيل الدخول" });
    }
  });

  app.post("/api/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "فشل في تسجيل الخروج" });
      }
      res.json({ message: "تم تسجيل الخروج بنجاح" });
    });
  });

  app.get("/api/user", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Books routes
  app.get("/api/books", async (req, res) => {
    try {
      const books = await storage.getBooks();
      res.json(books);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch books" });
    }
  });

  app.get("/api/books/:id", async (req, res) => {
    try {
      const book = await storage.getBook(parseInt(req.params.id));
      if (!book) {
        return res.status(404).json({ message: "Book not found" });
      }
      res.json(book);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch book" });
    }
  });

  // Categories routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/categories/:id/books", async (req, res) => {
    try {
      const books = await storage.getBooksByCategory(parseInt(req.params.id));
      res.json(books);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch books by category" });
    }
  });

  // Orders routes
  app.post("/api/orders", requireAuth, upload.single('receipt'), async (req, res) => {
    try {
      const { paymentMethod } = req.body;
      let items;
      
      // Parse items from FormData
      try {
        items = JSON.parse(req.body.items);
      } catch (error) {
        return res.status(400).json({ message: "خطأ في تنسيق البيانات" });
      }

      const userId = req.session.userId!;

      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: "يجب تحديد عناصر الطلب" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "يجب رفع إيصال الدفع" });
      }

      // Calculate total and validate stock
      let totalAmount = 0;
      const orderItemsData = [];

      for (const item of items) {
        const book = await storage.getBook(item.bookId);
        if (!book) {
          return res.status(400).json({ message: `الكتاب غير موجود` });
        }
        if (book.stockQuantity < item.quantity) {
          return res.status(400).json({ message: `الكمية المطلوبة من "${book.title}" غير متوفرة` });
        }

        const itemTotal = parseFloat(book.price) * item.quantity;
        totalAmount += itemTotal;

        orderItemsData.push({
          bookId: book.id,
          quantity: item.quantity,
          price: book.price,
        });
      }

      // Create order
      const order = await storage.createOrder({
        userId,
        totalAmount: totalAmount.toString(),
        paymentMethod,
        paymentReceiptUrl: req.file.path,
        status: "pending",
      });

      // Create order items with orderId
      const orderItems = orderItemsData.map(item => ({
        ...item,
        orderId: order.id,
      }));

      await storage.createOrderItems(orderItems);

      // Update stock quantities
      for (const item of items) {
        const book = await storage.getBook(item.bookId);
        if (book) {
          await storage.updateBookStock(book.id, book.stockQuantity - item.quantity);
        }
      }

      res.json({ order, message: "تم إنشاء الطلب بنجاح. سيتم التواصل معك خلال 24 ساعة لتأكيد الطلب وشحن الكتب." });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "فشل في إنشاء الطلب" });
    }
  });

  app.get("/api/orders", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const orders = await storage.getUserOrders(userId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Club routes
  app.post("/api/club/subscribe", requireAuth, upload.single('receipt'), async (req, res) => {
    try {
      const { referrerCode, extraEntries = 0 } = req.body;
      const userId = req.session.userId!;

      if (!req.file) {
        return res.status(400).json({ message: "يجب رفع إيصال الدفع" });
      }

      // Check if user already has active membership
      const existingMembership = await storage.getUserClubMembership(userId);
      if (existingMembership && new Date(existingMembership.expirationDate) > new Date()) {
        return res.status(400).json({ message: "لديك عضوية نشطة بالفعل" });
      }

      // Get available club code
      const clubCode = await storage.getAvailableClubCode();
      if (!clubCode) {
        return res.status(500).json({ message: "لا توجد رموز عضوية متاحة" });
      }

      // Validate referrer code if provided
      let referrerCodeId = null;
      if (referrerCode) {
        const refCode = await storage.getClubCodeByCode(referrerCode);
        if (!refCode) {
          return res.status(400).json({ message: "كود الإحالة غير صحيح" });
        }
        referrerCodeId = refCode.id;
      }

      // Create membership
      const expirationDate = new Date();
      expirationDate.setFullYear(expirationDate.getFullYear() + 2);

      const membership = await storage.createClubMembership({
        userId,
        clubCodeId: clubCode.id,
        expirationDate,
        drawEntries: 1 + parseInt(extraEntries),
        referrerCodeId,
        paymentReceiptUrl: req.file.path,
        isActive: true,
      });

      res.json({ 
        membership, 
        clubCode: clubCode.code,
        message: "تهانينا! لقد اشتركت بنجاح في نادي المعرفة. سيتم مراجعة طلبك والتواصل معك خلال 24 ساعة." 
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "فشل في الاشتراك" });
    }
  });

  app.get("/api/club/membership", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const membership = await storage.getUserClubMembership(userId);
      
      if (!membership) {
        return res.status(404).json({ message: "لا توجد عضوية نشطة" });
      }

      // Get referred members
      const referredMembers = await storage.getReferredMembers(membership.clubCodeId);
      
      res.json({
        membership,
        referredMembers,
        referralRewards: Math.floor(referredMembers.length / 5) * 100,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch membership" });
    }
  });

  // Draw routes
  app.get("/api/draws/winners", async (req, res) => {
    try {
      const winners = await storage.getDrawWinners();
      res.json(winners);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch winners" });
    }
  });

  // Static file serving for uploads
  app.use("/uploads", express.static("uploads"));

  const httpServer = createServer(app);
  return httpServer;
}
