// Pricing alerts — distributor-side review of vendor cost changes, mirroring the
// buyer platform's pricing-alerts surface. Two live sources feed one review queue:
//   • Email  — vendor notices captured from the connected mailbox (Claude parses
//     the item code + new price; anything missing is flagged "needs review").
//   • Vendor portal — price changes submitted by vendor partners.
// Approving here flows the change into the active price-change list.

function paMoney(n) { return "$" + (Number(n) || 0).toFixed(2); }
function paPct(n) { const v = Number(n) || 0; return (v > 0 ? "+" : "") + v.toFixed(1) + "%"; }
function paDate(s) {
  if (!s) return "No date";
  const d = new Date(s + (String(s).length <= 10 ? "T00:00:00" : ""));
  if (isNaN(d)) return s;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function paRel(iso) {
  if (!iso) return "";
  const t = new Date(iso), now = new Date();
  const m = Math.round((now - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + "m ago";
  const h = Math.round(m / 60);
  if (h < 24) return h + "h ago";
  return Math.round(h / 24) + "d ago";
}
// Representative % move for an email with multiple SKUs.
function emailPct(items) {
  const valid = (items || []).filter(it => Number(it.fromCost) > 0 && Number(it.toCost) > 0);
  if (!valid.length) return null;
  const avg = valid.reduce((s, it) => s + (it.toCost - it.fromCost) / it.fromCost, 0) / valid.length;
  return avg * 100;
}

// Fill-the-gaps editor for a "needs review" email price change (mirrors the buyer
// Edit-details modal). Saving recomputes the review gaps on the server.
function PAEditModal({ p, onClose, onSaved }) {
  const [vendorName, setVendorName] = React.useState(p.vendor_name || "");
  const [effDate, setEffDate] = React.useState(p.effective_date || "");
  const [items, setItems] = React.useState((p.items || []).map(it => ({ skuName: it.skuName || "", upc: it.upc || "", fromCost: it.fromCost || 0, toCost: it.toCost || 0 })));
  const [saving, setSaving] = React.useState(false);
  const setItem = (i, k, v) => setItems(cur => cur.map((it, idx) => idx === i ? { ...it, [k]: v } : it));
  const addItem = () => setItems(cur => [...cur, { skuName: "", upc: "", fromCost: 0, toCost: 0 }]);
  const removeItem = (i) => setItems(cur => cur.filter((_, idx) => idx !== i));

  const clean = items.map(it => ({ skuName: String(it.skuName).trim(), upc: String(it.upc).trim(), fromCost: Number(it.fromCost) || 0, toCost: Number(it.toCost) || 0 }))
    .filter(it => it.skuName || it.upc || it.toCost);
  const missing = [];
  if (!clean.length) missing.push("Add at least one item (code + new price).");
  else clean.forEach((it, i) => {
    const label = it.skuName || ("item " + (i + 1));
    if (!it.upc) missing.push('Missing item code for "' + label + '".');
    if (!(it.toCost > 0)) missing.push('Missing new price for "' + label + '".');
  });
  if (!effDate) missing.push("Set an effective date.");
  if (!vendorName) missing.push("Set the vendor.");
  const complete = missing.length === 0;

  const submit = (approve) => {
    setSaving(true);
    fetch("/api/email/pending/" + p.id, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: clean, effective_date: effDate, vendor_name: vendorName, status: approve ? "approved" : "pending" }),
    }).then(r => r.json()).then(() => onSaved(approve)).catch(() => setSaving(false));
  };
  const inp = { border: "1px solid var(--border)", borderRadius: 7, padding: "7px 9px", fontSize: 12.5, fontFamily: "inherit", width: "100%", background: "var(--surface)" };

  return (
    <>
      <div className="drawer-scrim open" onClick={onClose} />
      <div className="modal-shell">
        <div className="modal-card" style={{ maxWidth: 720 }}>
          <div className="modal-header">
            <div>
              <div className="card-title" style={{ fontSize: 16 }}>Review price change</div>
              <div className="card-subtitle" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 560 }}>{p.subject}{p.from_email ? " · " + p.from_email : ""}</div>
            </div>
            <button className="icon-btn" onClick={onClose} style={{ marginLeft: "auto" }}><I.X size={16} /></button>
          </div>
          <div className="modal-body" style={{ padding: 16 }}>
            {p.needs_review && (
              <div style={{ marginBottom: 14, padding: 12, background: "var(--rose-50)", borderRadius: 9, fontSize: 12.5, display: "flex", gap: 10 }}>
                <I.Warn size={16} style={{ color: "var(--rose-600)", flex: "none", marginTop: 1 }} />
                <div>Clarification required — fill in the missing detail before approving. Flagged: {(p.missing || []).join(" ")}</div>
              </div>
            )}
            {p.snippet && (
              <div style={{ marginBottom: 14, padding: "10px 12px", background: "var(--surface-2)", borderRadius: 8, fontSize: 12.5, fontStyle: "italic", color: "var(--text-2)" }}>
                <I.Mail size={13} style={{ verticalAlign: -2, marginRight: 6 }} />“{p.snippet}”
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 220px", gap: 14, marginBottom: 16 }}>
              <div>
                <div className="eyebrow" style={{ marginBottom: 6 }}>Vendor</div>
                <input style={inp} value={vendorName} onChange={e => setVendorName(e.target.value)} placeholder="Vendor name" />
              </div>
              <div>
                <div className="eyebrow" style={{ marginBottom: 6 }}>Effective date</div>
                <input style={inp} type="date" value={effDate} onChange={e => setEffDate(e.target.value)} />
              </div>
            </div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Affected items</div>
            <div className="table-wrap" style={{ border: "1px solid var(--border)", borderRadius: 8 }}>
              <table className="tbl">
                <thead><tr><th>Product</th><th>Item code (UPC)</th><th className="num">Current</th><th className="num">New</th><th style={{ width: 34 }}></th></tr></thead>
                <tbody>
                  {items.map((it, i) => (
                    <tr key={i}>
                      <td><input style={inp} value={it.skuName} onChange={e => setItem(i, "skuName", e.target.value)} placeholder="Product name" /></td>
                      <td><input style={{ ...inp, fontFamily: "var(--mono, monospace)" }} value={it.upc} onChange={e => setItem(i, "upc", e.target.value.replace(/[^0-9]/g, ""))} placeholder="UPC" /></td>
                      <td className="num"><input style={{ ...inp, textAlign: "right" }} type="number" step="0.01" value={it.fromCost || ""} onChange={e => setItem(i, "fromCost", e.target.value)} placeholder="0.00" /></td>
                      <td className="num"><input style={{ ...inp, textAlign: "right" }} type="number" step="0.01" value={it.toCost || ""} onChange={e => setItem(i, "toCost", e.target.value)} placeholder="0.00" /></td>
                      <td><button className="btn btn-sm btn-danger" style={{ width: 26, height: 26, padding: 0 }} onClick={() => removeItem(i)}><I.X size={13} /></button></td>
                    </tr>
                  ))}
                  {items.length === 0 && <tr><td colSpan={5} style={{ textAlign: "center", padding: 18, color: "var(--text-3)" }}>No items — add the SKUs from the email.</td></tr>}
                </tbody>
              </table>
            </div>
            <button className="btn btn-sm" style={{ marginTop: 10 }} onClick={addItem}><I.Plus size={14} /> Add item</button>
            {!complete && <div style={{ marginTop: 12, fontSize: 12, color: "var(--text-3)" }}>Still needed before approval: {missing.join(" ")}</div>}
          </div>
          <div className="modal-footer">
            <div style={{ fontSize: 11.5, color: "var(--text-3)", flex: 1 }}>Approving applies these values to the active price-change list.</div>
            <button className="btn" onClick={onClose}>Cancel</button>
            <button className="btn" disabled={saving} onClick={() => submit(false)}>Save for later</button>
            <button className="btn btn-primary" disabled={saving || !complete} onClick={() => submit(true)} title={complete ? "Approve" : "Fill in the missing detail first"}><I.Check size={13} /> Approve</button>
          </div>
        </div>
      </div>
    </>
  );
}

