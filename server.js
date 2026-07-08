import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db, init } from "./db.js";
import { validateProduct, validateProductBatch, validatePriceChange, validatePriceChangeBatch, isConfigured } from "./validator.js";
import { extractPriceChange, syncEmails, reviewGaps, aiConfigured, imapConfigured, imapAccount } from "./emailSync.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

init();

const app = express();
app.use(express.json());

// Static frontend (everything imported from the design lives here).
// The shell page has a space in its filename, which Express handles fine.
app.use(express.static(path.join(__dirname, "public"), {
  index: "Distributor 1.html",
  extensions: ["html"]
}));

// API surface — minimal. Tables/endpoints get added here as we decide which
// pieces of the design need real persistence (vs. the in-browser mock data).
const api = express.Router();

api.get("/health", (_req, res) => {
  res.json({ ok: true, ts: new Date().toISOString() });
});

// Example: notes attached to vendors (one of the few things the design lets
// the user type into). Tiny end-to-end demo that the DB wiring works; remove
// or extend as the data model firms up.
api.get("/notes/:vendorId", (req, res) => {
  const rows = db.prepare("SELECT id, body, created_at FROM vendor_notes WHERE vendor_id = ? ORDER BY id DESC").all(req.params.vendorId);
  res.json(rows);
});

api.post("/notes/:vendorId", (req, res) => {
  const body = (req.body && req.body.body || "").toString().slice(0, 4000);
  if (!body.trim()) return res.status(400).json({ error: "body required" });
  const info = db.prepare("INSERT INTO vendor_notes (vendor_id, body) VALUES (?, ?)").run(req.params.vendorId, body);
  res.status(201).json({ id: info.lastInsertRowid, body, vendor_id: req.params.vendorId });
});

// --- Products ---
// Shared by the Vendor Partner portal (create/list/delete own items) and the
// distributor's Category Manager (review pending items, approve/reject).
function serializeProduct(row) {
  return { ...row, divisions: JSON.parse(row.divisions || "[]") };
}

api.get("/products", (req, res) => {
  const { status } = req.query;
  const rows = status
    ? db.prepare("SELECT * FROM products WHERE status = ? ORDER BY updated_at DESC, id DESC").all(status)
    : db.prepare("SELECT * FROM products ORDER BY updated_at DESC, id DESC").all();
  res.json(rows.map(serializeProduct));
});

api.post("/products", (req, res) => {
  const b = req.body || {};
  const upc = (b.upc || "").toString().trim();
  const description = (b.description || "").toString().trim();
  if (!description) return res.status(400).json({ error: "description required" });

  const info = db.prepare(`
    INSERT INTO products (upc, description, brand, category, pack, unit_cost, suggested_retail, status, divisions, notes, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', '[]', ?, datetime('now'))
  `).run(
    upc || ("00" + Date.now()).slice(-12),
    description,
    (b.brand || "").toString() || null,
    (b.category || "").toString() || null,
    (b.pack || "").toString() || null,
    Number(b.unitCost) || 0,
    Number(b.suggestedRetail) || 0,
    (b.notes || "").toString() || null
  );
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json(serializeProduct(row));
});

// Bulk create from a spreadsheet upload. Accepts { items: [...] }; each item
// with a non-empty description is inserted as pending. Returns created rows and
// a count of skipped (empty) rows.
api.post("/products/bulk", (req, res) => {
  const items = Array.isArray(req.body && req.body.items) ? req.body.items : [];
  if (!items.length) return res.status(400).json({ error: "no items" });

  const insert = db.prepare(`
    INSERT INTO products (upc, description, brand, category, pack, unit_cost, suggested_retail, status, divisions, notes, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', '[]', ?, datetime('now'))
  `);
  const created = [];
  let skipped = 0;

  db.exec("BEGIN");
  try {
    for (const b of items) {
      const description = (b.description || "").toString().trim();
      if (!description) { skipped++; continue; }
      const upc = (b.upc || "").toString().trim();
      const info = insert.run(
        upc || ("00" + Date.now() + created.length).slice(-12),
        description,
        (b.brand || "").toString() || null,
        (b.category || "").toString() || null,
        (b.pack || "").toString() || null,
        Number(b.unitCost) || 0,
        Number(b.suggestedRetail) || 0,
        (b.notes || "").toString() || null
      );
      created.push(serializeProduct(db.prepare("SELECT * FROM products WHERE id = ?").get(info.lastInsertRowid)));
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    return res.status(500).json({ error: "bulk_insert_failed", message: err.message });
  }
  res.status(201).json({ created, createdCount: created.length, skipped });
});

api.patch("/products/:id/status", (req, res) => {
  const { status, divisions } = req.body || {};
  const allowed = ["active", "pending", "inactive", "rejected", "changes_requested"];
  if (!allowed.includes(status)) return res.status(400).json({ error: "invalid status" });
  const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "not found" });
  // On approval, attach all divisions if none set yet.
  const divs = divisions ? JSON.stringify(divisions)
    : (status === "active" && existing.divisions === "[]"
        ? JSON.stringify(["Farmingdale","Chickopee","Rockville","Philadelphia"])
        : existing.divisions);
  db.prepare("UPDATE products SET status = ?, divisions = ?, updated_at = datetime('now') WHERE id = ?")
    .run(status, divs, req.params.id);
  res.json(serializeProduct(db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id)));
});

