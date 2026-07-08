// Command Center — "What should I focus on today?"
// A single prioritized action log that pulls live work from every queue (item
// approvals, pricing alerts, vendor reviews, buyer hand-offs, PIM data hygiene)
// and ranks each line by urgency × value: items waiting multiple days float up,
// as do large price increases and overdue SLAs. Each row is tagged to a work
// type with its own icon and deep-links into the tab that owns it.

// Each work type: label, icon, colored-box class (reusing .stat-icon colors).
const CC_CATS = {
  "new-vendor":     { label: "New vendor",     icon: I.Vendor,   color: "amber" },
  "item-review":    { label: "Item review",    icon: I.Items,    color: "green" },
  "pricing-review": { label: "Pricing review", icon: I.Tag,      color: "blue" },
  "buyer-followup": { label: "Buyer follow-up",icon: I.Buyers,   color: "teal" },
  "item-mgmt":      { label: "Item mgmt",      icon: I.Doc,      color: "violet" },
  "vendor-mgmt":    { label: "Vendor mgmt",    icon: I.Building,  color: "rose" },
};

function ccDays(v) {
  if (!v) return 0;
  const t = new Date(String(v).replace(" ", "T"));
  if (isNaN(t)) return 0;
  return Math.max(0, (Date.now() - t.getTime()) / 86400000);
}
function ccMoney(n) { return "$" + (Number(n) || 0).toFixed(2); }
function ccPrio(score) {
  if (score >= 80) return { label: "Critical", cls: "rose",  bar: "var(--rose-500)" };
  if (score >= 45) return { label: "High",     cls: "amber", bar: "var(--amber-600)" };
  if (score >= 25) return { label: "Medium",   cls: "blue",  bar: "var(--blue-500)" };
  return { label: "Low", cls: "gray", bar: "var(--border)" };
}
function ccValidate(p) {
  return (typeof validateVendorProduct === "function")
    ? validateVendorProduct(p)
    : { flags: [], score: 100, level: "green", reqTotal: 0, reqMissing: 0 };
}