// Vendor-posted price notices from partner portals (mirrors the buyer platform's
// "portal" source) — multi-SKU list-cost updates published to a distributor portal.
const CM_PORTAL_ALERTS = [
  { id: "pt-2207", source: "portal", vendor_name: "Altria", portalName: "Altria Trade Partner Portal", portalRef: "NPC-2026-Q3-0488",
    from_name: "Posted by Altria · Trade Operations", subject: "Marlboro list-price update — Q3 2026 schedule",
    received_at: "2026-05-30T07:02:00", confidence: 99, effective_date: "2026-08-05",
    snippet: "Per posted vendor notice. Federal excise unchanged. Full SKU schedule available for download via the partner portal.",
    items: [
      { skuName: "Marlboro Gold King Carton", upc: "028200005243", fromCost: 101.28, toCost: 104.16 },
      { skuName: "Marlboro Red King Carton", upc: "028200001146", fromCost: 101.28, toCost: 104.16 },
    ] },
  { id: "pt-2199", source: "portal", vendor_name: "Monster Beverage", portalName: "Monster Beverage Distributor Portal", portalRef: "MEC-PC-26071501",
    from_name: "Posted by Monster Beverage · Distributor Ops", subject: "MEC — 2026 mid-year list price update",
    received_at: "2026-05-28T11:05:00", confidence: 99, effective_date: "2026-07-15",
    snippet: "Posted to distributor portal. Energy 16oz portfolio impacted. Promotional pricing windows preserved through Labor Day.",
    items: [
      { skuName: "Monster Energy 16oz", upc: "070847811169", fromCost: 35.28, toCost: 36.34 },
      { skuName: "Monster Ultra Zero 16oz", upc: "070847021094", fromCost: 35.28, toCost: 36.34 },
    ] },
];

