const fs = require('fs');
const path = require('path');

console.log('🔄 التبديل إلى Supabase...');

try {
  // 1. نسخ db-supabase.ts إلى db.ts
  const supabaseDbPath = path.join(__dirname, '..', 'server', 'db-supabase.ts');
  const dbPath = path.join(__dirname, '..', 'server', 'db.ts');
  
  if (fs.existsSync(supabaseDbPath)) {
    fs.copyFileSync(supabaseDbPath, dbPath);
    console.log('✅ تم تحديث ملف db.ts');
  }

  // 2. نسخ drizzle-supabase.config.ts إلى drizzle.config.ts
  const supabaseConfigPath = path.join(__dirname, '..', 'drizzle-supabase.config.ts');
  const configPath = path.join(__dirname, '..', 'drizzle.config.ts');
  
  if (fs.existsSync(supabaseConfigPath)) {
    fs.copyFileSync(supabaseConfigPath, configPath);
    console.log('✅ تم تحديث ملف drizzle.config.ts');
  }

  // 3. تحديث imports في db.ts لاستخدام schema الأصلي
  let dbContent = fs.readFileSync(dbPath, 'utf8');
  dbContent = dbContent
    .replace("drizzle-orm/better-sqlite3", "drizzle-orm/postgres-js")
    .replace("better-sqlite3", "postgres")
    .replace(/@shared\/schema-sqlite/g, "@shared/schema");
  fs.writeFileSync(dbPath, dbContent);

  console.log('🎉 تم التبديل إلى Supabase بنجاح!');
  console.log('');
  console.log('الخطوات التالية:');
  console.log('1. تحديث DATABASE_URL في ملف .env');
  console.log('2. تشغيل: npx drizzle-kit generate');
  console.log('3. تشغيل: npx drizzle-kit push');
  console.log('4. تشغيل: npm run dev');

} catch (error) {
  console.error('❌ خطأ في التبديل:', error.message);
}