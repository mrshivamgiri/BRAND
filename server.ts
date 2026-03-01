import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("brandflow.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    name TEXT,
    role TEXT DEFAULT 'user',
    status TEXT DEFAULT 'approved', -- approved, pending, rejected
    is_active INTEGER DEFAULT 1,
    subscription_plan TEXT DEFAULT 'free',
    downloads_remaining INTEGER DEFAULT 5,
    balance DECIMAL(10,2) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS business_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    company_name TEXT,
    logo_url TEXT,
    tagline TEXT,
    contact_phone TEXT,
    contact_email TEXT,
    website TEXT,
    offer_text TEXT,
    address TEXT,
    designation TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
  
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    label TEXT,
    priority INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    designer_id INTEGER,
    name TEXT,
    type TEXT, -- logo, icon, sticker, bg, font
    url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    designer_id INTEGER,
    name TEXT,
    category TEXT,
    tags TEXT,
    image_urls TEXT, -- JSON array of strings
    config TEXT, -- JSON configuration for elements
    status TEXT DEFAULT 'published', -- draft, pending, approved, published, removed
    is_active INTEGER DEFAULT 1,
    views INTEGER DEFAULT 0,
    downloads INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

try { db.exec("ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'approved'"); } catch (_) { }
try { db.exec("ALTER TABLE users ADD COLUMN is_active INTEGER DEFAULT 1"); } catch (_) { }
try { db.exec("UPDATE users SET status = 'approved' WHERE role IN ('user', 'admin') AND (status IS NULL OR status = '')"); } catch (_) { }
try { db.exec("UPDATE users SET status = 'pending' WHERE role = 'designer' AND (status IS NULL OR status = '')"); } catch (_) { }
try { db.exec("ALTER TABLE users ADD COLUMN balance DECIMAL(10,2) DEFAULT 0"); } catch (_) { }
try { db.exec("ALTER TABLE users ADD COLUMN last_active DATETIME DEFAULT CURRENT_TIMESTAMP"); } catch (_) { }

try { db.exec("ALTER TABLE business_profiles ADD COLUMN tagline TEXT"); } catch (_) { }
try { db.exec("ALTER TABLE business_profiles ADD COLUMN contact_phone TEXT"); } catch (_) { }
try { db.exec("ALTER TABLE business_profiles ADD COLUMN contact_email TEXT"); } catch (_) { }
try { db.exec("ALTER TABLE business_profiles ADD COLUMN website TEXT"); } catch (_) { }
try { db.exec("ALTER TABLE business_profiles ADD COLUMN offer_text TEXT"); } catch (_) { }
try { db.exec("ALTER TABLE business_profiles ADD COLUMN address TEXT"); } catch (_) { }
try { db.exec("ALTER TABLE business_profiles ADD COLUMN designation TEXT"); } catch (_) { }
try { db.exec("ALTER TABLE templates ADD COLUMN tags TEXT"); } catch (_) { }
try { db.exec("ALTER TABLE templates ADD COLUMN description TEXT"); } catch (_) { }
try { db.exec("ALTER TABLE templates ADD COLUMN status TEXT DEFAULT 'published'"); } catch (_) {
  // Ensure we migrate if column already exists
  try { db.exec("UPDATE templates SET status = 'published' WHERE status IS NULL OR status = ''"); } catch (__) { }
}
try { db.exec("ALTER TABLE templates ADD COLUMN views INTEGER DEFAULT 0"); } catch (_) { }
try { db.exec("ALTER TABLE templates ADD COLUMN downloads INTEGER DEFAULT 0"); } catch (_) { }

// Seed initial templates if empty
const templateCount = db.prepare("SELECT COUNT(*) as count FROM templates").get() as { count: number };
if (templateCount.count === 0) {
  const insertTemplate = db.prepare("INSERT INTO templates (name, category, image_urls, config, designer_id) VALUES (?, ?, ?, ?, ?)");
  insertTemplate.run("Diwali Celebration", "Festival", JSON.stringify(["https://picsum.photos/seed/diwali/800/800"]), JSON.stringify({
    logo: { x: 50, y: 50, width: 100, height: 100 },
    text: { x: 50, y: 160, fontSize: 32, color: "#ffffff" }
  }), 1);
  insertTemplate.run("Summer Sale", "Event", JSON.stringify(["https://picsum.photos/seed/sale/800/800"]), JSON.stringify({
    logo: { x: 400, y: 50, width: 120, height: 120 },
    text: { x: 400, y: 200, fontSize: 48, color: "#ff0000" }
  }), 1);

  // Seed more categories
  const categoriesToSeed = [
    { name: "Daily Post", label: "Daily Post", priority: 100 },
    { name: "Festival", label: "Festivals", priority: 90 },
    { name: "Business", label: "Business Ethics", priority: 80 },
    { name: "Hiring", label: "We're Hiring", priority: 70 },
    { name: "Birthday", label: "Birthdays", priority: 60 },
    { name: "Greetings", label: "Greetings", priority: 50 },
    { name: "Motivational", label: "Quotes", priority: 40 }
  ];

  const insertCat = db.prepare("INSERT OR IGNORE INTO categories (name, label, priority) VALUES (?, ?, ?)");
  for (const cat of categoriesToSeed) {
    insertCat.run(cat.name, cat.label, cat.priority);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3001;

  app.use(express.json());

  // General CORS support
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
  });

  // Storage for uploads
  const uploadDir = path.join(__dirname, "public/uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  app.use("/uploads", express.static(uploadDir, {
    setHeaders: (res) => {
      res.set("Access-Control-Allow-Origin", "*");
    }
  }));

  // Cloudinary Configuration
  if (process.env.CLOUDINARY_URL) {
    cloudinary.config({
      cloudinary_url: process.env.CLOUDINARY_URL
    });
  }

  const storage = process.env.CLOUDINARY_URL
    ? new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: "brandflow",
        allowed_formats: ["jpg", "png", "jpeg", "svg"],
      } as any,
    })
    : multer.diskStorage({
      destination: (req, file, cb) => cb(null, uploadDir),
      filename: (req, file, cb) => {
        const safe = (file.originalname || "image").replace(/[^a-zA-Z0-9.-]/g, "_");
        cb(null, Date.now() + "-" + safe);
      },
    });

  const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
  });

  // API Routes
  app.get("/api/templates", (req, res) => {
    const { category, search } = req.query;
    // Standard users only see published templates
    let rows = db.prepare("SELECT * FROM templates WHERE is_active = 1 AND status = 'published' ORDER BY created_at DESC").all() as any[];
    if (category && String(category).trim() !== "" && String(category) !== "All") {
      rows = rows.filter((r) => r.category === String(category));
    }
    if (search && String(search).trim() !== "") {
      const q = String(search).toLowerCase();
      rows = rows.filter(
        (r) =>
          (r.name && r.name.toLowerCase().includes(q)) ||
          (r.category && r.category.toLowerCase().includes(q)) ||
          (r.tags && String(r.tags).toLowerCase().includes(q))
      );
    }
    const templates = rows.map((r) => ({
      ...r,
      image_urls: typeof r.image_urls === "string" ? JSON.parse(r.image_urls || "[]") : r.image_urls,
      config: typeof r.config === "string" ? r.config : JSON.stringify(r.config || "{}"),
      tags: typeof r.tags === "string" ? (r.tags ? JSON.parse(r.tags || "[]") : []) : r.tags || [],
    }));
    res.json(templates);
  });

  app.post("/api/business-profile", upload.single("logo"), (req, res) => {
    const { userId, companyName, tagline, contactPhone, contactEmail, website, offerText, address, designation } = req.body;
    const logoUrl = req.file
      ? (req.file as any).secure_url || `/uploads/${(req.file as any).filename}`
      : null;

    const existing = db.prepare("SELECT id FROM business_profiles WHERE user_id = ?").get(userId);
    if (existing) {
      db.prepare(
        "UPDATE business_profiles SET company_name = ?, logo_url = COALESCE(?, logo_url), tagline = ?, contact_phone = ?, contact_email = ?, website = ?, offer_text = ?, address = ?, designation = ? WHERE user_id = ?"
      ).run(companyName ?? "", logoUrl, tagline ?? "", contactPhone ?? "", contactEmail ?? "", website ?? "", offerText ?? "", address ?? "", designation ?? "", userId);
    } else {
      db.prepare(
        "INSERT INTO business_profiles (user_id, company_name, logo_url, tagline, contact_phone, contact_email, website, offer_text, address, designation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(userId, companyName ?? "", logoUrl, tagline ?? "", contactPhone ?? "", contactEmail ?? "", website ?? "", offerText ?? "", address ?? "", designation ?? "");
    }
    res.json({ success: true, logoUrl });
  });

  app.post("/api/templates", (req, res) => {
    upload.array("images", 9)(req, res, (err: any) => {
      if (err) return res.status(500).json({ error: err.message });
      const { designerId, name, category, config, tags, status } = req.body;
      const files = req.files as Express.Multer.File[] | undefined;

      if (!files || files.length === 0) return res.status(400).json({ error: "At least one image is required" });

      const imageUrls = files.map((file: any) =>
        file.secure_url ? file.secure_url : `/uploads/${file.filename}`
      );
      const tagsJson = tags ? (typeof tags === "string" ? tags : JSON.stringify(Array.isArray(tags) ? tags : [])) : "[]";
      const finalStatus = status || 'pending';

      try {
        const result = db.prepare("INSERT INTO templates (designer_id, name, category, tags, image_urls, config, status) VALUES (?, ?, ?, ?, ?, ?, ?)")
          .run(designerId, name, category, tagsJson, JSON.stringify(imageUrls), config || "{}", finalStatus);
        res.json({ success: true, id: result.lastInsertRowid });
      } catch (e: any) {
        res.status(500).json({ error: e.message });
      }
    });
  });

  app.put("/api/templates/:id", (req, res) => {
    upload.array("images", 9)(req, res, (err: any) => {
      if (err) return res.status(500).json({ error: err.message });
      const { id } = req.params;
      const { name, category, config, tags, existingImages, status } = req.body;
      const files = req.files as Express.Multer.File[] | undefined;

      const newUrls = (files || []).map((file: any) =>
        file.secure_url ? file.secure_url : `/uploads/${file.filename}`
      );

      const keptUrls = JSON.parse(existingImages || "[]");
      const finalUrls = [...keptUrls, ...newUrls];

      if (finalUrls.length === 0) return res.status(400).json({ error: "At least one image is required" });

      const tagsJson = tags ? (typeof tags === "string" ? tags : JSON.stringify(Array.isArray(tags) ? tags : [])) : "[]";

      try {
        if (status) {
          db.prepare("UPDATE templates SET name = ?, category = ?, tags = ?, image_urls = ?, config = ?, status = ? WHERE id = ?")
            .run(name, category, tagsJson, JSON.stringify(finalUrls), config || "{}", status, id);
        } else {
          db.prepare("UPDATE templates SET name = ?, category = ?, tags = ?, image_urls = ?, config = ? WHERE id = ?")
            .run(name, category, tagsJson, JSON.stringify(finalUrls), config || "{}", id);
        }
        res.json({ success: true });
      } catch (e: any) {
        res.status(500).json({ error: e.message });
      }
    });
  });

  app.get("/api/user/:id", (req, res) => {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    const profile = db.prepare("SELECT * FROM business_profiles WHERE user_id = ?").get(req.params.id);
    res.json({ user, profile });
  });

  // Designer Dashboard API
  app.get("/api/designer/stats", (req, res) => {
    const { designerId } = req.query;
    const stats = db.prepare(`
      SELECT 
        COUNT(*) as totalTemplates,
        SUM(views) as totalViews,
        SUM(downloads) as totalDownloads,
        (SELECT name FROM templates WHERE designer_id = ? ORDER BY downloads DESC LIMIT 1) as mostUsedTemplate,
        (SELECT COUNT(*) FROM templates WHERE designer_id = ? AND status = 'pending') as pendingTemplates
      FROM templates 
      WHERE designer_id = ?
    `).get(designerId, designerId, designerId) as any;
    res.json(stats || { totalTemplates: 0, totalViews: 0, totalDownloads: 0, mostUsedTemplate: null, pendingTemplates: 0 });
  });

  app.get("/api/designer/templates", (req, res) => {
    const { designerId } = req.query;
    const templates = db.prepare("SELECT * FROM templates WHERE designer_id = ? ORDER BY created_at DESC").all(designerId);
    res.json(templates.map((t: any) => ({
      ...t,
      image_urls: JSON.parse(t.image_urls || "[]"),
      tags: JSON.parse(t.tags || "[]")
    })));
  });

  // Admin APIs
  app.get("/api/admin/designers", (req, res) => {
    // Return all users who are designers (standard or premium)
    const designers = db.prepare("SELECT id, name, email, role, status, is_active, last_active FROM users WHERE role IN ('designer', 'content_admin') ORDER BY created_at DESC").all();
    res.json(designers);
  });

  app.post("/api/admin/users/:id/role", (req, res) => {
    const { id } = req.params;
    const { role } = req.body; // designer, content_admin, etc.
    db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, id);
    res.json({ success: true });
  });

  app.post("/api/admin/designers/:id/approve", (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // approved or rejected
    db.prepare("UPDATE users SET status = ? WHERE id = ?").run(status, id);
    res.json({ success: true });
  });

  app.get("/api/admin/templates", (req, res) => {
    // Admin sees ALL templates, not just active/approved
    const rows = db.prepare("SELECT * FROM templates ORDER BY created_at DESC").all() as any[];
    const templates = rows.map((r) => ({
      ...r,
      image_urls: JSON.parse(r.image_urls || "[]"),
      config: typeof r.config === "string" ? r.config : JSON.stringify(r.config || "{}"),
      tags: JSON.parse(r.tags || "[]"),
    }));
    res.json(templates);
  });

  app.get("/api/admin/templates", (req, res) => {
    try {
      const rows = db.prepare("SELECT * FROM templates ORDER BY created_at DESC").all() as any[];
      const templates = rows.map((r) => ({
        ...r,
        image_urls: typeof r.image_urls === "string" ? JSON.parse(r.image_urls || "[]") : r.image_urls,
        config: typeof r.config === "string" ? r.config : JSON.stringify(r.config || "{}"),
        tags: typeof r.tags === "string" ? (r.tags ? JSON.parse(r.tags || "[]") : []) : r.tags || [],
      }));
      res.json(templates);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/admin/stats", (req, res) => {
    const totalUsers = (db.prepare("SELECT COUNT(*) as count FROM users").get() as any).count;
    const totalTemplates = (db.prepare("SELECT COUNT(*) as count FROM templates").get() as any).count;
    const totalDownloads = (db.prepare("SELECT SUM(downloads) as count FROM templates").get() as any).count || 0;
    const revenue = (db.prepare("SELECT SUM(balance) as count FROM users").get() as any).count || 0;
    const onlineDesigners = (db.prepare("SELECT COUNT(*) as count FROM users WHERE role IN ('designer', 'content_admin') AND last_active > datetime('now','-5 minutes')").get() as any).count;
    res.json({ totalUsers, totalTemplates, totalDownloads, revenue, onlineDesigners });
  });

  app.patch("/api/templates/:id", (req, res) => {
    const { id } = req.params;
    const { is_active, status } = req.body;
    if (is_active !== undefined) {
      db.prepare("UPDATE templates SET is_active = ? WHERE id = ?").run(is_active ? 1 : 0, id);
    }
    if (status !== undefined) {
      db.prepare("UPDATE templates SET status = ? WHERE id = ?").run(status, id);
    }
    res.json({ success: true });
  });

  app.delete("/api/templates/:id", (req, res) => {
    db.prepare("DELETE FROM templates WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/categories", (req, res) => {
    const categories = db.prepare("SELECT * FROM categories ORDER BY priority DESC, name ASC").all();
    res.json(categories);
  });

  app.post("/api/categories", (req, res) => {
    const { name, label, priority } = req.body;
    try {
      db.prepare("INSERT INTO categories (name, label, priority) VALUES (?, ?, ?)").run(name, label || name, priority || 0);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.delete("/api/categories/:id", (req, res) => {
    db.prepare("DELETE FROM categories WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/assets", (req, res) => {
    const { designerId } = req.query;
    const assets = db.prepare("SELECT * FROM assets WHERE designer_id = ?").all(designerId);
    res.json(assets);
  });

  app.post("/api/assets", upload.single("asset"), (req, res) => {
    const { designerId, name, type } = req.body;
    const url = req.file ? (req.file as any).secure_url || `/uploads/${(req.file as any).filename}` : null;
    if (!url) return res.status(400).json({ error: "File required" });

    db.prepare("INSERT INTO assets (designer_id, name, type, url) VALUES (?, ?, ?, ?)").run(designerId, name, type, url);
    res.json({ success: true, url });
  });

  // Mock Auth for demo
  app.post("/api/auth/login", (req, res) => {
    const { email, name, role } = req.body;
    let user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;

    if (!user) {
      const status = (role === 'designer' || role === 'content_admin') ? 'pending' : 'approved';
      const result = db.prepare("INSERT INTO users (email, name, role, status, last_active) VALUES (?, ?, ?, ?, datetime('now'))").run(
        email,
        name || email.split('@')[0],
        role || 'user',
        status
      );
      user = db.prepare("SELECT * FROM users WHERE id = ?").get(result.lastInsertRowid);
    } else {
      // Update last_active on every login
      db.prepare("UPDATE users SET last_active = datetime('now') WHERE id = ?").run(user.id);

      if (role && user.role !== role) {
        // Update role & status if explicitly requested (for demo purposes)
        const status = (role === 'designer' || role === 'content_admin') ? 'pending' : 'approved';
        db.prepare("UPDATE users SET role = ?, status = ?, last_active = datetime('now') WHERE id = ?").run(role, status, user.id);
        user.role = role;
        user.status = status;
      }
      user.last_active = new Date().toISOString();
    }
    res.json(user);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);

    // Serve index.html transformed by Vite
    app.get("*", async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(__dirname, "index.html"), "utf-8");
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist/index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
