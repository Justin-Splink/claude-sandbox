import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const db = new DatabaseSync(path.join(__dirname, "data.db"));
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

// Seed catalog — the Ferrero starting catalog. Loaded once into the products
// table so the vendor portal has real, persistent data to work against.
const SEED_PRODUCTS = [
  { upc: "009800120000", description: "Nutella Hazelnut Spread 13oz", brand: "Nutella", category: "Spreads", pack: "12/13oz", unit_cost: 4.28, suggested_retail: 5.99, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"] },
  { upc: "009800120001", description: "Nutella Hazelnut Spread 26.5oz", brand: "Nutella", category: "Spreads", pack: "6/26.5oz", unit_cost: 6.92, suggested_retail: 9.49, status: "active", divisions: ["Farmingdale","Chickopee","Philadelphia"] },
  { upc: "009800150000", description: "Ferrero Rocher 12ct Gift Box", brand: "Ferrero Rocher", category: "Confection", pack: "6/12ct", unit_cost: 8.14, suggested_retail: 11.99, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"] },
  { upc: "009800150001", description: "Ferrero Rocher 24ct Gift Box", brand: "Ferrero Rocher", category: "Confection", pack: "6/24ct", unit_cost: 14.88, suggested_retail: 21.99, status: "active", divisions: ["Farmingdale","Chickopee","Philadelphia"] },
  { upc: "009800180000", description: "Kinder Bueno 2pk Bar", brand: "Kinder", category: "Confection", pack: "20/2pk", unit_cost: 1.62, suggested_retail: 2.29, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"] },
  { upc: "009800180001", description: "Kinder Bueno Mini 5.7oz Bag", brand: "Kinder", category: "Confection", pack: "8/5.7oz", unit_cost: 3.44, suggested_retail: 4.99, status: "active", divisions: ["Farmingdale","Chickopee"] },
  { upc: "009800220000", description: "Tic Tac Fresh Mint 12ct Display", brand: "Tic Tac", category: "Mint", pack: "12/1oz", unit_cost: 1.18, suggested_retail: 1.69, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"] },
  { upc: "009800250000", description: "Keebler Club Crackers Original", brand: "Keebler", category: "Cookie/Cracker", pack: "12/13.7oz", unit_cost: 2.84, suggested_retail: 3.99, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"] },
  { upc: "009800250001", description: "Keebler Fudge Stripes 11.5oz", brand: "Keebler", category: "Cookie/Cracker", pack: "12/11.5oz", unit_cost: 2.68, suggested_retail: 3.79, status: "active", divisions: ["Farmingdale","Chickopee","Philadelphia"] },
  { upc: "009800300000", description: "Nutella & Go! 1.8oz", brand: "Nutella", category: "Snacks", pack: "12/1.8oz", unit_cost: 1.42, suggested_retail: 1.99, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"] },
  { upc: "009800310000", description: "Kinder Joy Egg Single", brand: "Kinder", category: "Confection", pack: "15/0.7oz", unit_cost: 2.08, suggested_retail: 2.99, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"] },
  { upc: "009800320000", description: "Ferrero Collection 12ct", brand: "Ferrero", category: "Confection", pack: "6/12ct", unit_cost: 9.42, suggested_retail: 13.99, status: "inactive", divisions: [] },
];

const SEED_PRICE_CHANGES = [
  { upc: "009800250000", description: "Keebler Club Crackers Original", current_cost: 2.84, new_cost: 2.72, change_percent: -4.2, effective_date: "2026-08-01", reason: "Promotional cost reduction", status: "approved", approved_by: "Micah Stein", approved_date: "2026-06-02", submitted_date: "2026-05-28" },
  { upc: "009800220000", description: "Tic Tac Fresh Mint 12ct Display", current_cost: 1.18, new_cost: 1.24, change_percent: 5.1, effective_date: "2026-08-01", reason: "Input cost increase", status: "approved", approved_by: "Micah Stein", approved_date: "2026-05-22", submitted_date: "2026-05-15" },
  { upc: "009800120001", description: "Nutella Hazelnut Spread 26.5oz", current_cost: 6.48, new_cost: 6.92, change_percent: 6.8, effective_date: "2026-07-20", reason: "Annual price adjustment", status: "effective", approved_by: "Micah Stein", approved_date: "2026-02-25", submitted_date: "2026-02-18" },
];

// Seed pricing workflows — the Confection + Tobacco waterfalls from the
// Cust. Price Manager methodology. A workflow is scoped to a product category
// and holds an ordered list of stages (step functions); each stage holds rules.
const SEED_WORKFLOWS = [
  {
    name: "Confection Pricing", category: "Confection",
    effective_start: "2026-01-01", effective_end: "2026-12-31", status: "active",
    stages: [
      { type: "start", title: "PO Cost", subtitle: "Landed cost from purchase order. Cost basis for the entire waterfall.", source: "PO Cost", rules: [] },
      { type: "markup", title: "Base Markup", subtitle: "Standard cost-plus markup by customer tier.", rules: [
        { scope_type: "tier", scope_value: "A", op: "pct_add", value: 18 },
        { scope_type: "tier", scope_value: "B", op: "pct_add", value: 22 },
        { scope_type: "tier", scope_value: "C", op: "pct_add", value: 28 },
      ] },
      { type: "discount", title: "May Promo", subtitle: "Promotional discount for the month of May 2026.", tag: "promo", time_start: "2026-05-01", time_end: "2026-05-31", rules: [
        { scope_type: "all", scope_value: null, op: "pct_sub", value: 5 },
      ] },
      { type: "override", title: "Account Overrides", subtitle: "Customer-specific final adjustments.", rules: [
        { scope_type: "account", scope_value: "Walgreens — Region 4", op: "set", value: 1.15 },
        { scope_type: "account", scope_value: "7-Eleven Franchise Group", op: "amt_add", value: 0.10 },
      ] },
      { type: "final", title: "Customer Price", subtitle: "Resolved price seen by the customer on quotes, orders, and invoices.", rules: [] },
    ],
  },
  {
    name: "Tobacco Pricing", category: "Tobacco",
    effective_start: "2026-01-01", effective_end: "2026-12-31", status: "active",
    stages: [
      { type: "start", title: "PO Cost", subtitle: "Landed cost from purchase order. Cost basis for the entire waterfall.", source: "PO Cost", rules: [] },
      { type: "markup", title: "Market Cost", subtitle: "Standard cost-plus markup by customer tier.", rules: [
        { scope_type: "tier", scope_value: "A", op: "pct_add", value: 18 },
        { scope_type: "tier", scope_value: "B", op: "pct_add", value: 22 },
        { scope_type: "tier", scope_value: "C", op: "pct_add", value: 28 },
      ] },
      { type: "tax", title: "Taxes", subtitle: "Excise tax pulled from the tax table at the product level.", source: "Tax table", rules: [
        { scope_type: "product_type", scope_value: "nicotine", op: "tax_ref", value: 0 },
        { scope_type: "product_type", scope_value: "liquid", op: "tax_ref", value: 0 },
        { scope_type: "product_type", scope_value: "cigarettes", op: "tax_ref", value: 0 },
      ] },
      { type: "override", title: "Account Overrides", subtitle: "Customer-specific final adjustments.", rules: [
        { scope_type: "account", scope_value: "7-Eleven Franchise Group", op: "amt_add", value: 0.10 },
      ] },
      { type: "final", title: "Customer Price", subtitle: "Resolved price seen by the customer on quotes, orders, and invoices.", rules: [] },
    ],
  },
];

export function init() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS vendor_notes (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      vendor_id   TEXT NOT NULL,
      body        TEXT NOT NULL,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_vendor_notes_vendor ON vendor_notes (vendor_id);

    CREATE TABLE IF NOT EXISTS products (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      upc              TEXT NOT NULL,
      description      TEXT NOT NULL,
      brand            TEXT,
      category         TEXT,
      pack             TEXT,
      unit_cost        REAL DEFAULT 0,
      suggested_retail REAL DEFAULT 0,
      status           TEXT NOT NULL DEFAULT 'pending',
      divisions        TEXT NOT NULL DEFAULT '[]',
      vendor_id        TEXT NOT NULL DEFAULT 'v-0167',
      vendor_name      TEXT NOT NULL DEFAULT 'Ferrero USA Inc',
      notes            TEXT,
      created_at       TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_products_status ON products (status);

    CREATE TABLE IF NOT EXISTS price_changes (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      upc            TEXT NOT NULL,
      description    TEXT NOT NULL,
      current_cost   REAL DEFAULT 0,
      new_cost       REAL DEFAULT 0,
      change_percent REAL DEFAULT 0,
      effective_date TEXT,
      reason         TEXT,
      status         TEXT NOT NULL DEFAULT 'pending',
      vendor_id      TEXT NOT NULL DEFAULT 'v-0167',
      vendor_name    TEXT NOT NULL DEFAULT 'Ferrero USA Inc',
      notes          TEXT,
      approved_by    TEXT,
      approved_date  TEXT,
      submitted_date TEXT NOT NULL DEFAULT (date('now')),
      created_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_price_changes_status ON price_changes (status);

    -- Email sync: a single-row config plus captured (parsed) price-change emails.
    CREATE TABLE IF NOT EXISTS email_config (
      id          INTEGER PRIMARY KEY CHECK (id = 1),
      domains     TEXT NOT NULL DEFAULT '[]',
      keywords    TEXT NOT NULL DEFAULT '[]',
      account     TEXT,
      last_sync   TEXT
    );

    CREATE TABLE IF NOT EXISTS email_pending (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id     TEXT UNIQUE,
      vendor_domain  TEXT,
      vendor_name    TEXT,
      from_name      TEXT,
      from_email     TEXT,
      subject        TEXT,
      received_at    TEXT,
      snippet        TEXT,
      effective_date TEXT,
      confidence     INTEGER DEFAULT 0,
      items          TEXT NOT NULL DEFAULT '[]',
      needs_review   INTEGER DEFAULT 0,
      missing        TEXT NOT NULL DEFAULT '[]',
      status         TEXT NOT NULL DEFAULT 'pending',
      created_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_email_pending_status ON email_pending (status);

    -- Remediation requests: Category Manager flags a vendor item's issues and
    -- drafts an email; the vendor gets an in-platform notice to fix & resubmit.
    CREATE TABLE IF NOT EXISTS remediations (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id   INTEGER,
      upc          TEXT,
      description  TEXT,
      vendor_id    TEXT,
      vendor_name  TEXT,
      issues       TEXT NOT NULL DEFAULT '[]',
      subject      TEXT,
      body         TEXT,
      requested_by TEXT,
      status       TEXT NOT NULL DEFAULT 'open',
      created_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_remediations_status ON remediations (status);

    -- Cust. Price Manager: category-scoped pricing workflows → ordered stages
    -- (step functions) → rules. Drives the drag-and-drop pricing builder.
    CREATE TABLE IF NOT EXISTS pricing_workflows (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      name            TEXT NOT NULL,
      category        TEXT,
      effective_start TEXT,
      effective_end   TEXT,
      status          TEXT NOT NULL DEFAULT 'active',
      created_at      TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS pricing_stages (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      workflow_id  INTEGER NOT NULL,
      position     INTEGER NOT NULL DEFAULT 0,
      type         TEXT NOT NULL,
      title        TEXT,
      subtitle     TEXT,
      source       TEXT,
      tag          TEXT,
      time_start   TEXT,
      time_end     TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_pricing_stages_wf ON pricing_stages (workflow_id);

    CREATE TABLE IF NOT EXISTS pricing_rules (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      stage_id    INTEGER NOT NULL,
      position    INTEGER NOT NULL DEFAULT 0,
      scope_type  TEXT NOT NULL DEFAULT 'all',
      scope_value TEXT,
      op          TEXT NOT NULL DEFAULT 'pct_add',
      value       REAL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_pricing_rules_stage ON pricing_rules (stage_id);
  `);

  // Lightweight migrations for DBs created before these columns existed.
  for (const [col, ddl] of [["needs_review", "INTEGER DEFAULT 0"], ["missing", "TEXT NOT NULL DEFAULT '[]'"]]) {
    try { db.exec(`ALTER TABLE email_pending ADD COLUMN ${col} ${ddl}`); } catch (_) { /* already exists */ }
  }

  seedIfEmpty();
}

function seedIfEmpty() {
  const productCount = db.prepare("SELECT COUNT(*) AS n FROM products").get().n;
  if (productCount === 0) {
    const insert = db.prepare(`
      INSERT INTO products (upc, description, brand, category, pack, unit_cost, suggested_retail, status, divisions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of SEED_PRODUCTS) {
      insert.run(p.upc, p.description, p.brand, p.category, p.pack, p.unit_cost, p.suggested_retail, p.status, JSON.stringify(p.divisions));
    }
  }

  const pcCount = db.prepare("SELECT COUNT(*) AS n FROM price_changes").get().n;
  if (pcCount === 0) {
    const insert = db.prepare(`
      INSERT INTO price_changes (upc, description, current_cost, new_cost, change_percent, effective_date, reason, status, approved_by, approved_date, submitted_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const pc of SEED_PRICE_CHANGES) {
      insert.run(pc.upc, pc.description, pc.current_cost, pc.new_cost, pc.change_percent, pc.effective_date, pc.reason, pc.status, pc.approved_by || null, pc.approved_date || null, pc.submitted_date);
    }
  }

  // Seed the email-sync config with sensible defaults (watched vendor domains
  // + price-change keywords the buyer described).
  const cfg = db.prepare("SELECT id FROM email_config WHERE id = 1").get();
  if (!cfg) {
    const domains = ["redbull.com", "fritolay.com", "hersheys.com", "monsterenergy.com", "altria.com", "conagra.com", "mars.com", "keurigdrpepper.com"];
    const keywords = ["price", "price increase", "price change", "list cost", "price update", "cost adjustment", "PFCC", "effective", "new cost"];
    db.prepare("INSERT INTO email_config (id, domains, keywords) VALUES (1, ?, ?)")
      .run(JSON.stringify(domains), JSON.stringify(keywords));
  }

  // Seed the pricing workflows (Confection + Tobacco) with their stages + rules.
  const wfCount = db.prepare("SELECT COUNT(*) AS n FROM pricing_workflows").get().n;
  if (wfCount === 0) {
    const insWf = db.prepare("INSERT INTO pricing_workflows (name, category, effective_start, effective_end, status) VALUES (?, ?, ?, ?, ?)");
    const insStage = db.prepare("INSERT INTO pricing_stages (workflow_id, position, type, title, subtitle, source, tag, time_start, time_end) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    const insRule = db.prepare("INSERT INTO pricing_rules (stage_id, position, scope_type, scope_value, op, value) VALUES (?, ?, ?, ?, ?, ?)");
    for (const wf of SEED_WORKFLOWS) {
      const wfId = insWf.run(wf.name, wf.category, wf.effective_start, wf.effective_end, wf.status).lastInsertRowid;
      wf.stages.forEach((s, si) => {
        const stageId = insStage.run(wfId, si, s.type, s.title, s.subtitle || null, s.source || null, s.tag || null, s.time_start || null, s.time_end || null).lastInsertRowid;
        (s.rules || []).forEach((r, ri) => insRule.run(stageId, ri, r.scope_type, r.scope_value ?? null, r.op, r.value ?? 0));
      });
    }
  }
}