api.delete("/products/:id", (req, res) => {
  const info = db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: "not found" });
  res.json({ ok: true, id: Number(req.params.id) });
});

// --- Remediation: CM flags a vendor item's issues + drafts an email; the vendor
// is notified in-platform to fix & resubmit. ---
function serializeRemediation(row) { return { ...row, issues: JSON.parse(row.issues || "[]") }; }

api.post("/products/:id/remediate", (req, res) => {
  const p = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!p) return res.status(404).json({ error: "not found" });
  const b = req.body || {};
  const issues = Array.isArray(b.issues) ? b.issues : [];
  const info = db.prepare(`
    INSERT INTO remediations (product_id, upc, description, vendor_id, vendor_name, issues, subject, body, requested_by, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')
  `).run(p.id, p.upc, p.description, p.vendor_id, p.vendor_name, JSON.stringify(issues), (b.subject || "").toString(), (b.body || "").toString(), (b.requestedBy || "Category Manager").toString());
  // Move the item out of the approval queue and into "changes requested".
  db.prepare("UPDATE products SET status = 'changes_requested', updated_at = datetime('now') WHERE id = ?").run(p.id);
  res.status(201).json(serializeRemediation(db.prepare("SELECT * FROM remediations WHERE id = ?").get(info.lastInsertRowid)));
});

api.get("/remediations", (req, res) => {
  const { status, vendor_id } = req.query;
  let rows;
  if (status && vendor_id) rows = db.prepare("SELECT * FROM remediations WHERE status = ? AND vendor_id = ? ORDER BY id DESC").all(status, vendor_id);
  else if (status) rows = db.prepare("SELECT * FROM remediations WHERE status = ? ORDER BY id DESC").all(status);
  else rows = db.prepare("SELECT * FROM remediations ORDER BY id DESC").all();
  res.json(rows.map(serializeRemediation));
});

// Vendor resubmits a flagged item: back to pending, resolve its open remediations.
api.post("/products/:id/resubmit", (req, res) => {
  const p = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!p) return res.status(404).json({ error: "not found" });
  db.prepare("UPDATE products SET status = 'pending', updated_at = datetime('now') WHERE id = ?").run(p.id);
  db.prepare("UPDATE remediations SET status = 'resolved' WHERE product_id = ? AND status = 'open'").run(p.id);
  res.json(serializeProduct(db.prepare("SELECT * FROM products WHERE id = ?").get(p.id)));
});

// --- Price changes ---
api.get("/price-changes", (req, res) => {
  const { status } = req.query;
  const rows = status
    ? db.prepare("SELECT * FROM price_changes WHERE status = ? ORDER BY created_at DESC, id DESC").all(status)
    : db.prepare("SELECT * FROM price_changes ORDER BY created_at DESC, id DESC").all();
  res.json(rows);
});

api.post("/price-changes", (req, res) => {
  const b = req.body || {};
  const description = (b.description || "").toString().trim();
  if (!description) return res.status(400).json({ error: "description required" });
  const currentCost = Number(b.currentCost) || 0;
  const newCost = Number(b.newCost) || 0;
  const changePercent = currentCost > 0 ? Number((((newCost - currentCost) / currentCost) * 100).toFixed(1)) : 0;

  const info = db.prepare(`
    INSERT INTO price_changes (upc, description, current_cost, new_cost, change_percent, effective_date, reason, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
  `).run(
    (b.upc || "").toString(),
    description,
    currentCost,
    newCost,
    changePercent,
    (b.effectiveDate || "").toString() || null,
    (b.reason || "").toString() || null,
    (b.notes || "").toString() || null
  );
  res.status(201).json(db.prepare("SELECT * FROM price_changes WHERE id = ?").get(info.lastInsertRowid));
});

