// Item approvals — distributor-side review of items & price changes submitted
// from the Vendor Partner portal. Live API/DB data, with the Item-Queue
// workflows: validation scoring, clickable detail, and assign-to-buyer/warehouse.
// Only PENDING items appear here; approving + assigning flips them to active,
// where they surface in PIM.

// A full item spec (same field groups as the Item-Queue detail drawer), built
// from the live product plus item-master defaults. A GAPS table deliberately
// blanks fields on a few items so their validation score isn't 100%.
const SPEC_GAPS = {
  "009800320000": ["GTIN-14", "Front Image", "Back Image", "Nutrition Panel"], // Ferrero Collection — no case UPC, no imagery
  "009800180001": ["Net Weight", "Gross Weight", "Length", "Width", "Height", "Cube (cu ft)"], // Kinder Bueno Mini — no dimensions
  "009800220000": ["Nutrition Panel", "Allergens"], // Tic Tac — missing nutrition + allergen data
  "009800250001": ["Cube (cu ft)", "Net Case Cost"], // Keebler Fudge Stripes — missing cube + net cost
};
function specIsEmpty(v) { return !v || v === "—" || String(v).trim() === ""; }
function allergensFor(p) {
  const b = (p.brand || "").toLowerCase();
  if (b.includes("tic tac")) return "None declared";
  if (b.includes("keebler")) return "Wheat, Soy, Milk";
  return "Milk, Soy, Tree Nuts (Hazelnut)";
}
function money(n) { return "$" + (Number(n) || 0).toFixed(2); }
function buildSpec(p) {
  const upc = String(p.upc || "");
  const gtin = upc.length === 12 ? "00" + upc : upc;
  const cost = Number(p.unit_cost) || 0;
  const groups = [
    { group: "Identity", fields: [
      { k: "Vendor SKU", v: "FRR-" + String(p.id).padStart(4, "0"), req: true },
      { k: "Manufacturer #", v: "FE-" + upc.slice(-4) },
      { k: "GTIN-14", v: gtin, req: true },
      { k: "UPC-A", v: upc, req: true },
      { k: "Brand", v: p.brand || "", req: true },
      { k: "Sub-Brand", v: "—" },
      { k: "Description (POS)", v: (p.description || "").toUpperCase(), req: true },
      { k: "Long Description", v: p.description || "" },
      { k: "Country of Origin", v: "Italy", req: true },
      { k: "Kosher / Halal", v: "Kosher (OU)" },
    ] },
    { group: "Pack & Dimensions", fields: [
      { k: "Pack", v: p.pack || "", req: true },
      { k: "Inner Pack", v: "—" },
      { k: "Net Weight", v: "12.40 lb", req: true },
      { k: "Gross Weight", v: "13.10 lb", req: true },
      { k: "Length", v: "15.00 in", req: true },
      { k: "Width", v: "11.00 in", req: true },
      { k: "Height", v: "9.50 in", req: true },
      { k: "Cube (cu ft)", v: "0.91", req: true },
      { k: "Tie", v: "10" },
      { k: "Hi", v: "8" },
      { k: "Cases / Pallet", v: "80" },
      { k: "Pallet Type", v: "GMA 48×40" },
    ] },
    { group: "Logistics", fields: [
      { k: "Temp Zone", v: "Dry / Ambient", req: true },
      { k: "Min Order", v: "1 case" },
      { k: "Lead Time", v: "5 days", req: true },
      { k: "Shelf Life (mfg)", v: "365 days" },
      { k: "Shelf Life (rec)", v: "270 days" },
      { k: "Ship Point", v: "Somerset, NJ" },
      { k: "FOB", v: "Destination" },
      { k: "Hazmat", v: "No" },
    ] },
    { group: "Pricing", fields: [
      { k: "List Case Cost", v: money(cost), req: true },
      { k: "Net Case Cost", v: money(cost * 0.98), req: true },
      { k: "Suggested Retail", v: money(p.suggested_retail) },
      { k: "MAP", v: money(Number(p.suggested_retail) * 0.92) },
      { k: "Promo Allowance", v: "$1.50 / case Q3" },
      { k: "Freight Allowance", v: "$0.60 / case" },
      { k: "Currency", v: "USD" },
    ] },
    { group: "Marketing & Compliance", fields: [
      { k: "Front Image", v: "ferrero_" + upc + "_front.jpg", req: true },
      { k: "Back Image", v: "ferrero_" + upc + "_back.jpg", req: true },
      { k: "Nutrition Panel", v: "ferrero_" + upc + "_nutr.jpg", req: true },
      { k: "Allergens", v: allergensFor(p), req: true },
      { k: "Claims", v: "Palm oil RSPO-certified" },
      { k: "Organic Cert.", v: "—" },
      { k: "Non-GMO", v: "Yes" },
      { k: "SNAP / WIC", v: "SNAP" },
    ] },
  ];
  const blank = new Set(SPEC_GAPS[upc] || []);
  groups.forEach(g => g.fields.forEach(f => { if (blank.has(f.k)) f.v = "—"; }));
  return groups;
}

