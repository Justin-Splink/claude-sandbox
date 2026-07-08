// Vendor Mgmt — full master of every vendor across all customers/divisions
const { useState: useStateVM, useMemo: useMemoVM } = React;

// Static extension: simulated long-tenured activated vendors so the master list
// feels real next to the few "in review / just activated" ones in vendorReviews.
const VM_MASTER_EXTRA = [
  { id: "V-1814", vendor: "Frito-Lay North America",   category: "Salty Snacks", hq: "Plano, TX",       stage: "Activated", terms: { payment: "Net 21", freight: "Prepaid" }, swell: { guaranteed: true,  allowance: "1.50%" }, broker: null,                    divisions: ["Polep", "HLA", "Century", "Colonial", "Allen"], assumedItems: 184, lastActivity: "2 days ago",  revenue: "$8.4M",  margin: "21.4%" },
  { id: "V-1772", vendor: "The Hershey Company",       category: "Candy",        hq: "Hershey, PA",     stage: "Activated", terms: { payment: "Net 30", freight: "Prepaid" }, swell: { guaranteed: true,  allowance: "2.00%" }, broker: "Acosta Sales & Marketing", divisions: ["Polep", "HLA", "Century", "Colonial", "Allen"], assumedItems: 142, lastActivity: "Today",     revenue: "$6.1M",  margin: "24.8%" },
  { id: "V-1689", vendor: "Mars Wrigley Confectionery",category: "Candy",        hq: "Newark, NJ",      stage: "Activated", terms: { payment: "Net 30", freight: "Collect" }, swell: { guaranteed: true,  allowance: "1.75%" }, broker: "CROSSMARK",            divisions: ["Polep", "HLA", "Century", "Colonial"],          assumedItems: 96,  lastActivity: "Yesterday", revenue: "$4.8M",  margin: "22.1%" },
  { id: "V-1604", vendor: "Altria Group Distribution", category: "Tobacco",      hq: "Richmond, VA",    stage: "Activated", terms: { payment: "Net 14", freight: "Prepaid" }, swell: { guaranteed: false, allowance: "0.50%" }, broker: null,                    divisions: ["Polep", "HLA", "Century", "Colonial", "Allen"], assumedItems: 38,  lastActivity: "Today",     revenue: "$11.2M", margin: "8.4%"  },
  { id: "V-1531", vendor: "Monster Energy Co.",        category: "Beverages",    hq: "Corona, CA",      stage: "Activated", terms: { payment: "Net 30", freight: "Prepaid" }, swell: { guaranteed: true,  allowance: "1.00%" }, broker: "Advantage Solutions",  divisions: ["Polep", "Century", "Allen"],                    assumedItems: 47,  lastActivity: "3 days ago", revenue: "$3.6M",  margin: "26.2%" },
  { id: "V-1497", vendor: "Keurig Dr Pepper Inc.",     category: "Beverages",    hq: "Burlington, MA",  stage: "Activated", terms: { payment: "Net 30", freight: "Prepaid" }, swell: { guaranteed: true,  allowance: "1.25%" }, broker: null,                    divisions: ["Polep", "HLA", "Colonial"],                     assumedItems: 88,  lastActivity: "Today",     revenue: "$5.4M",  margin: "23.0%" },
  { id: "V-1432", vendor: "Greenfield Organic",        category: "Cereal",       hq: "Boulder, CO",     stage: "Suspended", terms: { payment: "Net 30", freight: "Prepaid" }, swell: { guaranteed: true,  allowance: "2.00%" }, broker: null,                    divisions: ["Polep", "HLA"],                                 assumedItems: 18,  lastActivity: "1 month ago", revenue: "$320K",  margin: "29.6%" },
  { id: "V-1322", vendor: "Bluepeak Dairy",            category: "Dairy",        hq: "Madison, WI",     stage: "Activated", terms: { payment: "Net 14", freight: "Collect" }, swell: { guaranteed: true,  allowance: "3.00%" }, broker: null,                    divisions: ["Colonial"],                                     assumedItems: 41,  lastActivity: "Today",     revenue: "$1.8M",  margin: "18.3%" }
];

