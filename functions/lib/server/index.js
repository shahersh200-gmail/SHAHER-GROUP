"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const routes_1 = require("./routes");
const vite_1 = require("./vite");
const storage_1 = require("./storage");
const app = (0, express_1.default)();
// Trust proxy to correctly detect HTTPS behind hosting proxies (needed for secure cookies)
app.set('trust proxy', 1);
// CORS middleware
const isProd = process.env.NODE_ENV === 'production';
app.use((0, cors_1.default)({
    origin: isProd ? [
        'https://roeia-publishing.web.app',
        'https://roeia-publishing.firebaseapp.com'
    ] : true,
    credentials: true,
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: false }));
app.use((req, res, next) => {
    const start = Date.now();
    const path = req.path;
    let capturedJsonResponse = undefined;
    const originalResJson = res.json;
    res.json = function (bodyJson, ...args) {
        capturedJsonResponse = bodyJson;
        return originalResJson.apply(res, [bodyJson, ...args]);
    };
    res.on("finish", () => {
        const duration = Date.now() - start;
        if (path.startsWith("/api")) {
            let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
            if (capturedJsonResponse) {
                logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
            }
            if (logLine.length > 80) {
                logLine = logLine.slice(0, 79) + "…";
            }
            (0, vite_1.log)(logLine);
        }
    });
    next();
});
(async () => {
    const server = await (0, routes_1.registerRoutes)(app);
    app.use((err, _req, res, _next) => {
        const status = err.status || err.statusCode || 500;
        const message = err.message || "Internal Server Error";
        res.status(status).json({ message });
        throw err;
    });
    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (app.get("env") === "development") {
        await (0, vite_1.setupVite)(app, server);
    }
    else {
        (0, vite_1.serveStatic)(app);
    }
    // When hosted behind a different origin (e.g., Firebase Hosting), make sure cookies can be set
    if (isProd) {
        process.env.SESSION_COOKIE_SAMESITE = 'none';
    }
    // ALWAYS serve the app on the port specified in the environment variable PORT
    // Other ports are firewalled. Default to 4000 if not specified.
    // this serves both the API and the client.
    // It is the only port that is not firewalled.
    const port = parseInt(process.env.PORT || '4000', 10);
    // Ensure default admin exists (phone: 01044444444 / pass: 123456)
    try {
        const defaultAdminPhone = "01044444444";
        const defaultAdminPass = "123456";
        const existing = await storage_1.storage.getAdminByPhone(defaultAdminPhone);
        if (!existing) {
            const hashed = await bcrypt_1.default.hash(defaultAdminPass, 10);
            await storage_1.storage.createAdmin({
                phoneNumber: defaultAdminPhone,
                password: hashed,
                name: "مدير النظام",
                role: "super_admin",
                isActive: true,
            });
            (0, vite_1.log)("✅ Created default admin 01044444444 / 123456");
        }
    }
    catch (e) {
        (0, vite_1.log)("⚠️ Failed to ensure default admin:", e);
    }
    server.listen(port, '0.0.0.0', () => {
        (0, vite_1.log)(`serving on port ${port}`);
        (0, vite_1.log)(`Local: http://localhost:${port}`);
        (0, vite_1.log)(`Network: http://0.0.0.0:${port}`);
    });
})();
//# sourceMappingURL=index.js.map