// Validation = completeness of required spec fields (plus a margin sanity check).
function validateVendorProduct(p) {
  const spec = buildSpec(p);
  const flags = [];
  let reqTotal = 0, reqMissing = 0;
  spec.forEach(g => g.fields.forEach(f => {
    if (f.req) {
      reqTotal++;
      if (specIsEmpty(f.v)) { reqMissing++; flags.push({ sev: "error", field: f.k, msg: "Required field is missing." }); }
    }
  }));
  if (Number(p.suggested_retail) > 0 && Number(p.suggested_retail) < Number(p.unit_cost)) {
    flags.push({ sev: "error", field: "Suggested retail", msg: "Below cost (negative margin)." });
  }
  const score = reqTotal ? Math.round(((reqTotal - reqMissing) / reqTotal) * 100) : 100;
  const level = score >= 85 ? "green" : score >= 60 ? "amber" : "rose";
  return { score, level, flags, spec, reqMissing, reqTotal };
}

function ValScore({ v }) {
  return (
    <div className="validation">
      <div className="bar"><span className={v.level === "green" ? "" : v.level} style={{ width: v.score + "%" }} /></div>
      <span className="num" style={{ fontVariantNumeric: "tabular-nums", color: "var(--text-2)" }}>{v.score}</span>
    </div>
  );
}

// Draft a remediation email from an item's validation flags.
function draftRemediation(p, val) {
  const issues = val.flags.map(f => ({ field: f.field, msg: f.msg }));
  const lines = issues.map(f => "• " + f.field + " — " + f.msg);
  const subject = "Action needed: item data for " + p.description + " (UPC " + p.upc + ")";
  const body = [
    "Hi " + (p.vendor_name || "Vendor") + " team,",
    "",
    'Thanks for submitting "' + p.description + '" (UPC ' + p.upc + ") for setup. Before we can approve and activate it, the following need to be completed or corrected:",
    "",
    ...lines,
    "",
    "Please update these in your Vendor Partner portal and resubmit the item for review. Let us know if you have any questions.",
    "",
    "Thank you,",
    "Category Management",
  ].join("\n");
  return { subject, body, issues };
}