// Splink pricing-intelligence recommendations (mirrors the buyer platform's
// "recommendation" source) — proactive price moves with supporting signals.
const CM_REC_ALERTS = [
  { id: "rec-2401", source: "recommendation", vendor_name: "Altria", from_name: "Splink Pricing Intelligence",
    subject: "Customer price hasn't moved in 12 months — recommend +10%", received_at: "2026-05-30T07:30:00", confidence: 87, effective_date: "2026-08-01",
    snippet: "Customer sell price for these SKUs hasn't been updated in 12 months. Category sell pricing is up ~20% YoY. Raising 10% recaptures most of the margin gap while staying below the category band.",
    reasoning: [
      "12 months since last customer-price change",
      "Cigarette category sell prices up 20.4% YoY",
      "Vendor cost +5.7% over same period — margin compressed 4.2 pts",
      "Customer's current price sits in the bottom quartile of the category",
    ],
    items: [
      { skuName: "Marlboro Black Menthol King Carton", upc: "028200145017", fromCost: 114.00, toCost: 125.40 },
      { skuName: "Marlboro Smooth King Carton", upc: "028200145024", fromCost: 114.00, toCost: 125.40 },
    ] },
  { id: "rec-2402", source: "recommendation", vendor_name: "Frito-Lay", from_name: "Splink Pricing Intelligence",
    subject: "Recommend 4% decrease — higher margin than category, losing share", received_at: "2026-05-30T07:10:00", confidence: 82, effective_date: "2026-08-08",
    snippet: "Higher margin than other items in this category, but unit sales are declining. Likely losing to a lower-priced competitor in the same lane. A modest 4% reduction should re-stimulate velocity without eroding the margin envelope.",
    reasoning: [
      "Customer gross margin sits 38% — top quartile for the category",
      "Unit sales down 17% over the last 8 weeks (vs +3% category)",
      "Competitor SKU priced 6.4% lower at the rack",
      "Modeled lift at −4%: +21% unit velocity, +9% gross profit dollars",
    ],
    items: [
      { skuName: "Doritos Nacho Cheese 2.75oz", upc: "028400090728", fromCost: 62.40, toCost: 59.90 },
    ] },
  { id: "rec-2403", source: "recommendation", vendor_name: "Monster Beverage", from_name: "Splink Pricing Intelligence",
    subject: "Price elasticity notice — units down 12% since last increase", received_at: "2026-05-30T06:55:00", confidence: 89, effective_date: "2026-08-12",
    snippet: "You raised price on this SKU 60 days ago. Unit sales have dropped 12% since the change while the rest of the category is flat. Elasticity is sharper than modeled — recommend rolling back ~3.5% to restore velocity.",
    reasoning: [
      "Last customer-price change: 60 days ago (+5.8%)",
      "Units down 12% vs prior 8-week baseline (category flat)",
      "Implied elasticity −2.1× vs −0.9× model expectation",
      "Margin headroom: dropping 3.5% keeps GM above category average",
      "Modeled recovery: ~75% of lost units within 4 weeks",
    ],
    items: [
      { skuName: "Monster Energy 16oz", upc: "070847811169", fromCost: 37.32, toCost: 36.02 },
    ] },
];

