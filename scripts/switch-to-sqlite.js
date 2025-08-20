import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔄 التبديل إلى SQLite...');

try {
  // إنشاء محتوى db.ts للـ SQLite
  const sqliteDbContent = `import dotenv from "dotenv";
dotenv.config();

import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from "@shared/schema-sqlite";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// For SQLite development database
const sqlite = new Database('./dev.db');
export const db = drizzle(sqlite, { schema });`;

  // إنشاء محتوى drizzle.config.ts للـ SQLite
  const sqliteConfigContent = `import { defineConfig } from "drizzle-kit";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL, ensure the database is provisioned");
}

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema-sqlite.ts",
  dialect: "sqlite",
  dbCredentials: {
    url: "./dev.db",
  },
});`;

  // كتابة الملفات
  const dbPath = path.join(__dirname, '..', 'server', 'db.ts');
  const configPath = path.join(__dirname, '..', 'drizzle.config.ts');
  
  fs.writeFileSync(dbPath, sqliteDbContent);
  fs.writeFileSync(configPath, sqliteConfigContent);

  console.log('✅ تم تحديث ملف db.ts');
  console.log('✅ تم تحديث ملف drizzle.config.ts');

  console.log('🎉 تم التبديل إلى SQLite بنجاح!');
  console.log('');
  console.log('الخطوات التالية:');
  console.log('1. تأكد من أن DATABASE_URL="file:./dev.db" في ملف .env');
  console.log('2. تشغيل: npm run dev');

} catch (error) {
  console.error('❌ خطأ في التبديل:', error.message);
}