// Look up a product's current record by UPC (used to fill current cost on uploads).
function productByUpc(upc) {
  const clean = (upc || "").toString().replace(/[^0-9]/g, "");
  if (!clean) return null;
  return db.prepare("SELECT * FROM products WHERE REPLACE(REPLACE(upc,'-',''),' ','') = ? LIMIT 1").get(clean) || null;
}

// Bulk create price changes from a spreadsheet upload.
api.post("/price-changes/bulk", (req, res) => {
  const items = Array.isArray(req.body && req.body.items) ? req.body.items : [];
  if (!items.length) return res.status(400).json({ error: "no items" });

  const insert = db.prepare(`
    INSERT INTO price_changes (upc, description, current_cost, new_cost, change_percent, effective_date, reason, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
  `);
  const created = [];
  let skipped = 0;

  db.exec("BEGIN");
  try {
    for (const b of items) {
      const upc = (b.upc || "").toString().trim();
      const newCost = Number(b.newCost);
      if (!upc && !b.description) { skipped++; continue; }
      const match = productByUpc(upc);
      const description = (b.description || (match && match.description) || "").toString().trim() || "Unknown item";
      const currentCost = b.currentCost != null && b.currentCost !== "" ? Number(b.currentCost) : (match ? Number(match.unit_cost) : 0);
      const changePercent = currentCost > 0 && !isNaN(newCost) ? Number((((newCost - currentCost) / currentCost) * 100).toFixed(1)) : 0;
      const info = insert.run(
        upc, description, currentCost, isNaN(newCost) ? 0 : newCost, changePercent,
        (b.effectiveDate || "").toString() || null,
        (b.reason || "").toString() || null,
        (b.notes || "").toString() || null
      );
      created.push(db.prepare("SELECT * FROM price_changes WHERE id = ?").get(info.lastInsertRowid));
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    return res.status(500).json({ error: "bulk_insert_failed", message: err.message });
  }
  res.status(201).json({ created, createdCount: created.length, skipped });
});

api.patch("/price-changes/:id/status", (req, res) => {
  const { status, approvedBy } = req.body || {};
  const allowed = ["pending", "approved", "effective", "rejected"];
  if (!allowed.includes(status)) return res.status(400).json({ error: "invalid status" });
  const existing = db.prepare("SELECT * FROM price_changes WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "not found" });
  const approvedDate = (status === "approved" || status === "effective") ? new Date().toISOString().slice(0, 10) : existing.approved_date;
  db.prepare("UPDATE price_changes SET status = ?, approved_by = ?, approved_date = ? WHERE id = ?")
    .run(status, approvedBy || existing.approved_by || "Micah Stein", approvedDate, req.params.id);
  res.json(db.prepare("SELECT * FROM price_changes WHERE id = ?").get(req.params.id));
});

// --- AI upload validation ---
// Vendor uploads are screened by Claude for data errors / missing fields before
// they flow to the distributor. Reference items from the catalog give the model
// the distributor's conventions (UPC length, pack format, cost ranges).
function referenceForProduct(item) {
  // Prefer items from the same brand, then same category, as the convention set.
  const byBrand = item.brand
    ? db.prepare("SELECT upc, description, brand, category, pack, unit_cost, suggested_retail FROM products WHERE brand = ? LIMIT 8").all(item.brand)
    : [];
  if (byBrand.length >= 3) return byBrand;
  const byCat = item.category
    ? db.prepare("SELECT upc, description, brand, category, pack, unit_cost, suggested_retail FROM products WHERE category = ? LIMIT 8").all(item.category)
    : [];
  const seen = new Set(byBrand.map(r => r.upc));
  const merged = byBrand.concat(byCat.filter(r => !seen.has(r.upc)));
  if (merged.length >= 3) return merged.slice(0, 10);
  // Fall back to a general sample so there's always something to compare against.
  const sample = db.prepare("SELECT upc, description, brand, category, pack, unit_cost, suggested_retail FROM products LIMIT 10").all();
  const seen2 = new Set(merged.map(r => r.upc));
  return merged.concat(sample.filter(r => !seen2.has(r.upc))).slice(0, 10);
}

api.get("/validate/status", (_req, res) => {
  res.json({ configured: isConfigured() });
});

api.post("/validate/product", async (req, res) => {
  if (!isConfigured()) {
    return res.status(503).json({ error: "not_configured", message: "Set ANTHROPIC_API_KEY on the server to enable AI validation." });
  }
  const item = req.body || {};
  if (!item.description && !item.upc) {
    return res.status(400).json({ error: "empty item" });
  }
  try {
    const result = await validateProduct(item, referenceForProduct(item));
    res.json(result);
  } catch (err) {
    console.error("product validation failed:", err.message);
    res.status(502).json({ error: "validation_failed", message: err.message });
  }
});

api.post("/validate/products-batch", async (req, res) => {
  if (!isConfigured()) {
    return res.status(503).json({ error: "not_configured", message: "Set ANTHROPIC_API_KEY on the server to enable AI validation." });
  }
  const items = Array.isArray(req.body && req.body.items) ? req.body.items : [];
  if (!items.length) return res.status(400).json({ error: "no items" });
  // Cap the batch sent to the model so the prompt/response stay bounded.
  const MAX = 60;
  const toReview = items.slice(0, MAX);

  // Reference set: pull catalog items for every brand/category present in the batch.
  const brands = [...new Set(toReview.map(i => (i.brand || "").trim()).filter(Boolean))].slice(0, 6);
  const cats = [...new Set(toReview.map(i => (i.category || "").trim()).filter(Boolean))].slice(0, 6);
  const ref = new Map();
  const addRows = (rows) => rows.forEach(r => ref.set(r.upc + "|" + r.description, r));
  for (const b of brands) addRows(db.prepare("SELECT upc, description, brand, category, pack, unit_cost, suggested_retail FROM products WHERE brand = ? LIMIT 5").all(b));
  for (const c of cats) addRows(db.prepare("SELECT upc, description, brand, category, pack, unit_cost, suggested_retail FROM products WHERE category = ? LIMIT 5").all(c));
  if (ref.size < 5) addRows(db.prepare("SELECT upc, description, brand, category, pack, unit_cost, suggested_retail FROM products LIMIT 10").all());

  try {
    const result = await validateProductBatch(toReview, [...ref.values()].slice(0, 20));
    if (items.length > MAX) {
      result.summary = "Reviewed the first " + MAX + " of " + items.length + " rows. " + (result.summary || "");
    }
    result.reviewedCount = toReview.length;
    res.json(result);
  } catch (err) {
    console.error("batch validation failed:", err.message);
    res.status(502).json({ error: "validation_failed", message: err.message });
  }
});

api.post("/validate/price-changes-batch", async (req, res) => {
  if (!isConfigured()) {
    return res.status(503).json({ error: "not_configured", message: "Set ANTHROPIC_API_KEY on the server to enable AI validation." });
  }
  const items = Array.isArray(req.body && req.body.items) ? req.body.items : [];
  if (!items.length) return res.status(400).json({ error: "no items" });
  const MAX = 60;
  const toReview = items.slice(0, MAX).map(c => {
    // Attach the current catalog cost/retail so the model can judge plausibility.
    const match = productByUpc(c.upc);
    return {
      ...c,
      currentCost: c.currentCost != null && c.currentCost !== "" ? c.currentCost : (match ? match.unit_cost : null),
      suggestedRetail: match ? match.suggested_retail : null,
      knownItem: match ? match.description : null,
    };
  });
  const ref = toReview.filter(c => c.knownItem).slice(0, 20).map(c => ({ upc: c.upc, description: c.knownItem, current_cost: c.currentCost, suggested_retail: c.suggestedRetail }));
  try {
    const result = await validatePriceChangeBatch(toReview, ref);
    if (items.length > MAX) result.summary = "Reviewed the first " + MAX + " of " + items.length + " rows. " + (result.summary || "");
    result.reviewedCount = toReview.length;
    res.json(result);
  } catch (err) {
    console.error("price batch validation failed:", err.message);
    res.status(502).json({ error: "validation_failed", message: err.message });
  }
});

api.post("/validate/price-change", async (req, res) => {
  if (!isConfigured()) {
    return res.status(503).json({ error: "not_configured", message: "Set ANTHROPIC_API_KEY on the server to enable AI validation." });
  }
  const change = req.body || {};
  if (!change.upc && !change.description) {
    return res.status(400).json({ error: "empty change" });
  }
  const reference = db.prepare(
    "SELECT upc, description, brand, category, pack, unit_cost, suggested_retail FROM products WHERE upc = ? OR category = (SELECT category FROM products WHERE upc = ? LIMIT 1) LIMIT 8"
  ).all(change.upc || "", change.upc || "");
  try {
    const result = await validatePriceChange(change, reference);
    res.json(result);
  } catch (err) {
    console.error("price validation failed:", err.message);
    res.status(502).json({ error: "validation_failed", message: err.message });
  }
});

// --- Email sync: watched-domain price-change capture ---
function getEmailConfig() {
  const row = db.prepare("SELECT * FROM email_config WHERE id = 1").get();
  return {
    domains: JSON.parse(row.domains || "[]"),
    keywords: JSON.parse(row.keywords || "[]"),
    account: row.account || imapAccount(),
    lastSync: row.last_sync || null,
  };
}
function serializePending(row) {
  return { ...row, items: JSON.parse(row.items || "[]"), missing: JSON.parse(row.missing || "[]"), needs_review: !!row.needs_review };
}

api.get("/email/status", (_req, res) => {
  const cfg = getEmailConfig();
  res.json({
    aiConfigured: aiConfigured(),
    mailboxConnected: imapConfigured(),
    account: imapConfigured() ? imapAccount() : cfg.account,
    domains: cfg.domains,
    keywords: cfg.keywords,
    lastSync: cfg.lastSync,
    pending: db.prepare("SELECT COUNT(*) AS n FROM email_pending WHERE status = 'pending'").get().n,
  });
});

// Manage the watched sender domains + trigger keywords.
api.get("/email/config", (_req, res) => res.json(getEmailConfig()));
api.put("/email/config", (req, res) => {
  const b = req.body || {};
  const domains = Array.isArray(b.domains) ? b.domains.map(String) : undefined;
  const keywords = Array.isArray(b.keywords) ? b.keywords.map(String) : undefined;
  const cur = getEmailConfig();
  db.prepare("UPDATE email_config SET domains = ?, keywords = ? WHERE id = 1")
    .run(JSON.stringify(domains ?? cur.domains), JSON.stringify(keywords ?? cur.keywords));
  res.json(getEmailConfig());
});

// Extraction test — parse one email body without a live mailbox. Lets you prove
// the keyword→structured-price-change step works using just the AI key.
api.post("/email/parse", async (req, res) => {
  if (!aiConfigured()) return res.status(503).json({ error: "not_configured", message: "Set ANTHROPIC_API_KEY to enable extraction." });
  const b = req.body || {};
  if (!b.body && !b.subject) return res.status(400).json({ error: "email body required" });
  try {
    const ex = await extractPriceChange({ from: b.from || "", fromName: b.fromName || "", subject: b.subject || "", body: b.body || "" });
    const items = (ex.items || []).map((it) => ({ skuName: it.sku_name, upc: it.upc || "", fromCost: Number(it.from_cost) || 0, toCost: Number(it.to_cost) || 0 }));
    const missing = ex.is_price_change ? reviewGaps(items, ex) : [];
    res.json({ ...ex, needs_review: ex.is_price_change ? (missing.length > 0 || (ex.confidence || 0) < 70) : false, missing });
  } catch (err) {
    console.error("email parse failed:", err.message);
    res.status(502).json({ error: "parse_failed", message: err.message });
  }
});

// Live pull: connect to the mailbox, capture matching price changes, queue them.
api.post("/email/sync", async (req, res) => {
  if (!imapConfigured()) {
    return res.status(503).json({ error: "mailbox_not_connected", message: "Set IMAP_HOST, IMAP_USER and IMAP_PASSWORD (an app password) to connect a mailbox." });
  }
  if (!aiConfigured()) {
    return res.status(503).json({ error: "not_configured", message: "Set ANTHROPIC_API_KEY to enable extraction." });
  }
  const cfg = getEmailConfig();
  const sinceDays = Number(req.body && req.body.sinceDays) || 30;
  const knownIds = db.prepare("SELECT message_id FROM email_pending WHERE message_id IS NOT NULL").all().map((r) => r.message_id);
  try {
    const result = await syncEmails({ domains: cfg.domains, keywords: cfg.keywords, sinceDays, knownIds });
    const insert = db.prepare(`
      INSERT OR IGNORE INTO email_pending
        (message_id, vendor_domain, vendor_name, from_name, from_email, subject, received_at, snippet, effective_date, confidence, items, needs_review, missing)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    let inserted = 0, needsReview = 0;
    for (const c of result.captured) {
      const info = insert.run(c.message_id, c.vendor_domain, c.vendor_name, c.from_name, c.from_email, c.subject, c.received_at, c.snippet, c.effective_date, c.confidence, JSON.stringify(c.items), c.needs_review, JSON.stringify(c.missing || []));
      if (info.changes > 0) { inserted++; if (c.needs_review) needsReview++; }
    }
    db.prepare("UPDATE email_config SET last_sync = datetime('now'), account = ? WHERE id = 1").run(imapAccount());
    res.json({ scanned: result.scanned, matched: result.matched, captured: result.captured.length, inserted, needsReview });
  } catch (err) {
    console.error("email sync failed:", err.message);
    res.status(502).json({ error: "sync_failed", message: err.message });
  }
});

api.get("/email/pending", (req, res) => {
  const status = req.query.status || "pending";
  const rows = db.prepare("SELECT * FROM email_pending WHERE status = ? ORDER BY received_at DESC, id DESC").all(status);
  res.json(rows.map(serializePending));
});

api.patch("/email/pending/:id", (req, res) => {
  const b = req.body || {};
  const existing = db.prepare("SELECT * FROM email_pending WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "not found" });
  if (b.status && !["pending", "approved", "rejected"].includes(b.status)) return res.status(400).json({ error: "invalid status" });

  // Optional buyer edits (e.g. filling gaps on a "needs review" item).
  let items = JSON.parse(existing.items || "[]");
  let effective = existing.effective_date;
  let vendorName = existing.vendor_name;
  if (Array.isArray(b.items)) {
    items = b.items.map((it) => ({ skuName: String(it.skuName || ""), upc: String(it.upc || ""), fromCost: Number(it.fromCost) || 0, toCost: Number(it.toCost) || 0 }))
      .filter((it) => it.skuName || it.upc || it.toCost);
  }
  if (b.effective_date != null) effective = String(b.effective_date);
  if (b.vendor_name != null) vendorName = String(b.vendor_name);

  // Recompute the review gaps against the edited values.
  const missing = reviewGaps(items, { effective_date: effective, vendor_name: vendorName });
  const needsReview = missing.length > 0 ? 1 : 0;

  db.prepare("UPDATE email_pending SET items = ?, effective_date = ?, vendor_name = ?, needs_review = ?, missing = ?, status = ? WHERE id = ?")
    .run(JSON.stringify(items), effective, vendorName, needsReview, JSON.stringify(missing), b.status || existing.status, req.params.id);
  res.json(serializePending(db.prepare("SELECT * FROM email_pending WHERE id = ?").get(req.params.id)));
});

// --- Cust. Price Manager: pricing workflows / stages / rules ---
function serializeWorkflow(wf) {
  const stages = db.prepare("SELECT * FROM pricing_stages WHERE workflow_id = ? ORDER BY position, id").all(wf.id);
  return {
    ...wf,
    stages: stages.map(s => ({
      ...s,
      rules: db.prepare("SELECT * FROM pricing_rules WHERE stage_id = ? ORDER BY position, id").all(s.id),
    })),
  };
}
const wfById = (id) => db.prepare("SELECT * FROM pricing_workflows WHERE id = ?").get(id);

// Customers reused across the platform (distributor's divisions) with tiers,
// plus named retail accounts for account-level overrides. Tax table + tobacco
// sample items are seeded here since they don't exist in the products table.
const PRICING_CUSTOMERS = [
  { id: "polep", name: "Polep", tier: "A", type: "division", promo: true },
  { id: "hla", name: "HLA", tier: "B", type: "division", promo: true },
  { id: "century", name: "Century", tier: "B", type: "division", promo: false },
  { id: "colonial", name: "Colonial", tier: "C", type: "division", promo: true },
  { id: "allen", name: "Allen", tier: "C", type: "division", promo: false },
  { id: "walgreens-r4", name: "Walgreens — Region 4", tier: "A", type: "account", promo: false },
  { id: "7eleven-fg", name: "7-Eleven Franchise Group", tier: "B", type: "account", promo: true },
];
const PRICING_TAX_TABLE = { nicotine: 0.34, liquid: 0.55, cigarettes: 1.19 };
const PRICING_SAMPLE_ITEMS = {
  Tobacco: [
    { id: "tob-nic", name: "Nicotine Pouch 6ct", productType: "nicotine", poCost: 0.85 },
    { id: "tob-liq", name: "Vape Liquid 30ml", productType: "liquid", poCost: 1.51 },
    { id: "tob-cig", name: "Cigarette Pack 20s", productType: "cigarettes", poCost: 1.60 },
  ],
};

api.get("/pricing/context", (_req, res) => {
  const cats = db.prepare("SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND category <> '' ORDER BY category").all().map(r => r.category);
  const categories = [...new Set([...cats, "Tobacco"])];
  const prods = db.prepare("SELECT id, description, category, unit_cost FROM products ORDER BY category, description").all();
  const itemsByCategory = {};
  for (const c of categories) itemsByCategory[c] = [];
  for (const p of prods) {
    (itemsByCategory[p.category] = itemsByCategory[p.category] || []).push({ id: "p-" + p.id, name: p.description, productType: null, poCost: Number(p.unit_cost) || 0 });
  }
  for (const [cat, items] of Object.entries(PRICING_SAMPLE_ITEMS)) itemsByCategory[cat] = items;
  res.json({
    categories,
    customers: PRICING_CUSTOMERS,
    tiers: ["A", "B", "C"],
    productTypes: Object.keys(PRICING_TAX_TABLE),
    taxTable: PRICING_TAX_TABLE,
    itemsByCategory,
    stageTypes: [
      { type: "start", label: "Starting Cost" },
      { type: "markup", label: "Markup" },
      { type: "discount", label: "Discount" },
      { type: "tax", label: "Taxes" },
      { type: "override", label: "Override" },
      { type: "final", label: "Final Price" },
    ],
  });
});

api.get("/pricing/workflows", (_req, res) => {
  res.json(db.prepare("SELECT * FROM pricing_workflows ORDER BY id").all().map(serializeWorkflow));
});
api.get("/pricing/workflows/:id", (req, res) => {
  const wf = wfById(req.params.id);
  if (!wf) return res.status(404).json({ error: "not found" });
  res.json(serializeWorkflow(wf));
});
api.post("/pricing/workflows", (req, res) => {
  const b = req.body || {};
  // New workflows start empty — the user builds the waterfall from the palette.
  const wfId = db.prepare("INSERT INTO pricing_workflows (name, category, effective_start, effective_end, status) VALUES (?, ?, ?, ?, ?)")
    .run((b.name || "New Pricing Workflow").toString(), (b.category || "").toString(), b.effective_start || "2026-01-01", b.effective_end || "2026-12-31", b.status || "draft").lastInsertRowid;
  res.status(201).json(serializeWorkflow(wfById(wfId)));
});
api.put("/pricing/workflows/:id", (req, res) => {
  const wf = wfById(req.params.id);
  if (!wf) return res.status(404).json({ error: "not found" });
  const b = req.body || {};
  db.prepare("UPDATE pricing_workflows SET name = ?, category = ?, effective_start = ?, effective_end = ?, status = ?, updated_at = datetime('now') WHERE id = ?")
    .run(b.name ?? wf.name, b.category ?? wf.category, b.effective_start ?? wf.effective_start, b.effective_end ?? wf.effective_end, b.status ?? wf.status, wf.id);
  res.json(serializeWorkflow(wfById(wf.id)));
});
api.delete("/pricing/workflows/:id", (req, res) => {
  const stages = db.prepare("SELECT id FROM pricing_stages WHERE workflow_id = ?").all(req.params.id);
  const delRules = db.prepare("DELETE FROM pricing_rules WHERE stage_id = ?");
  for (const s of stages) delRules.run(s.id);
  db.prepare("DELETE FROM pricing_stages WHERE workflow_id = ?").run(req.params.id);
  db.prepare("DELETE FROM pricing_workflows WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// Stages
api.post("/pricing/workflows/:id/stages", (req, res) => {
  const wf = wfById(req.params.id);
  if (!wf) return res.status(404).json({ error: "not found" });
  const b = req.body || {};
  const pos = (db.prepare("SELECT MAX(position) AS m FROM pricing_stages WHERE workflow_id = ?").get(wf.id).m ?? -1) + 1;
  db.prepare("INSERT INTO pricing_stages (workflow_id, position, type, title, subtitle, source, tag, time_start, time_end) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(wf.id, b.position ?? pos, b.type || "markup", b.title || "New Stage", b.subtitle || null, b.source || null, b.tag || null, b.time_start || null, b.time_end || null);
  res.status(201).json(serializeWorkflow(wfById(wf.id)));
});
api.put("/pricing/stages/:id", (req, res) => {
  const s = db.prepare("SELECT * FROM pricing_stages WHERE id = ?").get(req.params.id);
  if (!s) return res.status(404).json({ error: "not found" });
  const b = req.body || {};
  db.prepare("UPDATE pricing_stages SET title = ?, subtitle = ?, source = ?, tag = ?, time_start = ?, time_end = ?, position = ? WHERE id = ?")
    .run(b.title ?? s.title, b.subtitle ?? s.subtitle, b.source ?? s.source, b.tag ?? s.tag, b.time_start ?? s.time_start, b.time_end ?? s.time_end, b.position ?? s.position, s.id);
  res.json(serializeWorkflow(wfById(s.workflow_id)));
});
api.delete("/pricing/stages/:id", (req, res) => {
  const s = db.prepare("SELECT * FROM pricing_stages WHERE id = ?").get(req.params.id);
  if (!s) return res.status(404).json({ error: "not found" });
  db.prepare("DELETE FROM pricing_rules WHERE stage_id = ?").run(s.id);
  db.prepare("DELETE FROM pricing_stages WHERE id = ?").run(s.id);
  res.json(serializeWorkflow(wfById(s.workflow_id)));
});
api.post("/pricing/stages/reorder", (req, res) => {
  const ids = (req.body && req.body.ids) || [];
  const upd = db.prepare("UPDATE pricing_stages SET position = ? WHERE id = ?");
  ids.forEach((id, i) => upd.run(i, id));
  const first = ids.length ? db.prepare("SELECT workflow_id FROM pricing_stages WHERE id = ?").get(ids[0]) : null;
  res.json(first ? serializeWorkflow(wfById(first.workflow_id)) : { ok: true });
});

// Rules
api.post("/pricing/stages/:id/rules", (req, res) => {
  const s = db.prepare("SELECT * FROM pricing_stages WHERE id = ?").get(req.params.id);
  if (!s) return res.status(404).json({ error: "not found" });
  const b = req.body || {};
  const pos = (db.prepare("SELECT MAX(position) AS m FROM pricing_rules WHERE stage_id = ?").get(s.id).m ?? -1) + 1;
  db.prepare("INSERT INTO pricing_rules (stage_id, position, scope_type, scope_value, op, value) VALUES (?, ?, ?, ?, ?, ?)")
    .run(s.id, pos, b.scope_type || "all", b.scope_value ?? null, b.op || "pct_add", Number(b.value) || 0);
  res.status(201).json(serializeWorkflow(wfById(s.workflow_id)));
});
api.put("/pricing/rules/:id", (req, res) => {
  const r = db.prepare("SELECT * FROM pricing_rules WHERE id = ?").get(req.params.id);
  if (!r) return res.status(404).json({ error: "not found" });
  const b = req.body || {};
  db.prepare("UPDATE pricing_rules SET scope_type = ?, scope_value = ?, op = ?, value = ? WHERE id = ?")
    .run(b.scope_type ?? r.scope_type, b.scope_value !== undefined ? b.scope_value : r.scope_value, b.op ?? r.op, b.value != null ? Number(b.value) : r.value, r.id);
  const s = db.prepare("SELECT workflow_id FROM pricing_stages WHERE id = ?").get(r.stage_id);
  res.json(serializeWorkflow(wfById(s.workflow_id)));
});
api.delete("/pricing/rules/:id", (req, res) => {
  const r = db.prepare("SELECT * FROM pricing_rules WHERE id = ?").get(req.params.id);
  if (!r) return res.status(404).json({ error: "not found" });
  const s = db.prepare("SELECT workflow_id FROM pricing_stages WHERE id = ?").get(r.stage_id);
  db.prepare("DELETE FROM pricing_rules WHERE id = ?").run(r.id);
  res.json(serializeWorkflow(wfById(s.workflow_id)));
});

app.use("/api", api);

app.listen(PORT, () => {
  console.log(`Splink Distributor → http://localhost:${PORT}`);
});