// Build the ranked action list from every live + mock source.
function buildActions({ pending, active, portalPrices, emailPrices, vendors, handoffs, onNav, onOpenVendor }) {
  const out = [];

  // Item review — vendor items awaiting first-pass approval. Age dominates.
  pending.forEach(p => {
    const v = ccValidate(p);
    const age = ccDays(p.created_at);
    const score = age * 11 + v.flags.length * 7 + (Number(p.unit_cost) || 0) * 0.4 + 8;
    out.push({
      key: "item-" + p.id, cat: "item-review", score,
      title: p.description,
      sub: (p.vendor_name || "Vendor") + " · UPC " + p.upc,
      tags: [
        age >= 1 ? "Waiting " + Math.round(age) + "d" : "New today",
        v.flags.length ? v.flags.length + " validation flag" + (v.flags.length > 1 ? "s" : "") : "Clean · " + v.score + "%",
        ccMoney(p.unit_cost) + " cost",
      ],
      actionLabel: "Review", onClick: () => onNav("items"),
    });
  });

  // Pricing review — vendor-portal cost changes. Big increases float up.
  portalPrices.forEach(pc => {
    const inc = Number(pc.change_percent) || 0;
    const age = ccDays(pc.created_at);
    const score = Math.max(0, inc) * 6 + Math.abs(inc) + age * 4 + 12;
    out.push({
      key: "pcp-" + pc.id, cat: "pricing-review", score,
      title: (inc > 0 ? "Price increase" : "Price change") + " — " + pc.description,
      sub: (pc.vendor_name || "Vendor") + " · " + ccMoney(pc.current_cost) + " → " + ccMoney(pc.new_cost),
      tags: [(inc > 0 ? "+" : "") + inc + "%", pc.effective_date ? "Eff " + pc.effective_date : "No date", "Vendor portal"],
      actionLabel: "Review", onClick: () => onNav("pricing"),
    });
  });

  // Pricing review — cost changes captured from email. Needs-review is blocking.
  emailPrices.forEach(e => {
    const items = e.items || [];
    const valid = items.filter(it => Number(it.fromCost) > 0 && Number(it.toCost) > 0);
    const pctv = valid.length ? valid.reduce((s, it) => s + (it.toCost - it.fromCost) / it.fromCost, 0) / valid.length * 100 : null;
    const age = ccDays(e.received_at);
    const score = (pctv ? Math.max(0, pctv) * 6 : 0) + age * 4 + 12 + (e.needs_review ? 28 : 0) + (100 - (e.confidence || 100)) * 0.2;
    out.push({
      key: "pce-" + e.id, cat: "pricing-review", score,
      title: (e.needs_review ? "Clarify price change" : "Price change") + " — " + e.subject,
      sub: (e.from_name || e.vendor_name || "Vendor") + " · " + items.length + " SKU" + (items.length !== 1 ? "s" : "") + (e.from_email ? " · " + e.from_email : ""),
      tags: [
        pctv != null ? (pctv > 0 ? "+" : "") + pctv.toFixed(1) + "%" : "From email",
        e.needs_review ? "Clarification required" : (e.effective_date ? "Eff " + e.effective_date : "No date"),
        (e.confidence || 0) + "% confidence",
      ],
      actionLabel: e.needs_review ? "Clarify" : "Review", onClick: () => onNav("pricing"),
    });
  });

  // New vendor — warm invites in CM review. SLA drives urgency.
  vendors.filter(v => v.stage === "CM Review").forEach(v => {
    const lvl = (v.sla && v.sla.level) || "green";
    const score = (lvl === "rose" ? 66 : lvl === "amber" ? 40 : 20) + (Number(v.assumedItems) || 0) * 0.3;
    out.push({
      key: "nv-" + v.id, cat: "new-vendor", score,
      title: "New vendor setup — " + v.vendor,
      sub: v.category + " · " + v.hq + " · " + v.assumedItems + " assumed items",
      tags: [(v.sla && v.sla.label) || "Pending review", "Submitted " + (v.submitted || "").replace(/·.*$/, "").trim()],
      actionLabel: "Review", onClick: () => onOpenVendor(v.id),
    });
  });

  // Vendor mgmt — unsolicited cold submissions, rolled into one triage task.
  const cold = vendors.filter(v => v.stage === "Cold submission");
  if (cold.length) {
    out.push({
      key: "vm-cold", cat: "vendor-mgmt", score: 24 + Math.min(cold.length, 10) * 1.5,
      title: "Triage " + cold.length + " cold vendor submission" + (cold.length > 1 ? "s" : ""),
      sub: "Unsolicited vendors awaiting screening before onboarding",
      tags: ["Cold submissions", cold.length + " pending"],
      actionLabel: "Open", onClick: () => onNav("vendors"),
    });
  }

  // Buyer follow-up — approved items waiting for a buyer to slot them.
  handoffs.filter(h => h.status === "awaiting-slot").forEach(h => {
    const lvl = h.slaLevel || "green";
    const score = (lvl === "rose" ? 44 : lvl === "amber" ? 27 : 15);
    out.push({
      key: "bf-" + h.id, cat: "buyer-followup", score,
      title: "Buyer slotting — " + h.desc,
      sub: h.buyer + " · " + h.division + " · " + h.category,
      tags: [h.slaLabel || "Awaiting slot", "Assigned " + (h.approvedWhen || "").replace(/·.*$/, "").trim()],
      actionLabel: "Open", onClick: () => onNav("buyers"),
    });
  });

  // Item mgmt — active products still carrying data gaps (PIM hygiene).
  active.forEach(p => {
    const v = ccValidate(p);
    if (!v.flags.length) return;
    const score = 10 + v.flags.length * 5 + (100 - v.score) * 0.15;
    out.push({
      key: "im-" + p.id, cat: "item-mgmt", score,
      title: "Complete item data — " + p.description,
      sub: (p.vendor_name || "Vendor") + " · " + (v.reqTotal - v.reqMissing) + "/" + v.reqTotal + " required fields",
      tags: [v.flags.length + " gap" + (v.flags.length > 1 ? "s" : ""), "Score " + v.score + "%", "Active in PIM"],
      actionLabel: "Open", onClick: () => onNav("pim"),
    });
  });

  out.sort((a, b) => b.score - a.score);
  return out;
}

function ActionRow({ a }) {
  const cat = CC_CATS[a.cat];
  const prio = ccPrio(a.score);
  return (
    <div className="clickable" onClick={a.onClick}
      style={{ display: "flex", gap: 13, alignItems: "center", padding: "13px 16px", borderTop: "1px solid var(--border-soft)", borderLeft: "3px solid " + prio.bar }}>
      <div className={"stat-icon " + cat.color} style={{ width: 32, height: 32, flex: "none" }}><cat.icon size={16} /></div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span className={"pill " + prio.cls} style={{ fontSize: 10 }}><span className="dot" />{prio.label}</span>
          <span style={{ fontWeight: 600, fontSize: 13.5 }}>{a.title}</span>
          <span style={{ fontSize: 10.5, fontWeight: 600, color: "var(--text-3)", background: "var(--surface-2)", padding: "2px 7px", borderRadius: 6 }}>{cat.label}</span>
        </div>
        <div className="row-meta" style={{ marginTop: 3 }}>{a.sub}</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
          {a.tags.filter(Boolean).map((t, i) => (
            <span key={i} style={{ fontSize: 10.5, color: "var(--text-3)", background: "var(--surface-2)", padding: "2px 7px", borderRadius: 5 }}>{t}</span>
          ))}
        </div>
      </div>
      <button className="btn btn-sm btn-primary" style={{ flex: "none" }}>{a.actionLabel} <I.ChevronRight size={12} /></button>
    </div>
  );
}

