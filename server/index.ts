import dotenv from "dotenv";
dotenv.config();

import express, { type Request, Response, NextFunction } from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { storage } from "./storage";

const app = express();

// Trust proxy to correctly detect HTTPS behind hosting proxies (needed for secure cookies)
app.set('trust proxy', 1);

// CORS middleware
const isProd = process.env.NODE_ENV === 'production';
app.use(cors({
  origin: isProd ? [
    'https://roeia-publishing.web.app',
    'https://roeia-publishing.firebaseapp.com'
  ] : true,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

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

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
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
    const existing = await storage.getAdminByPhone(defaultAdminPhone);
    if (!existing) {
      const hashed = await bcrypt.hash(defaultAdminPass, 10);
      await storage.createAdmin({
        phoneNumber: defaultAdminPhone,
        password: hashed,
        name: "مدير النظام",
        role: "super_admin",
        isActive: true,
      });
      log("✅ Created default admin 01044444444 / 123456");
    }
  } catch (e) {
    log("⚠️ Failed to ensure default admin:", e as any);
  }

  server.listen(port, '0.0.0.0', () => {
    log(`serving on port ${port}`);
    log(`Local: http://localhost:${port}`);
    log(`Network: http://0.0.0.0:${port}`);
  });
})();