// Manufacturer logo block (mirrors the buyer platform's VendorChip) — a brand-
// colored rounded square with the manufacturer's initials.
const MFR_BRAND = {
  altria: { short: "PM", color: "#003478" },
  "philip morris": { short: "PM", color: "#003478" },
  monster: { short: "MN", color: "#0F0F0F" },
  frito: { short: "FL", color: "#E32934" },
  hershey: { short: "HS", color: "#7B3F00" },
  ferrero: { short: "FR", color: "#8B3A2F" },
  nutella: { short: "FR", color: "#8B3A2F" },
  mars: { short: "MW", color: "#0000A0" },
  wrigley: { short: "MW", color: "#0000A0" },
  nestle: { short: "NE", color: "#63513D" },
  keurig: { short: "DP", color: "#9E1B32" },
  "dr pepper": { short: "DP", color: "#9E1B32" },
  "red bull": { short: "RB", color: "#0A2C6E" },
  redbull: { short: "RB", color: "#0A2C6E" },
  conagra: { short: "CG", color: "#C8102E" },
};
function mfrBrand(name) {
  const n = (name || "").toLowerCase();
  for (const k in MFR_BRAND) { if (n.includes(k)) return MFR_BRAND[k]; }
  const words = (name || "?").replace(/\b(inc|llc|co|company|companies|usa|corp|corporation|the|group)\b/gi, " ").trim().split(/\s+/).filter(Boolean);
  const short = (((words[0] || "?")[0] || "?") + (words[1] ? words[1][0] : ((words[0] || "")[1] || ""))).toUpperCase();
  const palette = ["#334155", "#3F5E8C", "#6B4E8C", "#2F6E5B", "#8C5A2F", "#7A2F3A", "#4B5563"];
  let h = 0; for (let i = 0; i < (name || "").length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return { short, color: palette[h % palette.length] };
}
function MfrChip({ name, size = 42 }) {
  const b = mfrBrand(name);
  return (
    <span title={name} style={{ width: size, height: size, borderRadius: 9, background: b.color, color: "#fff", display: "grid", placeItems: "center", fontWeight: 800, fontSize: Math.round(size * 0.3), letterSpacing: "-.02em", flex: "none" }}>{b.short}</span>
  );
}

// One card for any pending price change — email, vendor portal, or Splink rec.
function AlertCard({ p, expanded, onToggle, onApprove, onReject, onEdit }) {
  const source = p.source || "email";
  const isRec = source === "recommendation";
  const isPortal = source === "portal";
  const BoxIcon = isRec ? I.Bulb : isPortal ? I.Building : I.Mail;
  const pctv = emailPct(p.items);
  const sourceBadge = isRec
    ? <span className="pill green" style={{ fontSize: 10 }}><I.Bulb size={10} /> Splink recommendation</span>
    : isPortal
      ? <span className="pill green" style={{ fontSize: 10 }}><I.Building size={10} /> Vendor portal</span>
      : <span className="pill gray" style={{ fontSize: 10 }}><I.Mail size={10} /> Email</span>;
  return (
    <div className="card" style={{ overflow: "hidden", borderColor: isRec ? "#A6F4C5" : undefined, boxShadow: isRec ? "0 0 0 1px #A6F4C5" : undefined }}>
      <div className="clickable" style={{ padding: "14px 16px", display: "flex", alignItems: "flex-start", gap: 14 }} onClick={onToggle}>
        <MfrChip name={p.vendor_name} size={42} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {sourceBadge}
            {p.needs_review && <span className="pill rose" style={{ fontSize: 10 }}><I.Warn size={10} /> Needs review</span>}
            <span style={{ fontWeight: 600, fontSize: 14 }}>{p.subject}</span>
            {pctv != null && <span className={"pill " + (pctv > 0 ? (isRec ? "green" : "amber") : "green")} style={{ fontSize: 10 }}>{paPct(pctv)}</span>}
            <span className="pill gray" style={{ fontSize: 10 }}>{p.items.length} SKU{p.items.length !== 1 ? "s" : ""}</span>
            <span className="pill blue" style={{ fontSize: 10 }}>{p.effective_date ? "Eff. " + paDate(p.effective_date) : "No date"}</span>
          </div>
          <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 4, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span>{p.from_name || p.vendor_name}</span>
            {isPortal && p.portalRef ? <span className="row-id" style={{ fontSize: 11.5 }}>{p.portalRef}</span> : null}
            {!isPortal && !isRec && p.from_email ? <span className="row-id" style={{ fontSize: 11.5 }}>{p.from_email}</span> : null}
            <span>·</span><span>{paRel(p.received_at)}</span>
          </div>
        </div>
        <div style={{ textAlign: "center", flex: "none", padding: "0 6px" }}>
          <div className="eyebrow">Confidence</div>
          <div className="num" style={{ fontWeight: 700, marginTop: 4, color: p.confidence >= 90 ? "var(--green-600)" : p.confidence >= 80 ? "var(--text-2)" : "var(--amber-600, #d97706)" }}>{p.confidence}%</div>
        </div>
        <I.ChevronDown size={18} style={{ color: "var(--text-4)", flex: "none", marginTop: 6, transform: expanded ? "" : "rotate(-90deg)", transition: "transform .12s" }} />
      </div>

      {expanded && (
        <div style={{ borderTop: "1px solid var(--border-soft)" }}>
          {p.snippet && (
            <div style={{ padding: "12px 16px", background: isRec ? "var(--green-50)" : "var(--surface-2)", fontSize: 12.5, fontStyle: isRec ? "normal" : "italic", color: "var(--text-2)", borderBottom: "1px solid var(--border-soft)" }}>
              <BoxIcon size={13} style={{ verticalAlign: -2, marginRight: 6 }} />{isRec ? <b>Why we're recommending this: </b> : null}“{p.snippet}”
            </div>
          )}
          {isRec && Array.isArray(p.reasoning) && (
            <div style={{ padding: "12px 16px", background: "var(--surface-2)", borderBottom: "1px solid var(--border-soft)" }}>
              <div className="eyebrow" style={{ marginBottom: 8 }}>Signals</div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--text-2)", lineHeight: 1.7 }}>{p.reasoning.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          )}
          {isPortal && p.portalName && (
            <div style={{ padding: "10px 16px", background: "var(--surface-2)", fontSize: 12, color: "var(--text-3)", borderBottom: "1px solid var(--border-soft)" }}>
              <I.Building size={12} style={{ verticalAlign: -2, marginRight: 6 }} />{p.portalName} · ref <span className="row-id">{p.portalRef}</span>
            </div>
          )}
          {p.needs_review && Array.isArray(p.missing) && p.missing.length > 0 && (
            <div style={{ padding: "12px 16px", background: "var(--rose-50)", borderBottom: "1px solid var(--border-soft)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, fontWeight: 600, fontSize: 13, color: "var(--rose-600)" }}><I.Warn size={14} /> Email received — clarification required</div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--text-2)", lineHeight: 1.7 }}>{p.missing.map((m, i) => <li key={i}>{m}</li>)}</ul>
              <div style={{ marginTop: 8, fontSize: 12, color: "var(--text-3)" }}>Reply to the vendor for the missing detail, or click Edit details to complete it before approving.</div>
            </div>
          )}
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Affected SKU</th><th>UPC</th><th className="num">{isRec ? "Current price" : "Current"}</th><th className="num">{isRec ? "New price" : "New"}</th><th className="num">Δ</th><th className="num">%</th></tr></thead>
              <tbody>
                {p.items.map((it, i) => {
                  const d = (Number(it.toCost) || 0) - (Number(it.fromCost) || 0);
                  const pc = Number(it.fromCost) > 0 ? (d / it.fromCost) * 100 : 0;
                  return (
                    <tr key={i}>
                      <td><div className="row-name">{it.skuName || "—"}</div></td>
                      <td className="row-id">{it.upc || "—"}</td>
                      <td className="num">{paMoney(it.fromCost)}</td>
                      <td className="num" style={{ fontWeight: 600 }}>{paMoney(it.toCost)}</td>
                      <td className="num">{d >= 0 ? "+" : ""}{paMoney(d)}</td>
                      <td className="num" style={{ fontWeight: 600, color: pc > 0 ? "var(--rose-600)" : "var(--green-600)" }}>{paPct(pc)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ padding: "12px 16px", display: "flex", gap: 10, alignItems: "center", borderTop: "1px solid var(--border-soft)" }}>
            <span style={{ fontSize: 12, color: "var(--text-3)", flex: 1 }}>
              {isRec ? "Splink-generated recommendation · approve to apply to the active price-change list."
                : isPortal ? "Posted via vendor portal · approve to apply to the active price-change list."
                : "Parsed from email · approve to apply to the active price-change list."}
            </span>
            <button className="btn btn-sm btn-danger" onClick={onReject}><I.X size={13} /> {isRec ? "Dismiss" : "Reject"}</button>
            {!isRec && !isPortal && <button className="btn btn-sm" onClick={onEdit}>Edit details</button>}
            <button className="btn btn-sm btn-primary" onClick={onApprove}><I.Check size={13} /> {isRec ? "Apply" : "Approve"}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function paK(n) {
  n = Number(n) || 0;
  const a = Math.abs(n);
  if (a >= 1000) return "$" + (n / 1000).toFixed(a >= 100000 ? 0 : 1) + "K";
  return "$" + n.toFixed(0);
}
function paDaysUntil(s) {
  if (!s) return null;
  const d = new Date(String(s).replace(" ", "T"));
  if (isNaN(d)) return null;
  return Math.ceil((d.getTime() - Date.now()) / 86400000);
}

function KpiTile({ active, onClick, color, icon: Ico, label, val, sub }) {
  return (
    <div className={"stat" + (onClick ? " clickable" : "")} onClick={onClick}
      style={{ padding: "14px 16px", cursor: onClick ? "pointer" : "default", outline: active ? "2px solid var(--green-500)" : "none", outlineOffset: -1 }}>
      <div className="stat-head" style={{ fontSize: 12 }}><div className={"stat-icon " + color}><Ico size={14} /></div>{label}</div>
      <div className="stat-value" style={{ fontSize: 22 }}>{val}</div>
      <div className="stat-delta">{sub}</div>
    </div>
  );
}

function PricingAlerts({ onBack }) {
  const [emailPending, setEmailPending] = React.useState([]);
  const [vendorPrices, setVendorPrices] = React.useState([]);
  const [approvedPrices, setApprovedPrices] = React.useState([]);
  const [portalAlerts, setPortalAlerts] = React.useState(CM_PORTAL_ALERTS);
  const [recAlerts, setRecAlerts] = React.useState(CM_REC_ALERTS);
  const [status, setStatus] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [syncing, setSyncing] = React.useState(false);
  const [syncNote, setSyncNote] = React.useState("");
  const [tab, setTab] = React.useState("pending");
  const [expanded, setExpanded] = React.useState(null);
  const [editing, setEditing] = React.useState(null);
  const [toast, setToast] = React.useState("");
  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const load = React.useCallback(() => {
    Promise.all([
      fetch("/api/email/status").then(r => r.json()).catch(() => null),
      fetch("/api/email/pending").then(r => r.json()).catch(() => []),
      fetch("/api/price-changes?status=pending").then(r => r.json()).catch(() => []),
      fetch("/api/price-changes?status=approved").then(r => r.json()).catch(() => []),
    ]).then(([st, ep, vp, ap]) => {
      if (st) setStatus(st);
      setEmailPending(Array.isArray(ep) ? ep : []);
      setVendorPrices(Array.isArray(vp) ? vp : []);
      setApprovedPrices(Array.isArray(ap) ? ap : []);
      setLoading(false);
    });
  }, []);
  React.useEffect(() => { load(); const id = setInterval(load, 5000); return () => clearInterval(id); }, [load]);

  const doSync = () => {
    setSyncing(true); setSyncNote("");
    fetch("/api/email/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sinceDays: 30 }) })
      .then(r => r.json()).then(res => {
        setSyncing(false);
        if (res.error) { setSyncNote(res.message || "Sync unavailable"); return; }
        setSyncNote("Scanned " + res.scanned + " · " + res.inserted + " new" + (res.needsReview ? " · " + res.needsReview + " need review" : ""));
        load();
      }).catch(() => { setSyncing(false); setSyncNote("Sync failed"); });
  };

  // Live vendor-portal submissions (from the Vendor Partner portal) rendered as
  // cards alongside the mock portal notices + Splink recs + email captures.
  const livePortal = vendorPrices.map(pc => ({
    id: "vp-" + pc.id, _live: true, _liveId: pc.id, source: "portal",
    vendor_name: pc.vendor_name, from_name: "Submitted via Vendor Partner portal",
    portalName: "Splink Vendor Partner portal", portalRef: "PC-" + pc.id,
    subject: (Number(pc.change_percent) > 0 ? "Price increase" : "Price change") + " — " + pc.description,
    received_at: pc.created_at, confidence: 100, effective_date: pc.effective_date,
    snippet: pc.reason || "", items: [{ skuName: pc.description, upc: pc.upc, fromCost: Number(pc.current_cost), toCost: Number(pc.new_cost) }],
  }));

  const pending = [
    ...emailPending.map(e => ({ ...e, source: "email" })),
    ...portalAlerts,
    ...livePortal,
    ...recAlerts,
  ].sort((a, b) => new Date(b.received_at || 0) - new Date(a.received_at || 0));

  const pendingForTab = tab === "recommended" ? pending.filter(p => p.source === "recommendation") : pending;

  // --- approve / reject routing by source ---
  const removeMock = (p) => {
    if (String(p.id).startsWith("rec-")) setRecAlerts(cur => cur.filter(x => x.id !== p.id));
    else setPortalAlerts(cur => cur.filter(x => x.id !== p.id));
  };
  const approve = (p) => {
    if (p._live) fetch("/api/price-changes/" + p._liveId + "/status", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "approved", approvedBy: "Ryan Hughes" }) }).then(() => { flash("Approved — applied to price-change list"); load(); });
    else if (p.source === "email") { if (p.needs_review) { setEditing(p); return; } fetch("/api/email/pending/" + p.id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "approved" }) }).then(() => { flash("Approved price change from email"); load(); }); }
    else { removeMock(p); flash(p.source === "recommendation" ? "Recommendation applied to price-change list" : "Approved — applied to price-change list"); }
  };
  const reject = (p) => {
    if (p._live) fetch("/api/price-changes/" + p._liveId + "/status", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "rejected" }) }).then(() => { flash("Rejected price change"); load(); });
    else if (p.source === "email") fetch("/api/email/pending/" + p.id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "rejected" }) }).then(() => { flash("Rejected email price change"); load(); });
    else { removeMock(p); flash(p.source === "recommendation" ? "Recommendation dismissed" : "Rejected price change"); }
  };

  // --- tile metrics (mirrors the buyer pricing page) ---
  const pendingSkuCount = pending.reduce((a, p) => a + (p.items ? p.items.length : 0), 0);
  const recommendedCount = pending.filter(p => p.source === "recommendation").length;
  const withEff = pending.map(p => ({ p, du: paDaysUntil(p.effective_date) })).filter(x => x.du != null).sort((a, b) => a.du - b.du);
  const nextEff = withEff[0];
  const ANNUAL = 2080; // ~40 cases/wk × 52, demo run-rate
  let exposure = 0;
  pending.filter(p => p.source !== "recommendation").forEach(p => (p.items || []).forEach(it => { const d = (Number(it.toCost) || 0) - (Number(it.fromCost) || 0); if (d > 0) exposure += d * ANNUAL; }));
  const savings = exposure * 6 / 52; // 6 weeks of increase locked by buying ahead

  const connected = status && status.mailboxConnected;

  return (
    <div className="page">
      <div className="crumbs">
        <a onClick={onBack}>Command Center</a>
        <span className="sep">/</span>
        <span className="current">Pricing alerts</span>
      </div>

      <div className="page-header">
        <div>
          <div className="page-title">Pricing alerts</div>
          <div className="page-subtitle">
            Vendor cost changes from email sync, vendor portals, and Splink recommendations. Claude parses each notice into item codes and new prices — approve to apply to the active price-change list.
          </div>
        </div>
        <div className="page-header-spacer" />
        <div className="page-header-actions">
          <button className="btn" onClick={load}><I.Refresh size={13} /> Refresh</button>
          <button className="btn btn-primary" onClick={doSync} disabled={syncing}><I.Mail size={13} /> {syncing ? "Syncing…" : "Sync inbox"}</button>
        </div>
      </div>

      {/* Email connection status */}
      <div className="card" style={{ marginBottom: 16, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, flex: "none", background: connected ? "var(--green-50)" : "var(--surface-2)", color: connected ? "var(--green-600)" : "var(--text-3)", display: "grid", placeItems: "center" }}><I.Mail size={17} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 13.5, display: "flex", alignItems: "center", gap: 8 }}>
            {connected ? <><span className="pill green" style={{ fontSize: 10 }}><span className="dot" /> Connected</span> {status.account}</> : <><span className="pill gray" style={{ fontSize: 10 }}>Not connected</span> Email sync inactive</>}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 3 }}>
            {status && status.domains ? "Watching " + status.domains.length + " vendor domain" + (status.domains.length !== 1 ? "s" : "") + " for keywords: " + (status.keywords || []).slice(0, 4).join(", ") : "Configure IMAP to capture price notices from vendor emails."}
            {status && status.lastSync ? " · last sync " + paRel(status.lastSync) : ""}
          </div>
        </div>
        {syncNote && <span style={{ fontSize: 12, color: "var(--text-3)" }}>{syncNote}</span>}
        <button className="btn btn-sm" onClick={doSync} disabled={syncing}><I.Refresh size={13} /> {syncing ? "Syncing…" : "Re-sync"}</button>
      </div>

      {/* KPI tiles — first three act as tabs (mirrors the buyer pricing page) */}
      <div className="stats" style={{ gridTemplateColumns: "repeat(5, 1fr)", marginBottom: 16 }}>
        <KpiTile active={tab === "pending"} onClick={() => setTab("pending")} color="blue" icon={I.Tag}
          label="Pending price changes" val={pending.length} sub={pendingSkuCount + " SKUs · email + portal"} />
        <KpiTile active={tab === "recommended"} onClick={() => setTab("recommended")} color="green" icon={I.Bulb}
          label="Recommended changes" val={recommendedCount} sub={recommendedCount > 0 ? "Splink price suggestions" : "None right now"} />
        <KpiTile active={tab === "active"} onClick={() => setTab("active")} color="amber" icon={I.Clock}
          label="Next effective" val={nextEff ? nextEff.du + "d" : "—"} sub={nextEff ? paDate(nextEff.p.effective_date) + " · " + (nextEff.p.vendor_name || "") : "none scheduled"} />
        <KpiTile color="green" icon={I.Reports}
          label="Annual cost exposure" val={paK(exposure)} sub="at current run-rate" />
        <KpiTile color="green" icon={I.CheckCircle}
          label="Forward-buy savings" val={paK(savings)} sub="buying 6 wks ahead" />
      </div>

      {/* Tab content */}
      {(tab === "pending" || tab === "recommended") ? (
        <>
          {loading && pending.length === 0 ? (
            <div className="card" style={{ padding: 24, textAlign: "center", color: "var(--text-3)" }}>Loading…</div>
          ) : pendingForTab.length === 0 ? (
            <div className="card" style={{ padding: 24, textAlign: "center", color: "var(--text-3)" }}>
              {tab === "recommended" ? "No pricing recommendations right now — your prices are tracking the category." : "Inbox is clear — no new price changes from vendors right now."}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {pendingForTab.map(p => (
                <AlertCard key={p.id} p={p}
                  expanded={expanded === p.id}
                  onToggle={() => setExpanded(expanded === p.id ? null : p.id)}
                  onApprove={() => approve(p)}
                  onReject={() => reject(p)}
                  onEdit={() => setEditing(p)}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="subhead" style={{ marginBottom: 10, padding: 0, border: "none", display: "flex", alignItems: "center", gap: 9 }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>Upcoming price changes</span>
            {approvedPrices.length > 0 && <span className="pill green" style={{ fontSize: 10 }}><span className="dot" /> {approvedPrices.length} active</span>}
            <span style={{ flex: 1 }} />
            <span style={{ fontSize: 12, color: "var(--text-3)" }}>Approved vendor cost changes · ordered by effective date.</span>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table className="tbl">
                <thead>
                  <tr><th>Item</th><th>UPC</th><th className="num">Current</th><th className="num">New</th><th className="num">Change</th><th>Effective</th><th>Vendor</th><th>Approved by</th></tr>
                </thead>
                <tbody>
                  {loading && approvedPrices.length === 0 && <tr><td colSpan={8} style={{ textAlign: "center", padding: 30, color: "var(--text-3)" }}>Loading…</td></tr>}
                  {!loading && approvedPrices.length === 0 && <tr><td colSpan={8} style={{ textAlign: "center", padding: 30, color: "var(--text-3)" }}>No approved price changes yet — approve pending items to schedule them here.</td></tr>}
                  {approvedPrices.slice().sort((a, b) => String(a.effective_date).localeCompare(String(b.effective_date))).map(pc => (
                    <tr key={pc.id}>
                      <td><div className="row-name">{pc.description}</div></td>
                      <td className="row-id">{pc.upc}</td>
                      <td className="num">{paMoney(pc.current_cost)}</td>
                      <td className="num" style={{ fontWeight: 600 }}>{paMoney(pc.new_cost)}</td>
                      <td className="num" style={{ color: pc.change_percent > 0 ? "var(--rose-600)" : "var(--green-600)" }}>{pc.change_percent > 0 ? "+" : ""}{pc.change_percent}%</td>
                      <td>{pc.effective_date}</td>
                      <td style={{ fontSize: 12 }}>{pc.vendor_name}</td>
                      <td style={{ fontSize: 12 }}>{pc.approved_by || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {editing && (
        <PAEditModal p={editing} onClose={() => setEditing(null)} onSaved={(approved) => { setEditing(null); flash(approved ? "Approved price change from email" : "Saved for later"); load(); }} />
      )}

      {toast && (<div className="toast show"><span className="dot" /><span>{toast}</span></div>)}
    </div>
  );
}

window.PricingAlerts = PricingAlerts;