// Invite a new vendor by email — drafts an onboarding invitation and "sends" it.
function InviteVendorModal({ onClose, onSent }) {
  const [email, setEmail] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [message, setMessage] = React.useState(
    "Hi,\n\nWe'd like to invite you to onboard as a vendor partner with Splink. Use the secure link in this email to submit your company profile, terms, and product catalog — our Category Management team will review and activate you across our divisions.\n\nThank you,\nCategory Management"
  );
  const [sending, setSending] = React.useState(false);
  const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const send = () => {
    if (!valid) return;
    setSending(true);
    setTimeout(() => onSent(email.trim(), company.trim()), 650); // simulate send
  };
  const inp = { border: "1px solid var(--border)", borderRadius: 7, padding: "8px 10px", fontSize: 12.5, fontFamily: "inherit", width: "100%", background: "var(--surface)" };
  const CATS = ["Salty Snacks", "Candy", "Beverages", "Tobacco", "Dairy", "Frozen", "Cereal", "Other"];
  return (
    <>
      <div className="drawer-scrim open" onClick={onClose} />
      <div className="modal-shell">
        <div className="modal-card" style={{ maxWidth: 540 }}>
          <div className="modal-header">
            <div>
              <div className="card-title" style={{ fontSize: 16 }}>Invite a new vendor</div>
              <div className="card-subtitle">Send an onboarding invitation — the vendor gets a secure link to submit their profile, terms, and catalog for review.</div>
            </div>
            <button className="icon-btn" onClick={onClose} style={{ marginLeft: "auto" }}><I.X size={16} /></button>
          </div>
          <div className="modal-body" style={{ padding: 16 }}>
            <div style={{ marginBottom: 12 }}>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Vendor email <span style={{ color: "var(--rose-500, #ef4444)" }}>*</span></div>
              <input style={inp} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="contact@vendor.com" autoFocus />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 200px", gap: 12, marginBottom: 12 }}>
              <div>
                <div className="eyebrow" style={{ marginBottom: 6 }}>Company name</div>
                <input style={inp} value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. Cascade Mountain Snacks" />
              </div>
              <div>
                <div className="eyebrow" style={{ marginBottom: 6 }}>Category</div>
                <select className="select" style={{ width: "100%" }} value={category} onChange={e => setCategory(e.target.value)}>
                  <option value="">Select…</option>
                  {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Invitation message</div>
              <textarea style={{ ...inp, minHeight: 150, resize: "vertical", lineHeight: 1.5 }} value={message} onChange={e => setMessage(e.target.value)} />
            </div>
          </div>
          <div className="modal-footer">
            <div style={{ fontSize: 11.5, color: "var(--text-3)", flex: 1 }}>{valid ? "To: " + email.trim() : "Enter a valid email to send the invite"}</div>
            <button className="btn" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" disabled={!valid || sending} onClick={send}><I.Send size={13} /> {sending ? "Sending…" : "Send invite"}</button>
          </div>
        </div>
      </div>
    </>
  );
}

function VendorMgmt({ vendors, onOpenVendor, onBack }) {
  const [type, setType] = useStateVM("all"); // all | active | review | suspended
  const [search, setSearch] = useStateVM("");
  const [division, setDivision] = useStateVM("all");
  const [inviteOpen, setInviteOpen] = useStateVM(false);
  const [toast, setToast] = useStateVM("");
  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 3000); };

  // ---- Vendor scorecards (top of page) ----
  const SCORECARDS = [
    {
      vendor: "Bluepeak Dairy",        id: "V-1322", category: "Dairy",
      severity: "critical", topic: "Fill rate falling",
      kpis: [
        { label: "Fill rate",     value: "86.2%", delta: "–6.4pt",  trend: "down" },
        { label: "On-time",       value: "71%",   delta: "–9pt",    trend: "down" },
        { label: "OOS incidents", value: "14",    delta: "+9",      trend: "down" }
      ],
      recommendation: "Schedule QBR · freight + ATP recovery plan",
      action: "Open QBR"
    },
    {
      vendor: "Altria Group Distribution", id: "V-1604", category: "Tobacco",
      severity: "warning", topic: "Contract renewal in 47 days",
      kpis: [
        { label: "12-mo rev", value: "$11.2M", delta: "+4.1%", trend: "up" },
        { label: "Margin",    value: "8.4%",   delta: "–1.2pt", trend: "down" },
        { label: "Swell gtd", value: "No",     delta: "—",      trend: "flat" }
      ],
      recommendation: "Push for guaranteed swell + 2% trade fund in renewal",
      action: "Start renewal"
    },
    {
      vendor: "Frito-Lay North America", id: "V-1814", category: "Salty Snacks",
      severity: "positive", topic: "Top-performer · expand assortment",
      kpis: [
        { label: "12-mo rev",  value: "$8.4M", delta: "+11.6%", trend: "up" },
        { label: "Fill rate",  value: "98.1%", delta: "+0.4pt", trend: "up" },
        { label: "Velocity",   value: "Top 5%",delta: "·",      trend: "up" }
      ],
      recommendation: "Greenfield+Allen interested — add 12 SKUs from the gap list",
      action: "Review gap list"
    },
    {
      vendor: "Cascade Mountain Snacks", id: "V-2048", category: "Salty Snacks",
      severity: "info", topic: "In CM Review · SLA due 18h",
      kpis: [
        { label: "Items in pkt", value: "84",      delta: "—",      trend: "flat" },
        { label: "Swell",        value: "1.50% gtd", delta: "✅",   trend: "up"   },
        { label: "Coverage",     value: "Polep+HLA", delta: "2 cust",trend: "flat" }
      ],
      recommendation: "Verify terms doc — needs initials on p.4; then route to AP",
      action: "Open review"
    },
    {
      vendor: "Greenfield Organic", id: "V-1432", category: "Cereal",
      severity: "critical", topic: "Suspended · 36 days inactive",
      kpis: [
        { label: "Last shipment", value: "36d",  delta: "overdue", trend: "down" },
        { label: "Open AP",       value: "$48K", delta: "·",       trend: "flat" },
        { label: "Customers",     value: "2",    delta: "·",       trend: "flat" }
      ],
      recommendation: "Reactivate or formally exit — freeing slot in Polep",
      action: "Decide"
    }
  ];

  const recCount = SCORECARDS.length;

  // Combine review queue with extended master list
  const allVendors = useMemoVM(() => {
    const reviewVendorIds = new Set(vendors.map(v => v.id));
    const extras = VM_MASTER_EXTRA.filter(v => !reviewVendorIds.has(v.id));
    return [...vendors.map(v => ({ ...v, lastActivity: v.submitted, revenue: "—", margin: "—" })), ...extras];
  }, [vendors]);

  const visible = useMemoVM(() => allVendors.filter(v => {
    if (type === "active"    && v.stage !== "Activated") return false;
    if (type === "review"    && v.stage !== "CM Review" && v.stage !== "Routed to AP") return false;
    if (type === "suspended" && v.stage !== "Suspended") return false;
    if (division !== "all" && !(v.divisions || []).includes(division)) return false;
    if (search) {
      const q = search.toLowerCase();
      return v.vendor.toLowerCase().includes(q) || v.id.toLowerCase().includes(q) || (v.category || "").toLowerCase().includes(q);
    }
    return true;
  }), [allVendors, type, division, search]);

  const counts = {
    all:       allVendors.length,
    active:    allVendors.filter(v => v.stage === "Activated").length,
    review:    allVendors.filter(v => v.stage === "CM Review" || v.stage === "Routed to AP").length,
    suspended: allVendors.filter(v => v.stage === "Suspended").length,
    attention: SCORECARDS.length
  };

  const divisions = ["Polep", "HLA", "Century", "Colonial", "Allen"];

  // Severity styling + quick lookup of flagged vendors by id.
  const SEV = { critical: { cls: "rose", Icon: I.Warn }, warning: { cls: "amber", Icon: I.Clock }, positive: { cls: "green", Icon: I.Star }, info: { cls: "blue", Icon: I.Bulb } };
  const attnById = {}; SCORECARDS.forEach(s => { attnById[s.id] = s; });

  return (
    <div className="page">
      <div className="crumbs">
        <a onClick={onBack}>Dashboard</a>
        <span className="sep">/</span>
        <span className="current">Vendor Mgmt</span>
      </div>

      <div className="page-header">
        <div>
          <div className="page-title">Vendor Mgmt</div>
          <div className="page-subtitle">
            Master record for every vendor across Polep, HLA, Century, Colonial and Allen
          </div>
        </div>
        <div className="page-header-spacer"/>
        <div className="page-header-actions">
          <button className="btn"><I.Download size={13}/> Export</button>
          <button className="btn btn-primary" onClick={() => setInviteOpen(true)}><I.Plus size={13}/> Request new vendor</button>
        </div>
      </div>

      <div className="stats" style={{gridTemplateColumns: "repeat(4, 1fr)", marginBottom: 16, marginTop: 16}}>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon green"><I.CheckCircle size={14}/></div>
            Active vendors
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{counts.active}</div>
        </div>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon amber"><I.Clock size={14}/></div>
            In review
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{counts.review}</div>
        </div>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon rose"><I.XCircle size={14}/></div>
            Suspended
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{counts.suspended}</div>
        </div>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon blue"><I.Vendor size={14}/></div>
            Total vendors
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{counts.all}</div>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search">
            <I.Search size={13}/>
            <input
              type="text"
              placeholder="Search vendor, ID, category…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div style={{display: "flex", gap: 4, padding: 2, background: "#F4F4F5", borderRadius: 8}}>
            {[
              ["all",       "All",                counts.all],
              ["attention", "Requires attention", counts.attention],
              ["review",    "In review",          counts.review],
              ["active",    "Active",             counts.active],
              ["suspended", "Suspended",          counts.suspended]
            ].map(([k, label, n]) => (
              <button
                key={k}
                onClick={() => setType(k)}
                style={{
                  padding: "5px 10px", borderRadius: 6, border: 0,
                  background: type === k ? "#fff" : "transparent",
                  fontWeight: type === k ? 600 : 500, fontSize: 12,
                  color: type === k ? "var(--text)" : "var(--text-3)",
                  boxShadow: type === k ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
                  cursor: "pointer"
                }}>
                {label} <span style={{color: "var(--text-4)"}}>· {n}</span>
              </button>
            ))}
          </div>
          <div className="spacer"/>
          <select className="select" value={division} onChange={e => setDivision(e.target.value)}>
            <option value="all">All customers</option>
            {divisions.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <button className="btn"><I.Filter size={13}/> Filters</button>
        </div>

        {type === "attention" ? (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>Category</th>
                  <th>Issue</th>
                  <th>Recommended action</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {SCORECARDS.map((s, i) => {
                  const sev = SEV[s.severity] || SEV.info;
                  return (
                    <tr key={i} className="clickable" onClick={() => onOpenVendor && onOpenVendor(s.id)}>
                      <td><div className="row-name">{s.vendor}</div><div className="row-meta">{s.id}</div></td>
                      <td>{s.category}</td>
                      <td><span className={"pill " + sev.cls}><sev.Icon size={10}/> {s.topic}</span></td>
                      <td style={{ fontSize: 12, color: "var(--text-2)", maxWidth: 380 }}>{s.recommendation}</td>
                      <td><button className="btn btn-sm btn-primary" onClick={(e) => { e.stopPropagation(); onOpenVendor && onOpenVendor(s.id); }}>{s.action} <I.ChevronRight size={12}/></button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Category</th>
                <th>Status</th>
                <th>Terms</th>
                <th>Swell</th>
                <th>Broker</th>
                <th>Customers</th>
                <th className="num">SKUs</th>
                <th className="num">12-mo rev</th>
                <th className="num">Margin</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visible.map(v => (
                <tr key={v.id} className="clickable" onClick={() => onOpenVendor && onOpenVendor(v.id)}>
                  <td>
                    <div className="row-name" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {v.vendor}
                      {attnById[v.id] && (() => { const sev = SEV[attnById[v.id].severity] || SEV.info; return <span className={"pill " + sev.cls} style={{ fontSize: 9.5 }} title={attnById[v.id].topic}><sev.Icon size={9}/> Attention</span>; })()}
                    </div>
                    <div className="row-meta">{v.id} · {v.hq}</div>
                  </td>
                  <td>{v.category}</td>
                  <td>
                    <span className={"pill " + (
                      v.stage === "Activated"    ? "green" :
                      v.stage === "CM Review"    ? "amber" :
                      v.stage === "Routed to AP" ? "blue"  :
                      v.stage === "Suspended"    ? "rose"  : "gray"
                    )}>
                      <span className="dot"/>{v.stage}
                    </span>
                  </td>
                  <td style={{fontSize: 12}}>{v.terms.payment} · {v.terms.freight}</td>
                  <td>
                    {v.swell.guaranteed
                      ? <span className="pill green"><I.Check size={10}/> {v.swell.allowance}</span>
                      : <span className="pill amber"><I.Warn size={10}/> Not gtd</span>}
                  </td>
                  <td style={{fontSize: 12}}>{v.broker || <span style={{color: "var(--text-4)"}}>Direct</span>}</td>
                  <td>
                    <div style={{display: "flex", gap: 4, flexWrap: "wrap"}}>
                      {(v.divisions || []).slice(0, 3).map(d => <span key={d} className="pill gray">{d}</span>)}
                      {(v.divisions || []).length > 3 && <span className="pill gray">+{v.divisions.length - 3}</span>}
                    </div>
                  </td>
                  <td className="num">{v.assumedItems}</td>
                  <td className="num">{v.revenue || "—"}</td>
                  <td className="num">{v.margin || "—"}</td>
                  <td>
                    <button className="btn btn-sm">
                      Open <I.ChevronRight size={12}/>
                    </button>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr><td colSpan={11} style={{textAlign: "center", padding: 40, color: "var(--text-3)"}}>
                  No vendors match these filters.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        )}

        <div style={{display: "flex", alignItems: "center", padding: "10px 14px", borderTop: "1px solid var(--border-soft)", fontSize: 12, color: "var(--text-3)"}}>
          Showing <b style={{color: "var(--text)", margin: "0 4px"}}>{type === "attention" ? counts.attention : visible.length}</b> of {type === "attention" ? counts.attention + " flagged vendors" : allVendors.length + " vendors"}
          <div style={{flex: 1}}/>
          <div style={{display: "flex", gap: 4}}>
            <button className="btn btn-sm" disabled>‹ Prev</button>
            <button className="btn btn-sm">Next ›</button>
          </div>
        </div>
      </div>

      {inviteOpen && (
        <InviteVendorModal
          onClose={() => setInviteOpen(false)}
          onSent={(email, company) => { setInviteOpen(false); flash("Invitation sent to " + email + (company ? " · " + company : "") + " — awaiting their submission"); }}
        />
      )}

      {toast && (<div className="toast show"><span className="dot" /><span>{toast}</span></div>)}
    </div>
  );
}

window.VendorMgmt = VendorMgmt;
window.InviteVendorModal = InviteVendorModal;