function Dashboard({ onOpenVendor, onNav, vendors }) {
  const D = window.APP_DATA || {};
  const [pending, setPending] = React.useState([]);
  const [active, setActive] = React.useState([]);
  const [portalPrices, setPortalPrices] = React.useState([]);
  const [emailPrices, setEmailPrices] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const PAGE_SIZE = 8;

  const load = React.useCallback(() => {
    Promise.all([
      fetch("/api/products?status=pending").then(r => r.json()).catch(() => []),
      fetch("/api/products?status=active").then(r => r.json()).catch(() => []),
      fetch("/api/price-changes?status=pending").then(r => r.json()).catch(() => []),
      fetch("/api/email/pending").then(r => r.json()).catch(() => []),
    ]).then(([pe, ac, pp, ep]) => {
      setPending(Array.isArray(pe) ? pe : []);
      setActive(Array.isArray(ac) ? ac : []);
      setPortalPrices(Array.isArray(pp) ? pp : []);
      setEmailPrices(Array.isArray(ep) ? ep : []);
      setLoading(false);
    });
  }, []);
  React.useEffect(() => { load(); const id = setInterval(load, 5000); return () => clearInterval(id); }, [load]);

  const nav = onNav || (() => {});
  const actions = buildActions({
    pending, active, portalPrices, emailPrices,
    vendors: vendors || [], handoffs: D.buyerHandoffs || [],
    onNav: nav, onOpenVendor,
  });

  const catCounts = actions.reduce((m, a) => { m[a.cat] = (m[a.cat] || 0) + 1; return m; }, {});
  const critical = actions.filter(a => a.score >= 80).length;
  const high = actions.filter(a => a.score >= 45 && a.score < 80).length;
  const shown = filter === "all" ? actions
    : filter === "critical" ? actions.filter(a => a.score >= 80)
    : actions.filter(a => a.cat === filter);
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  // Tile metrics
  const oldestWait = pending.reduce((m, p) => Math.max(m, ccDays(p.created_at)), 0);
  const pricingCt = portalPrices.length + emailPrices.length;
  const needsReviewCt = emailPrices.filter(e => e.needs_review).length;
  const newVendorCt = (vendors || []).filter(v => v.stage === "CM Review").length;
  const coldCt = (vendors || []).filter(v => v.stage === "Cold submission").length;

  // Pagination — reset to page 1 whenever the filter changes, and clamp.
  React.useEffect(() => { setPage(1); }, [filter]);
  const totalPages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const curPage = Math.min(page, totalPages);
  const start = (curPage - 1) * PAGE_SIZE;
  const pageItems = shown.slice(start, start + PAGE_SIZE);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="page-title">Daily priorities</div>
          <div className="page-subtitle">
            {today} · {actions.length} open action{actions.length !== 1 ? "s" : ""} across your queues, ranked by urgency &amp; value
          </div>
        </div>
        <div className="page-header-spacer" />
        <div className="page-header-actions">
          <button className="btn" onClick={load}><I.Refresh size={13} /> Refresh</button>
        </div>
      </div>

      {/* Summary tiles — click to filter the log */}
      <div className="stats" style={{ marginBottom: 16 }}>
        <div className="stat clickable" onClick={() => setFilter("critical")} style={{ cursor: "pointer", outline: filter === "critical" ? "2px solid var(--rose-500)" : "none" }}>
          <div className="stat-head"><div className="stat-icon rose"><I.Warn size={16} /></div>Needs attention now</div>
          <div className="stat-value">{critical}</div>
          <div className="stat-delta">{high > 0 ? high + " high priority behind it" : "critical items to clear first"}</div>
        </div>
        <div className="stat clickable" onClick={() => setFilter("item-review")} style={{ cursor: "pointer", outline: filter === "item-review" ? "2px solid var(--green-500)" : "none" }}>
          <div className="stat-head"><div className="stat-icon green"><I.Items size={16} /></div>Items awaiting review</div>
          <div className="stat-value">{pending.length}</div>
          <div className="stat-delta">{oldestWait >= 1 ? "Oldest waiting " + Math.round(oldestWait) + "d" : "All submitted today"}</div>
        </div>
        <div className="stat clickable" onClick={() => setFilter("pricing-review")} style={{ cursor: "pointer", outline: filter === "pricing-review" ? "2px solid var(--blue-500)" : "none" }}>
          <div className="stat-head"><div className="stat-icon blue"><I.Tag size={16} /></div>Pricing reviews</div>
          <div className="stat-value">{pricingCt}</div>
          <div className="stat-delta">{needsReviewCt > 0 ? needsReviewCt + " need clarification" : "from email + vendor portal"}</div>
        </div>
        <div className="stat clickable" onClick={() => setFilter("new-vendor")} style={{ cursor: "pointer", outline: filter === "new-vendor" ? "2px solid var(--amber-600)" : "none" }}>
          <div className="stat-head"><div className="stat-icon amber"><I.Vendor size={16} /></div>Vendor reviews</div>
          <div className="stat-value">{newVendorCt}</div>
          <div className="stat-delta">{coldCt > 0 ? coldCt + " cold submissions to triage" : "warm invites awaiting review"}</div>
        </div>
      </div>

      {/* Filter chips — All + one per work type, with live counts */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <button onClick={() => setFilter("all")}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 8, border: "1px solid " + (filter === "all" ? "var(--green-500)" : "var(--border)"), background: filter === "all" ? "var(--green-50)" : "var(--surface)", color: filter === "all" ? "var(--green-700)" : "var(--text-2)", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>
          All <span style={{ color: "var(--text-4)" }}>{actions.length}</span>
        </button>
        {Object.entries(CC_CATS).map(([key, cat]) => {
          const n = catCounts[key] || 0;
          const on = filter === key;
          return (
            <button key={key} onClick={() => setFilter(on ? "all" : key)} disabled={n === 0}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 8, border: "1px solid " + (on ? "var(--green-500)" : "var(--border)"), background: on ? "var(--green-50)" : "var(--surface)", color: n === 0 ? "var(--text-4)" : on ? "var(--green-700)" : "var(--text-2)", fontWeight: 600, fontSize: 12.5, cursor: n === 0 ? "default" : "pointer", opacity: n === 0 ? 0.55 : 1 }}>
              <cat.icon size={13} /> {cat.label} <span style={{ color: "var(--text-4)" }}>{n}</span>
            </button>
          );
        })}
      </div>

      {/* Action log */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Action log</div>
            <div className="card-subtitle">
              Highest priority first{critical > 0 ? " · " + critical + " critical" : ""}{high > 0 ? " · " + high + " high" : ""}
            </div>
          </div>
          <div className="card-actions">
            {filter !== "all" && <button className="btn btn-sm" onClick={() => setFilter("all")}>Clear filter</button>}
          </div>
        </div>
        <div>
          {loading && actions.length === 0 && (
            <div style={{ padding: 40, textAlign: "center", color: "var(--text-3)" }}>Loading your queues…</div>
          )}
          {!loading && shown.length === 0 && (
            <div style={{ padding: 40, textAlign: "center", color: "var(--text-3)" }}>
              {actions.length === 0 ? "You're all caught up — nothing needs attention right now." : "Nothing in this category right now."}
            </div>
          )}
          {pageItems.map(a => <ActionRow key={a.key} a={a} />)}
        </div>

        {shown.length > PAGE_SIZE && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderTop: "1px solid var(--border-soft)" }}>
            <div style={{ fontSize: 12.5, color: "var(--text-3)", flex: 1 }}>
              Showing {start + 1}–{Math.min(start + PAGE_SIZE, shown.length)} of {shown.length}
            </div>
            <button className="btn btn-sm" disabled={curPage <= 1} onClick={() => setPage(curPage - 1)}>Prev</button>
            <div style={{ display: "flex", gap: 4 }}>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button key={n} onClick={() => setPage(n)}
                  className={"btn btn-sm" + (n === curPage ? " btn-primary" : "")}
                  style={{ minWidth: 30, padding: "0 8px" }}>{n}</button>
              ))}
            </div>
            <button className="btn btn-sm" disabled={curPage >= totalPages} onClick={() => setPage(curPage + 1)}>Next <I.ChevronRight size={12} /></button>
          </div>
        )}
      </div>
    </div>
  );
}

window.Dashboard = Dashboard;
