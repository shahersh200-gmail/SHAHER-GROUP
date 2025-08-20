"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerRoutes = registerRoutes;
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const storage_1 = require("./storage");
const schema_sqlite_1 = require("@shared/schema-sqlite");
const bcrypt_1 = __importDefault(require("bcrypt"));
const express_session_1 = __importDefault(require("express-session"));
const multer_1 = __importDefault(require("multer"));
const promises_1 = __importDefault(require("fs/promises"));
async function registerRoutes(app) {
    // Session middleware
    const isProd = process.env.NODE_ENV === 'production';
    app.use((0, express_session_1.default)({
        secret: process.env.SESSION_SECRET || "roeia-bookstore-secret",
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: false, // Set to false for local development even in production mode
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            sameSite: 'lax',
        },
    }));
    // Initialize uploads handling (local disk in dev, Firebase Storage in cloud)
    // Ensure uploads directory exists for local fallback
    try {
        await promises_1.default.access("uploads");
    }
    catch {
        await promises_1.default.mkdir("uploads", { recursive: true });
    }
    // Default: store files on local disk (development)
    let upload = (0, multer_1.default)({
        dest: 'uploads/',
        limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
        fileFilter: (req, file, cb) => {
            if (file.mimetype.startsWith('image/')) {
                cb(null, true);
            }
            else {
                cb(new Error('Only image files are allowed'));
            }
        }
    });
    // In Functions: use Firebase Storage with memory storage
    let uploadToBucket = null;
    try {
        // Dynamically require to avoid issues outside Functions
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const admin = require('firebase-admin');
        const hasAdmin = admin && admin.apps && admin.apps.length > 0;
        if (hasAdmin) {
            const bucket = admin.storage().bucket(process.env.FIREBASE_STORAGE_BUCKET || undefined);
            upload = (0, multer_1.default)({
                storage: multer_1.default.memoryStorage(),
                limits: { fileSize: 5 * 1024 * 1024 },
                fileFilter: (req, file, cb) => {
                    if (file.mimetype.startsWith('image/'))
                        cb(null, true);
                    else
                        cb(new Error('Only image files are allowed'));
                },
            });
            uploadToBucket = async (file, prefix) => {
                const safeName = `${Date.now()}_${file.originalname.replace(/\s+/g, '_')}`;
                const objectPath = `${prefix}/${safeName}`;
                const fileRef = bucket.file(objectPath);
                await fileRef.save(file.buffer, {
                    contentType: file.mimetype,
                    public: true,
                });
                // Make sure public URL works
                await fileRef.makePublic();
                return `https://storage.googleapis.com/${bucket.name}/${objectPath}`;
            };
        }
    }
    catch (e) {
        // Not running inside Firebase Functions or firebase-admin not initialized
    }
    async function getUploadedUrl(file, prefix) {
        if (!file)
            throw new Error('No file provided');
        if (uploadToBucket)
            return await uploadToBucket(file, prefix);
        return file.path;
    }
    // Auth middleware
    const requireAuth = (req, res, next) => {
        var _a;
        if (!((_a = req.session) === null || _a === void 0 ? void 0 : _a.userId)) {
            return res.status(401).json({ message: "Authentication required" });
        }
        next();
    };
    // Admin Auth middleware
    const requireAdminAuth = async (req, res, next) => {
        var _a, _b;
        console.log("RequireAdminAuth middleware - Session:", req.session);
        console.log("RequireAdminAuth middleware - AdminId:", (_a = req.session) === null || _a === void 0 ? void 0 : _a.adminId);
        console.log("RequireAdminAuth middleware - UserId:", (_b = req.session) === null || _b === void 0 ? void 0 : _b.userId);
        // Check if admin is logged in through admin system
        if (req.session.adminId) {
            try {
                const admin = await storage_1.storage.getAdminById(req.session.adminId);
                if (admin && admin.isActive && admin.phoneNumber === "01044444444") {
                    console.log("RequireAdminAuth middleware - Admin authentication successful (adminId)");
                    return next();
                }
            }
            catch (error) {
                console.log("RequireAdminAuth middleware - Error checking admin by adminId:", error);
            }
        }
        // Check if admin is logged in through regular system
        if (req.session.userId) {
            try {
                // Check if this user is actually an admin with correct phone number
                const admin = await storage_1.storage.getAdminById(req.session.userId);
                if (admin && admin.isActive && admin.phoneNumber === "01044444444") {
                    console.log("RequireAdminAuth middleware - Admin authentication successful (userId as admin)");
                    req.session.adminId = admin.id; // Set adminId for compatibility
                    return next();
                }
            }
            catch (error) {
                console.log("RequireAdminAuth middleware - Error checking admin status:", error);
            }
        }
        console.log("RequireAdminAuth middleware - No valid admin authentication or unauthorized phone number, returning 401");
        return res.status(401).json({ message: "Admin authentication required" });
    };
    // Initialize club codes if none exist
    app.get("/api/init", async (req, res) => {
        try {
            const availableCode = await storage_1.storage.getAvailableClubCode();
            if (!availableCode) {
                await storage_1.storage.generateClubCodes(1000);
            }
            res.json({ message: "Initialization complete" });
        }
        catch (error) {
            res.status(500).json({ message: "Initialization failed" });
        }
    });
    // Auth routes
    app.post("/api/register", async (req, res) => {
        try {
            console.log("Register request body:", req.body);
            // Parse only allowed fields and ignore extra ones like confirmPassword
            const userData = schema_sqlite_1.insertUserSchema
                .pick({ fullName: true, phoneNumber: true, password: true, address: true })
                .parse({
                fullName: req.body.fullName,
                phoneNumber: req.body.phoneNumber,
                password: req.body.password,
                address: req.body.address,
            });
            console.log("Parsed user data:", userData);
            // Check if user already exists
            const existingUser = await storage_1.storage.getUserByPhone(userData.phoneNumber);
            if (existingUser) {
                console.log("User already exists:", userData.phoneNumber);
                return res.status(400).json({ message: "رقم الهاتف مستخدم بالفعل" });
            }
            // Hash password
            const hashedPassword = await bcrypt_1.default.hash(userData.password, 10);
            console.log("Password hashed successfully");
            const user = await storage_1.storage.createUser({
                ...userData,
                password: hashedPassword,
            });
            console.log("User created:", user.id);
            req.session.userId = user.id;
            console.log("Session set for user:", user.id);
            res.json({ user: { ...user, password: undefined } });
        }
        catch (error) {
            console.error("Register error:", error);
            if (error.name === 'ZodError') {
                return res.status(400).json({
                    message: "بيانات غير صحيحة: " + error.errors.map((e) => e.message).join(", ")
                });
            }
            res.status(400).json({ message: error.message || "فشل في التسجيل" });
        }
    });
    app.post("/api/login", async (req, res) => {
        try {
            console.log("Login request body:", req.body);
            const { phoneNumber, password } = schema_sqlite_1.loginSchema.parse(req.body);
            console.log("Login attempt for phone:", phoneNumber);
            // First check if it's a regular user
            const user = await storage_1.storage.getUserByPhone(phoneNumber);
            if (user) {
                const validPassword = await bcrypt_1.default.compare(password, user.password);
                if (!validPassword) {
                    console.log("Invalid password for user:", phoneNumber);
                    return res.status(401).json({ message: "رقم الهاتف أو كلمة المرور غير صحيحة" });
                }
                req.session.userId = user.id;
                console.log("Login successful for user:", user.id);
                return res.json({ user: { ...user, password: undefined } });
            }
            // If not found as regular user, check if it's an admin
            const admin = await storage_1.storage.getAdminByPhone(phoneNumber);
            if (admin && admin.isActive) {
                const validPassword = await bcrypt_1.default.compare(password, admin.password);
                if (!validPassword) {
                    console.log("Invalid password for admin:", phoneNumber);
                    return res.status(401).json({ message: "رقم الهاتف أو كلمة المرور غير صحيحة" });
                }
                // Set both admin and user session (admin acts as user in main app)
                req.session.adminId = admin.id;
                req.session.userId = admin.id; // Use admin ID as user ID for UI purposes
                // Update admin last login
                await storage_1.storage.updateAdminLastLogin(admin.id);
                console.log("Login successful for admin:", admin.id);
                // Return admin as user object but mark as admin
                return res.json({
                    user: {
                        id: admin.id,
                        fullName: admin.name,
                        phoneNumber: admin.phoneNumber,
                        isAdmin: true,
                        role: admin.role
                    }
                });
            }
            // Neither user nor admin found
            console.log("User/Admin not found:", phoneNumber);
            return res.status(401).json({ message: "رقم الهاتف أو كلمة المرور غير صحيحة" });
        }
        catch (error) {
            console.error("Login error:", error);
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
            // Check if this is an admin session
            if (req.session.adminId) {
                const admin = await storage_1.storage.getAdminById(req.session.adminId);
                if (admin) {
                    return res.json({
                        id: admin.id,
                        fullName: admin.name,
                        phoneNumber: admin.phoneNumber,
                        isAdmin: true,
                        role: admin.role
                    });
                }
            }
            // Regular user
            const user = await storage_1.storage.getUser(req.session.userId);
            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }
            res.json({ ...user, password: undefined });
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch user" });
        }
    });
    // Books routes
    app.get("/api/books", async (req, res) => {
        try {
            const books = await storage_1.storage.getBooks();
            res.json(books);
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch books" });
        }
    });
    app.get("/api/books/:id", async (req, res) => {
        try {
            const book = await storage_1.storage.getBook(parseInt(req.params.id));
            if (!book) {
                return res.status(404).json({ message: "Book not found" });
            }
            res.json(book);
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch book" });
        }
    });
    // Categories routes
    app.get("/api/categories", async (req, res) => {
        try {
            const categories = await storage_1.storage.getCategories();
            res.json(categories);
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch categories" });
        }
    });
    app.get("/api/categories/:id/books", async (req, res) => {
        try {
            const books = await storage_1.storage.getBooksByCategory(parseInt(req.params.id));
            res.json(books);
        }
        catch (error) {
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
            }
            catch (error) {
                return res.status(400).json({ message: "خطأ في تنسيق البيانات" });
            }
            const userId = req.session.userId;
            if (!items || !Array.isArray(items) || items.length === 0) {
                return res.status(400).json({ message: "يجب تحديد عناصر الطلب" });
            }
            if (!req.file) {
                return res.status(400).json({ message: "يجب رفع إيصال الدفع" });
            }
            const receiptUrl = await getUploadedUrl(req.file, `receipts/orders/${userId}`);
            // Calculate total and validate stock
            let totalAmount = 0;
            const orderItemsData = [];
            for (const item of items) {
                const book = await storage_1.storage.getBook(item.bookId);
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
            const order = await storage_1.storage.createOrder({
                userId,
                totalAmount: totalAmount.toString(),
                paymentMethod,
                paymentReceiptUrl: receiptUrl,
                status: "pending",
            });
            // Create order items with orderId
            const orderItems = orderItemsData.map(item => ({
                ...item,
                orderId: order.id,
            }));
            await storage_1.storage.createOrderItems(orderItems);
            // Update stock quantities
            for (const item of items) {
                const book = await storage_1.storage.getBook(item.bookId);
                if (book) {
                    await storage_1.storage.updateBookStock(book.id, book.stockQuantity - item.quantity);
                }
            }
            res.json({ order, message: "تم إنشاء الطلب بنجاح. سيتم التواصل معك خلال 24 ساعة لتأكيد الطلب وشحن الكتب." });
        }
        catch (error) {
            res.status(500).json({ message: error.message || "فشل في إنشاء الطلب" });
        }
    });
    app.get("/api/orders", requireAuth, async (req, res) => {
        try {
            const userId = req.session.userId;
            const orders = await storage_1.storage.getUserOrders(userId);
            res.json(orders);
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch orders" });
        }
    });
    // Club routes
    app.post("/api/club/subscribe", requireAuth, upload.single('receipt'), async (req, res) => {
        try {
            const { referrerCode } = req.body;
            const userId = req.session.userId;
            if (!req.file) {
                return res.status(400).json({ message: "يجب رفع إيصال الدفع" });
            }
            // Check if user already has active membership
            const existingMembership = await storage_1.storage.getUserClubMembership(userId);
            if (existingMembership && new Date(existingMembership.expirationDate) > new Date()) {
                return res.status(400).json({ message: "لديك عضوية نشطة بالفعل" });
            }
            // Get available club code
            const clubCode = await storage_1.storage.getAvailableClubCode();
            if (!clubCode) {
                return res.status(500).json({ message: "لا توجد رموز عضوية متاحة" });
            }
            // Validate referrer code if provided
            let referrerCodeId = null;
            if (referrerCode) {
                const refCode = await storage_1.storage.getClubCodeByCode(referrerCode);
                if (!refCode) {
                    return res.status(400).json({ message: "كود الإحالة غير صحيح" });
                }
                referrerCodeId = refCode.id;
            }
            // Create membership (with base 1 entry only)
            const expirationDate = new Date();
            expirationDate.setFullYear(expirationDate.getFullYear() + 2);
            const receiptUrl = await getUploadedUrl(req.file, `receipts/memberships/${userId}`);
            const membership = await storage_1.storage.createClubMembership({
                userId,
                clubCodeId: clubCode.id,
                expirationDate,
                drawEntries: 1, // Base membership always has 1 entry
                referrerCodeId,
                paymentReceiptUrl: receiptUrl,
                isActive: true,
            });
            res.json({
                membership,
                clubCode: clubCode.code,
                message: "تهانينا! لقد اشتركت بنجاح في نادي المعرفة. سيتم مراجعة طلبك والتواصل معك خلال 24 ساعة."
            });
        }
        catch (error) {
            res.status(500).json({ message: error.message || "فشل في الاشتراك" });
        }
    });
    app.get("/api/club/membership", requireAuth, async (req, res) => {
        try {
            const userId = req.session.userId;
            const membership = await storage_1.storage.getUserClubMembership(userId);
            if (!membership) {
                return res.status(404).json({ message: "لا توجد عضوية نشطة" });
            }
            // Get referred members
            const referredMembers = await storage_1.storage.getReferredMembers(membership.clubCodeId);
            // Get total draw entries (base + purchased)
            const totalDrawEntries = await storage_1.storage.getUserTotalDrawEntries(userId);
            // Get draw entries purchases
            const drawEntriesPurchases = await storage_1.storage.getUserDrawEntriesPurchases(userId);
            res.json({
                membership,
                referredMembers,
                referralRewards: Math.floor(referredMembers.length / 5) * 100,
                totalDrawEntries,
                drawEntriesPurchases,
            });
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch membership" });
        }
    });
    // Purchase draw entries (separate from membership)
    app.post("/api/club/purchase-entries", requireAuth, upload.single('receipt'), async (req, res) => {
        var _a;
        try {
            console.log("=== بدء API /api/club/purchase-entries ===");
            console.log("req.body:", req.body);
            console.log("req.file:", req.file ? "موجود" : "غير موجود");
            console.log("req.session.userId:", (_a = req.session) === null || _a === void 0 ? void 0 : _a.userId);
            const { entriesCount, paymentMethod } = req.body;
            const userId = req.session.userId;
            console.log("entriesCount:", entriesCount);
            console.log("paymentMethod:", paymentMethod);
            console.log("userId:", userId);
            if (!req.file) {
                console.log("خطأ: لا يوجد ملف");
                return res.status(400).json({ message: "يجب رفع إيصال الدفع" });
            }
            console.log("فحص العضوية للمستخدم:", userId);
            // Check if user has active membership
            const membership = await storage_1.storage.getUserClubMembership(userId);
            console.log("العضوية:", membership);
            if (!membership) {
                console.log("خطأ: لا توجد عضوية");
                return res.status(400).json({ message: "يجب أن تكون عضواً في النادي أولاً لشراء فرص فوز إضافية" });
            }
            if (new Date(membership.expirationDate) <= new Date()) {
                console.log("خطأ: العضوية منتهية الصلاحية");
                return res.status(400).json({ message: "عضويتك في النادي منتهية الصلاحية" });
            }
            const entries = parseInt(entriesCount);
            console.log("عدد الفرص المطلوب:", entries);
            if (isNaN(entries) || entries <= 0) {
                console.log("خطأ: عدد فرص غير صالح");
                return res.status(400).json({ message: "عدد الفرص يجب أن يكون رقماً صحيحاً أكبر من صفر" });
            }
            const totalAmount = entries * 100; // 100 جنيه لكل فرصة
            console.log("المبلغ الإجمالي:", totalAmount);
            console.log("إنشاء سجل الشراء...");
            const receiptUrl = await getUploadedUrl(req.file, `receipts/entries/${userId}`);
            const purchase = await storage_1.storage.createDrawEntriesPurchase({
                userId,
                clubMembershipId: membership.id,
                entriesCount: entries,
                totalAmount: totalAmount.toString(),
                paymentMethod,
                paymentReceiptUrl: receiptUrl,
                status: 'pending',
            });
            console.log("تم إنشاء الشراء بنجاح:", purchase);
            const message = `تم طلب شراء ${entries} فرصة فوز إضافية بإجمالي ${totalAmount} جنيه. سيتم مراجعة طلبك والتواصل معك خلال 24 ساعة.`;
            res.json({
                purchase,
                message
            });
            console.log("=== انتهى API بنجاح ===");
        }
        catch (error) {
            console.error("خطأ في API:", error);
            console.error("تفاصيل الخطأ:", error.message);
            console.error("Stack trace:", error.stack);
            res.status(500).json({ message: error.message || "فشل في شراء فرص الفوز" });
        }
    });
    // Draw routes
    app.get("/api/draws/winners", async (req, res) => {
        try {
            const winners = await storage_1.storage.getDrawWinners();
            res.json(winners);
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch winners" });
        }
    });
    // Check if current user is an admin (for UI purposes)
    app.get("/api/check-admin", async (req, res) => {
        try {
            if (req.session.adminId) {
                const admin = await storage_1.storage.getAdminById(req.session.adminId);
                if (admin && admin.isActive) {
                    return res.json({
                        isAdmin: true,
                        admin: {
                            id: admin.id,
                            name: admin.name,
                            phoneNumber: admin.phoneNumber,
                            role: admin.role,
                        }
                    });
                }
            }
            res.json({ isAdmin: false });
        }
        catch (error) {
            res.json({ isAdmin: false });
        }
    });
    // ===== ADMIN ROUTES =====
    // Admin login
    app.post("/api/admin/login", async (req, res) => {
        try {
            const { phoneNumber, password } = schema_sqlite_1.adminLoginSchema.parse(req.body);
            // Security check: Only allow specific admin phone number
            if (phoneNumber !== "01044444444") {
                return res.status(401).json({ message: "بيانات الدخول غير صحيحة" });
            }
            const admin = await storage_1.storage.getAdminByPhone(phoneNumber);
            if (!admin || !admin.isActive) {
                return res.status(401).json({ message: "بيانات الدخول غير صحيحة" });
            }
            const isValid = await bcrypt_1.default.compare(password, admin.password);
            if (!isValid) {
                return res.status(401).json({ message: "بيانات الدخول غير صحيحة" });
            }
            // Update last login
            await storage_1.storage.updateAdminLastLogin(admin.id);
            req.session.adminId = admin.id;
            res.json({
                admin: {
                    id: admin.id,
                    name: admin.name,
                    phoneNumber: admin.phoneNumber,
                    role: admin.role,
                },
                message: "تم تسجيل الدخول بنجاح"
            });
        }
        catch (error) {
            res.status(500).json({ message: error.message || "فشل في تسجيل الدخول" });
        }
    });
    // Admin logout
    app.post("/api/admin/logout", requireAdminAuth, async (req, res) => {
        req.session.adminId = undefined;
        res.json({ message: "تم تسجيل الخروج بنجاح" });
    });
    // Get current admin
    app.get("/api/admin/me", requireAdminAuth, async (req, res) => {
        try {
            const adminId = req.session.adminId;
            const admin = await storage_1.storage.getAdminById(adminId);
            if (!admin) {
                return res.status(404).json({ message: "Admin not found" });
            }
            res.json({
                id: admin.id,
                name: admin.name,
                phoneNumber: admin.phoneNumber,
                role: admin.role
            });
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch admin data" });
        }
    });
    // Get dashboard statistics
    app.get("/api/admin/dashboard/stats", requireAdminAuth, async (req, res) => {
        try {
            console.log("Fetching dashboard stats...");
            console.log("Getting users...");
            const users = await storage_1.storage.getAllUsers();
            console.log(`Found ${users.length} users`);
            console.log("Getting memberships...");
            const memberships = await storage_1.storage.getAllMemberships();
            console.log(`Found ${memberships.length} memberships`);
            console.log("Getting orders...");
            const orders = await storage_1.storage.getAllOrders();
            console.log(`Found ${orders.length} orders`);
            console.log("Getting purchases...");
            const purchases = await storage_1.storage.getAllDrawEntriesPurchases();
            console.log(`Found ${purchases.length} purchases`);
            const stats = {
                totalUsers: users.length,
                totalMemberships: memberships.length,
                activeMemberships: memberships.filter(m => m.isActive).length,
                totalOrders: orders.length,
                pendingOrders: orders.filter(o => o.status === 'pending').length,
                totalEntriesPurchases: purchases.length,
                pendingEntriesPurchases: purchases.filter(p => p.status === 'pending').length,
                totalRevenue: orders.reduce((sum, order) => sum + parseFloat(order.totalAmount), 0),
            };
            console.log("Dashboard stats calculated successfully", stats);
            res.json(stats);
        }
        catch (error) {
            console.error("Error fetching dashboard statistics:", error);
            res.status(500).json({ message: error.message || "Failed to fetch dashboard statistics" });
        }
    });
    // Users management
    app.get("/api/admin/users", requireAdminAuth, async (req, res) => {
        try {
            const users = await storage_1.storage.getAllUsers();
            res.json(users);
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch users" });
        }
    });
    app.delete("/api/admin/users/:id", requireAdminAuth, async (req, res) => {
        try {
            const userId = parseInt(req.params.id);
            await storage_1.storage.deleteUser(userId);
            res.json({ message: "تم حذف المستخدم بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: "فشل في حذف المستخدم" });
        }
    });
    // Memberships management
    app.get("/api/admin/memberships", requireAdminAuth, async (req, res) => {
        try {
            const memberships = await storage_1.storage.getAllMemberships();
            res.json(memberships);
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch memberships" });
        }
    });
    app.patch("/api/admin/memberships/:id/status", requireAdminAuth, async (req, res) => {
        try {
            const membershipId = parseInt(req.params.id);
            const { isActive } = req.body;
            await storage_1.storage.updateMembershipStatus(membershipId, isActive);
            res.json({ message: "تم تحديث حالة العضوية بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: "فشل في تحديث حالة العضوية" });
        }
    });
    app.patch("/api/admin/memberships/:id/entries", requireAdminAuth, async (req, res) => {
        try {
            const membershipId = parseInt(req.params.id);
            const { drawEntries } = req.body;
            await storage_1.storage.updateUserDrawEntries(membershipId, drawEntries);
            res.json({ message: "تم تحديث عدد فرص السحب بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: "فشل في تحديث عدد فرص السحب" });
        }
    });
    app.delete("/api/admin/memberships/:id", requireAdminAuth, async (req, res) => {
        try {
            const membershipId = parseInt(req.params.id);
            await storage_1.storage.deleteMembership(membershipId);
            res.json({ message: "تم حذف العضوية بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: "فشل في حذف العضوية" });
        }
    });
    // Orders management
    app.get("/api/admin/orders", requireAdminAuth, async (req, res) => {
        try {
            const orders = await storage_1.storage.getAllOrders();
            res.json(orders);
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch orders" });
        }
    });
    app.patch("/api/admin/orders/:id/status", requireAdminAuth, async (req, res) => {
        try {
            const orderId = parseInt(req.params.id);
            const { status } = req.body;
            await storage_1.storage.updateOrderStatus(orderId, status);
            res.json({ message: "تم تحديث حالة الطلب بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: "فشل في تحديث حالة الطلب" });
        }
    });
    // Draw entries purchases management
    app.get("/api/admin/draw-entries-purchases", requireAdminAuth, async (req, res) => {
        try {
            const purchases = await storage_1.storage.getAllDrawEntriesPurchases();
            res.json(purchases);
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch draw entries purchases" });
        }
    });
    app.patch("/api/admin/draw-entries-purchases/:id/status", requireAdminAuth, async (req, res) => {
        try {
            const purchaseId = parseInt(req.params.id);
            const { status } = req.body;
            await storage_1.storage.updateDrawEntriesPurchaseStatus(purchaseId, status);
            res.json({ message: "تم تحديث حالة شراء فرص الفوز بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: "فشل في تحديث حالة شراء فرص الفوز" });
        }
    });
    // Books management
    app.get("/api/admin/books", requireAdminAuth, async (req, res) => {
        try {
            const books = await storage_1.storage.getBooks();
            res.json(books);
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch books" });
        }
    });
    app.post("/api/admin/books", requireAdminAuth, upload.single('coverImage'), async (req, res) => {
        try {
            let coverImageUrl = null;
            if (req.file) {
                coverImageUrl = await getUploadedUrl(req.file, `books/covers`);
            }
            const bookData = {
                title: req.body.title,
                author: req.body.author,
                price: req.body.price, // keep as string for schema
                yearOfPublication: parseInt(req.body.yearOfPublication),
                stockQuantity: parseInt(req.body.stockQuantity),
                categoryId: parseInt(req.body.categoryId),
                coverImageUrl: coverImageUrl || undefined,
            };
            const book = await storage_1.storage.createBook(bookData);
            res.json({ book, message: "تم إضافة الكتاب بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: error.message || "فشل في إضافة الكتاب" });
        }
    });
    app.put("/api/admin/books/:id", requireAdminAuth, upload.single('coverImage'), async (req, res) => {
        try {
            const bookId = parseInt(req.params.id);
            const updateData = {
                title: req.body.title,
                author: req.body.author,
                price: req.body.price,
                yearOfPublication: parseInt(req.body.yearOfPublication),
                stockQuantity: parseInt(req.body.stockQuantity),
                categoryId: parseInt(req.body.categoryId),
            };
            if (req.file) {
                updateData.coverImageUrl = await getUploadedUrl(req.file, `books/covers`);
            }
            const book = await storage_1.storage.updateBook(bookId, updateData);
            res.json({ book, message: "تم تحديث الكتاب بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: error.message || "فشل في تحديث الكتاب" });
        }
    });
    app.delete("/api/admin/books/:id", requireAdminAuth, async (req, res) => {
        try {
            const bookId = parseInt(req.params.id);
            await storage_1.storage.deleteBook(bookId);
            res.json({ message: "تم حذف الكتاب بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: "فشل في حذف الكتاب" });
        }
    });
    // Categories management
    app.get("/api/admin/categories", requireAdminAuth, async (req, res) => {
        try {
            const categories = await storage_1.storage.getCategories();
            res.json(categories);
        }
        catch (error) {
            res.status(500).json({ message: "Failed to fetch categories" });
        }
    });
    app.post("/api/admin/categories", requireAdminAuth, async (req, res) => {
        try {
            const category = await storage_1.storage.createCategory(req.body);
            res.json({ category, message: "تم إضافة التصنيف بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: error.message || "فشل في إضافة التصنيف" });
        }
    });
    app.put("/api/admin/categories/:id", requireAdminAuth, async (req, res) => {
        try {
            const categoryId = parseInt(req.params.id);
            const category = await storage_1.storage.updateCategory(categoryId, req.body);
            res.json({ category, message: "تم تحديث التصنيف بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: error.message || "فشل في تحديث التصنيف" });
        }
    });
    app.delete("/api/admin/categories/:id", requireAdminAuth, async (req, res) => {
        try {
            const categoryId = parseInt(req.params.id);
            await storage_1.storage.deleteCategory(categoryId);
            res.json({ message: "تم حذف التصنيف بنجاح" });
        }
        catch (error) {
            res.status(500).json({ message: "فشل في حذف التصنيف" });
        }
    });
    // ===== END ADMIN ROUTES =====
    // Static file serving for uploads
    app.use("/uploads", express_1.default.static("uploads"));
    // Static file serving for public assets (images, logos, etc.)
    app.use("/images", express_1.default.static("public/images"));
    app.use("/favicon.svg", express_1.default.static("public/favicon.svg"));
    const httpServer = (0, http_1.createServer)(app);
    return httpServer;
}
//# sourceMappingURL=routes.js.map