function RemediationModal({ p, val, onClose, onSent }) {
  const draft = React.useMemo(() => draftRemediation(p, val), [p.id]);
  const [subject, setSubject] = React.useState(draft.subject);
  const [body, setBody] = React.useState(draft.body);
  const [sending, setSending] = React.useState(false);
  const send = () => {
    setSending(true);
    fetch("/api/products/" + p.id + "/remediate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ issues: draft.issues, subject, body, requestedBy: "Ryan Hughes" }),
    }).then(r => r.json()).then(() => onSent(p)).catch(() => setSending(false));
  };
  const inp = { border: "1px solid var(--border)", borderRadius: 7, padding: "8px 10px", fontSize: 12.5, fontFamily: "inherit", width: "100%", background: "var(--surface)" };
  return (
    <>
      <div className="drawer-scrim open" onClick={onClose} />
      <div className="modal-shell">
        <div className="modal-card" style={{ maxWidth: 640 }}>
          <div className="modal-header">
            <div>
              <div className="card-title" style={{ fontSize: 16 }}>Remediate issues</div>
              <div className="card-subtitle">Draft a note for {p.vendor_name} — sending flags the item as “Changes requested” and notifies them in their portal to fix &amp; resubmit.</div>
            </div>
            <button className="icon-btn" onClick={onClose} style={{ marginLeft: "auto" }}><I.X size={16} /></button>
          </div>
          <div className="modal-body" style={{ padding: 16 }}>
            <div style={{ marginBottom: 14 }}>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Flagged fields ({draft.issues.length})</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {draft.issues.map((f, i) => (
                  <div key={i} style={{ fontSize: 12, display: "flex", gap: 8, alignItems: "center" }}>
                    <span className="pill rose" style={{ fontSize: 10, flex: "none" }}>{f.field}</span>
                    <span style={{ color: "var(--text-2)" }}>{f.msg}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Subject</div>
              <input style={inp} value={subject} onChange={e => setSubject(e.target.value)} />
            </div>
            <div>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Message to vendor</div>
              <textarea style={{ ...inp, minHeight: 210, resize: "vertical", lineHeight: 1.5 }} value={body} onChange={e => setBody(e.target.value)} />
            </div>
          </div>
          <div className="modal-footer">
            <div style={{ fontSize: 11.5, color: "var(--text-3)", flex: 1 }}>To: {p.vendor_name} · in-portal notification + email draft</div>
            <button className="btn" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" disabled={sending} onClick={send}><I.Send size={13} /> {sending ? "Sending…" : "Send to vendor"}</button>
          </div>
        </div>
      </div>
    </>
  );
}

function VendorSubmissions({ onBack, onCountChange, mockBatches, onOpenBatch }) {
  const [products, setProducts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [toast, setToast] = React.useState("");
  const [selected, setSelected] = React.useState(() => new Set());
  const [drawer, setDrawer] = React.useState(null);        // product open in detail drawer
  const [assignItems, setAssignItems] = React.useState(null); // products being assigned
  const [remediate, setRemediate] = React.useState(null);  // { p, val } for the remediation email

  const load = React.useCallback(() => {
    fetch("/api/products").then(r => r.json()).then(prods => {
      setProducts(prods);
      setLoading(false);
      if (onCountChange) onCountChange(prods.filter(p => p.status === "pending").length);
    }).catch(() => setLoading(false));
  }, [onCountChange]);

  React.useEffect(() => {
    load();
    const interval = setInterval(load, 3000);
    return () => clearInterval(interval);
  }, [load]);

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2600); };

  const pendingProducts = products.filter(p => p.status === "pending");

  // --- product actions ---
  const approveProduct = (p, divisions) => {
    return fetch("/api/products/" + p.id + "/status", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(divisions ? { status: "active", divisions } : { status: "active" }),
    }).then(r => r.json());
  };
  const rejectProduct = (p) => {
    fetch("/api/products/" + p.id + "/status", {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "rejected" }),
    }).then(r => r.json()).then(() => { flash('Rejected "' + p.description + '" — sent back to vendor'); setDrawer(null); dropSelected([p.id]); load(); });
  };
  const quickApprove = (p) => {
    approveProduct(p).then(() => { flash('Approved "' + p.description + '" → active'); setDrawer(null); dropSelected([p.id]); load(); });
  };
  const sentRemediation = (p) => {
    flash('Remediation request sent to ' + (p.vendor_name || "vendor") + " — item moved to Changes requested");
    setRemediate(null); setDrawer(null); dropSelected([p.id]); load();
  };

  const dropSelected = (ids) => setSelected(cur => { const n = new Set(cur); ids.forEach(i => n.delete(i)); return n; });
  const toggleSel = (id) => setSelected(cur => { const n = new Set(cur); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const allSelected = pendingProducts.length > 0 && pendingProducts.every(p => selected.has(p.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(pendingProducts.map(p => p.id)));
  const selectedProducts = pendingProducts.filter(p => selected.has(p.id));

  // --- assign dialog ---
  const openAssign = (prods) => setAssignItems(prods);
  const CM_DIVS = ["Polep", "HLA", "Century", "Colonial", "Allen"];
  const confirmAssign = (rows) => {
    const enabledDivs = CM_DIVS.filter(d => rows[d] && rows[d].enabled);
    const prods = assignItems || [];
    Promise.all(prods.map(p => approveProduct(p, enabledDivs))).then(() => {
      flash("Assigned & approved " + prods.length + " item" + (prods.length > 1 ? "s" : "") + " → " + enabledDivs.length + " division" + (enabledDivs.length === 1 ? "" : "s") + " · now in PIM");
      setAssignItems(null); setSelected(new Set()); setDrawer(null); load();
    });
  };

  const D = window.APP_DATA || {};
  const vendorMin = (D.vendorMinimums && (D.vendorMinimums["Halcyon Frozen Foods"] || Object.values(D.vendorMinimums)[0])) || { minOrderCases: 40, minPerSKUWeekly: 8 };

  const statusPill = (s) => {
    const map = { active: ["green", "Active"], pending: ["amber", "Pending"], inactive: ["gray", "Inactive"], rejected: ["rose", "Rejected"], approved: ["green", "Approved"], effective: ["gray", "Effective"] };
    const [cls, label] = map[s] || ["gray", s];
    return <span className={"pill " + cls}><span className="dot" />{label}</span>;
  };

  const drawerVal = drawer ? validateVendorProduct(drawer) : null;

  return (
    <div className="page">
      <div className="crumbs">
        <a onClick={onBack}>Command Center</a>
        <span className="sep">/</span>
        <span className="current">Item approvals</span>
      </div>

      <div className="page-header">
        <div>
          <div className="page-title">Item approvals</div>
          <div className="page-subtitle">
            New items submitted by vendor partners. Review the data, assign to buyers &amp; warehouses, then approve — approved items move to PIM. Vendor cost changes are handled under Pricing alerts.
          </div>
        </div>
        <div className="page-header-spacer" />
        <div className="page-header-actions">
          <button className="btn" onClick={load}><I.Refresh size={13} /> Refresh</button>
        </div>
      </div>

      <div className="stats" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: 16 }}>
        <div className="stat" style={{ padding: "14px 16px" }}>
          <div className="stat-head" style={{ fontSize: 12 }}><div className="stat-icon amber"><I.Items size={14} /></div>Items pending review</div>
          <div className="stat-value" style={{ fontSize: 22 }}>{pendingProducts.length}</div>
        </div>
        <div className="stat" style={{ padding: "14px 16px" }}>
          <div className="stat-head" style={{ fontSize: 12 }}><div className="stat-icon rose"><I.Warn size={14} /></div>With validation flags</div>
          <div className="stat-value" style={{ fontSize: 22 }}>{pendingProducts.filter(p => validateVendorProduct(p).flags.length > 0).length}</div>
        </div>
        <div className="stat" style={{ padding: "14px 16px" }}>
          <div className="stat-head" style={{ fontSize: 12 }}><div className="stat-icon blue"><I.CheckCircle size={14} /></div>Approved & active</div>
          <div className="stat-value" style={{ fontSize: 22 }}>{products.filter(p => p.status === "active").length}</div>
        </div>
      </div>

      <div className="card">
        {selected.size > 0 && (
              <div className="bulk-bar" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px", background: "var(--green-50)", borderBottom: "1px solid var(--border-soft)" }}>
                <I.Check size={14} />
                <span><b>{selected.size}</b> item{selected.size > 1 ? "s" : ""} selected</span>
                <div style={{ flex: 1 }} />
                <button className="btn btn-sm" onClick={() => setSelected(new Set())}>Clear</button>
                <button className="btn btn-sm btn-danger" onClick={() => { selectedProducts.forEach(rejectProduct); }}><I.X size={12} /> Reject</button>
                <button className="btn btn-sm btn-primary" onClick={() => openAssign(selectedProducts)}><I.Buyers size={12} /> Assign &amp; approve</button>
              </div>
            )}
            <div className="table-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th style={{ width: 34 }}><input type="checkbox" className="cbx" checked={allSelected} onChange={toggleAll} /></th>
                    <th>Item</th><th>UPC</th><th>Pack</th>
                    <th className="num">Unit cost</th><th className="num">Sugg. retail</th>
                    <th>Vendor</th><th>Validation</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {loading && <tr><td colSpan={9} style={{ textAlign: "center", padding: 40, color: "var(--text-3)" }}>Loading…</td></tr>}
                  {!loading && pendingProducts.length === 0 && <tr><td colSpan={9} style={{ textAlign: "center", padding: 40, color: "var(--text-3)" }}>No pending items — everything's been reviewed.</td></tr>}
                  {!loading && pendingProducts.map(p => {
                    const v = validateVendorProduct(p);
                    return (
                      <tr key={p.id} className="clickable" onClick={(e) => { if (e.target.type === "checkbox") return; setDrawer(p); }}>
                        <td onClick={e => e.stopPropagation()}><input type="checkbox" className="cbx" checked={selected.has(p.id)} onChange={() => toggleSel(p.id)} /></td>
                        <td>
                          <div className="row-name">{p.description}</div>
                          <div className="row-meta">{p.brand ? p.brand + " · " : ""}{p.category || "Uncategorized"}</div>
                        </td>
                        <td className="row-id">{p.upc}</td>
                        <td>{p.pack || <span style={{ color: "var(--text-4)" }}>—</span>}</td>
                        <td className="num">${Number(p.unit_cost).toFixed(2)}</td>
                        <td className="num">${Number(p.suggested_retail).toFixed(2)}</td>
                        <td style={{ fontSize: 12 }}>{p.vendor_name}</td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <ValScore v={v} />
                            {v.flags.length > 0 && <span className="pill amber" style={{ fontSize: 10 }}><I.Warn size={9} />{v.flags.length}</span>}
                          </div>
                        </td>
                        <td onClick={e => e.stopPropagation()}>
                          <div style={{ display: "flex", gap: 4 }}>
                            <button className="btn btn-sm" title="Review details" onClick={() => setDrawer(p)}><I.ChevronRight size={13} /></button>
                            <button className="btn btn-sm btn-danger" title="Reject" onClick={() => rejectProduct(p)}><I.X size={12} /></button>
                            <button className="btn btn-sm btn-primary" title="Assign & approve" onClick={() => openAssign([p])}><I.Check size={12} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
      </div>

      {/* ---- Detail drawer ---- */}
      {drawer && (
        <>
          <div className="drawer-scrim open" onClick={() => setDrawer(null)} />
          <div className="drawer open">
            <div className="drawer-header">
              <button className="icon-btn" onClick={() => setDrawer(null)}><I.X size={16} /></button>
              <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{drawer.description}</div>
                <div style={{ fontSize: 11.5, color: "var(--text-3)" }}><span className="row-id">{drawer.upc}</span> · {drawer.vendor_name}</div>
              </div>
              <div style={{ flex: 1 }} />
              <ValScore v={drawerVal} />
            </div>
            <div className="drawer-body" style={{ padding: 16 }}>
              {/* Validation summary */}
              <div className="card" style={{ marginBottom: 14 }}>
                <div className="subhead">
                  Validation
                  <span className="count">· score {drawerVal.score} · {drawerVal.reqTotal - drawerVal.reqMissing}/{drawerVal.reqTotal} required fields</span>
                  <div className="spacer" />
                  {drawerVal.flags.length === 0
                    ? <span className="pill green"><I.Check size={10} /> Clean</span>
                    : <span className="pill rose"><I.Warn size={10} /> {drawerVal.flags.length} flag{drawerVal.flags.length > 1 ? "s" : ""}</span>}
                </div>
                <div style={{ padding: "10px 14px" }}>
                  {drawerVal.flags.length === 0
                    ? <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>All required item-master fields are present.</div>
                    : drawerVal.flags.map((f, i) => (
                      <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "5px 0", fontSize: 12.5 }}>
                        <span className={"pill " + (f.sev === "error" ? "rose" : "amber")} style={{ fontSize: 10, flex: "none" }}>{f.sev}</span>
                        <div><b>{f.field}</b> — {f.msg}</div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Product photos */}
              {(() => {
                const mk = drawerVal.spec.find(g => g.group === "Marketing & Compliance");
                const imgs = ["Front Image", "Back Image", "Nutrition Panel"].map(k => {
                  const f = mk.fields.find(x => x.k === k);
                  return { label: k.replace(" Image", ""), present: !specIsEmpty(f && f.v) };
                });
                const have = imgs.filter(i => i.present).length;
                return (
                  <div className="card" style={{ marginBottom: 14 }}>
                    <div className="subhead">Product photos <span className="count">· {have} of 3 required</span></div>
                    <div style={{ display: "flex", gap: 10, padding: "12px 14px" }}>
                      {imgs.map((im, i) => (
                        <div key={i} style={{ textAlign: "center" }}>
                          <div style={{
                            width: 74, height: 74, borderRadius: 8,
                            border: im.present ? "1px solid var(--border)" : "1.5px dashed var(--rose-300, #fca5a5)",
                            background: im.present ? "linear-gradient(135deg,#f1f5f9,#e2e8f0)" : "var(--rose-50, #fef2f2)",
                            display: "grid", placeItems: "center", color: im.present ? "var(--text-4)" : "var(--rose-500, #ef4444)",
                          }}>
                            {im.present ? <I.Image size={20} /> : <I.Plus size={18} />}
                          </div>
                          <div style={{ fontSize: 10.5, marginTop: 4, color: im.present ? "var(--text-3)" : "var(--rose-600)" }}>{im.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Field groups — same structure as the Item-Queue detail */}
              {drawerVal.spec.map((g, gi) => {
                const missing = g.fields.filter(f => f.req && specIsEmpty(f.v)).length;
                return (
                  <div className="card" key={gi} style={{ marginBottom: 14 }}>
                    <div className="subhead">
                      {g.group}
                      <span className="count">· {g.fields.length} fields</span>
                      <div className="spacer" />
                      {missing > 0 && <span className="pill rose" style={{ fontSize: 10 }}><I.Warn size={9} /> {missing} missing</span>}
                    </div>
                    <div style={{ padding: "6px 14px" }}>
                      {g.fields.map((f, fi) => {
                        const empty = specIsEmpty(f.v);
                        const bad = f.req && empty;
                        return (
                          <div key={fi} style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "5px 0", borderTop: fi > 0 ? "1px solid var(--border-soft)" : "none", fontSize: 12.5 }}>
                            <span style={{ color: "var(--text-3)" }}>{f.k}{f.req && <span style={{ color: "var(--rose-500, #ef4444)" }}> *</span>}</span>
                            <span style={{ textAlign: "right", maxWidth: "62%", fontWeight: 500, color: bad ? "var(--rose-600)" : "var(--text)" }}>
                              {empty ? (bad ? "Missing" : "—") : f.v}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="drawer-footer">
              <div style={{ fontSize: 11.5, color: "var(--text-3)", flex: 1 }}>Assigning routes to buyers &amp; warehouses and marks the item active.</div>
              <button className="btn btn-danger" onClick={() => rejectProduct(drawer)}><I.X size={13} /> Reject</button>
              {drawerVal.flags.length > 0 && (
                <button className="btn" onClick={() => setRemediate({ p: drawer, val: drawerVal })} title="Draft an email asking the vendor to fix the flagged fields"><I.Send size={13} /> Remediate issues</button>
              )}
              <button className="btn" onClick={() => quickApprove(drawer)}><I.Check size={13} /> Approve</button>
              <button className="btn btn-primary" onClick={() => openAssign([drawer])}><I.Buyers size={13} /> Assign &amp; approve</button>
            </div>
          </div>
        </>
      )}

      {/* ---- Assign dialog (reuses the Item-Queue workflow) ---- */}
      {assignItems && window.AssignDialog && (
        <window.AssignDialog
          items={assignItems.map(p => ({ id: String(p.id), desc: p.description, vendorSku: p.upc, division: [] }))}
          vendor={assignItems[0] && assignItems[0].vendor_name}
          buyers={D.buyers || []}
          warehouses={D.warehouses || []}
          alternateVendors={D.alternateVendors || {}}
          insights={D.divisionInsights || {}}
          vendorMin={vendorMin}
          onClose={() => setAssignItems(null)}
          onConfirm={confirmAssign}
        />
      )}

      {remediate && (
        <RemediationModal p={remediate.p} val={remediate.val} onClose={() => setRemediate(null)} onSent={sentRemediation} />
      )}

      {toast && (<div className="toast show"><span className="dot" /><span>{toast}</span></div>)}
    </div>
  );
}

window.VendorSubmissions = VendorSubmissions;
