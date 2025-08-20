"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.api = void 0;
const https_1 = require("firebase-functions/v2/https");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const bcrypt_1 = __importDefault(require("bcrypt"));
// Create Express app
const app = (0, express_1.default)();
// Trust proxy for secure cookies behind Firebase Hosting
app.set("trust proxy", 1);
// CORS setup - Allow all origins for now
app.use((0, cors_1.default)({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: false }));
// Simple in-memory storage
const adminUsers = [{
        id: 1,
        phoneNumber: "01044444444",
        password: "$2b$10$K5zQj0xGGQ2pZb9Xv8yWCe8DJwZMxFQ3qTJ8YzK5QqUqVqR5Xz5lG", // 123456
        name: "مدير النظام",
        role: "super_admin",
        isActive: true
    }];
const users = [];
// Health check
app.get("/", (req, res) => {
    res.json({ status: "OK", message: "Firebase Function is working" });
});
// Admin login
app.post("/api/admin/login", async (req, res) => {
    try {
        console.log('Admin login attempt:', req.body);
        const { phoneNumber, password } = req.body;
        if (!phoneNumber || !password) {
            return res.status(400).json({ message: "رقم الهاتف وكلمة المرور مطلوبان" });
        }
        // Security check: Only allow specific admin phone number
        if (phoneNumber !== "01044444444") {
            console.log('Unauthorized phone number:', phoneNumber);
            return res.status(401).json({ message: "بيانات الدخول غير صحيحة" });
        }
        const admin = adminUsers.find(a => a.phoneNumber === phoneNumber);
        if (!admin || !admin.isActive) {
            console.log('Admin not found or inactive');
            return res.status(401).json({ message: "بيانات الدخول غير صحيحة" });
        }
        const isValid = await bcrypt_1.default.compare(password, admin.password);
        if (!isValid) {
            console.log('Invalid password');
            return res.status(401).json({ message: "بيانات الدخول غير صحيحة" });
        }
        console.log('Admin login successful');
        res.json({
            admin: {
                id: admin.id,
                name: admin.name,
                phoneNumber: admin.phoneNumber,
                role: admin.role,
            },
            message: "تم تسجيل الدخول بنجاح",
            token: `admin_${admin.id}_${Date.now()}`
        });
    }
    catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ message: "فشل في تسجيل الدخول" });
    }
});
// Regular user login
app.post("/api/login", async (req, res) => {
    try {
        console.log('User login attempt:', req.body);
        const { phoneNumber, password } = req.body;
        if (!phoneNumber || !password) {
            return res.status(400).json({ message: "رقم الهاتف وكلمة المرور مطلوبان" });
        }
        const user = {
            id: users.length + 1,
            fullName: "مستخدم تجريبي",
            phoneNumber,
            address: "عنوان تجريبي",
            createdAt: new Date().toISOString()
        };
        users.push(user);
        console.log('User login successful');
        res.json({
            user,
            message: "تم تسجيل الدخول بنجاح",
            token: `user_${user.id}_${Date.now()}`
        });
    }
    catch (error) {
        console.error('User login error:', error);
        res.status(500).json({ message: "فشل في تسجيل الدخول" });
    }
});
// User registration
app.post("/api/register", async (req, res) => {
    try {
        console.log('User registration:', req.body);
        const { fullName, phoneNumber, address, password } = req.body;
        if (!fullName || !phoneNumber || !address || !password) {
            return res.status(400).json({ message: "جميع الحقول مطلوبة" });
        }
        const user = {
            id: users.length + 1,
            fullName,
            phoneNumber,
            address,
            createdAt: new Date().toISOString()
        };
        users.push(user);
        console.log('User registration successful');
        res.json({
            user,
            message: "تم إنشاء الحساب بنجاح",
            token: `user_${user.id}_${Date.now()}`
        });
    }
    catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: "فشل في إنشاء الحساب" });
    }
});
// Get current user
app.get("/api/me", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer user_')) {
        return res.status(401).json({ message: "Authentication required" });
    }
    const user = {
        id: 1,
        fullName: "مستخدم تجريبي",
        phoneNumber: "01234567890",
        address: "عنوان تجريبي"
    };
    res.json(user);
});
// Get current admin
app.get("/api/admin/me", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer admin_')) {
        return res.status(401).json({ message: "Admin authentication required" });
    }
    const admin = adminUsers[0];
    res.json({
        id: admin.id,
        name: admin.name,
        phoneNumber: admin.phoneNumber,
        role: admin.role
    });
});
// Check if user is admin
app.get("/api/check-admin", (req, res) => {
    const authHeader = req.headers.authorization;
    const isAdmin = authHeader && authHeader.startsWith('Bearer admin_');
    res.json({ isAdmin: !!isAdmin });
});
// Basic endpoints
app.get("/api/books", (req, res) => {
    res.json([]);
});
app.get("/api/categories", (req, res) => {
    res.json([]);
});
// Dashboard stats
app.get("/api/admin/dashboard/stats", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer admin_')) {
        return res.status(401).json({ message: "Admin authentication required" });
    }
    res.json({
        totalUsers: users.length,
        totalBooks: 0,
        totalCategories: 0,
        totalOrders: 0,
        totalRevenue: 0,
        activeMemberships: 0,
        pendingOrders: 0,
        completedOrders: 0
    });
});
// Logout
app.post("/api/logout", (req, res) => {
    res.json({ message: "تم تسجيل الخروج بنجاح" });
});
// Middleware for admin endpoints
const requireAdminAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer admin_')) {
        return res.status(401).json({ message: "Admin authentication required" });
    }
    next();
};
// Admin-only endpoints
app.get("/api/admin/users", requireAdminAuth, (req, res) => {
    res.json(users);
});
app.get("/api/admin/orders", requireAdminAuth, (req, res) => {
    res.json([]);
});
app.get("/api/admin/memberships", requireAdminAuth, (req, res) => {
    res.json([]);
});
app.get("/api/admin/draw-entries-purchases", requireAdminAuth, (req, res) => {
    res.json([]);
});
app.get("/api/admin/books", requireAdminAuth, (req, res) => {
    res.json([]);
});
app.get("/api/admin/categories", requireAdminAuth, (req, res) => {
    res.json([]);
});
console.log("✅ Firebase Function initialized successfully");
// Export the Express app as a Firebase Function
exports.api = (0, https_1.onRequest)({
    cors: true,
    memory: "256MiB",
    timeoutSeconds: 60,
}, app);
//# sourceMappingURL=index.js.map