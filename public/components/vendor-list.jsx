// Vendor Reviews — full list view (all vendors across all stages)
const { useState: useStateVL, useMemo: useMemoVL } = React;

function VendorList({ vendors, onOpenVendor, onBack }) {
  const [tab, setTab] = useStateVL("review"); // review | ap | activated | all
  const [search, setSearch] = useStateVL("");
  const [inviteOpen, setInviteOpen] = useStateVL(false);
  const [toast, setToast] = useStateVL("");
  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 3000); };

  const tabs = [
    { key: "review",    label: "Your queue",         filter: v => v.stage === "CM Review" },
    { key: "cold",      label: "Cold submissions",   filter: v => v.stage === "Cold submission" },
    { key: "ap",        label: "Routed to AP",       filter: v => v.stage === "Routed to AP" },
    { key: "activated", label: "Activated",          filter: v => v.stage === "Activated" },
    { key: "all",       label: "All vendors",        filter: () => true }
  ];

  const activeTab = tabs.find(t => t.key === tab);
  const visible = useMemoVL(() => {
    return vendors.filter(v => activeTab.filter(v)).filter(v => {
      if (!search) return true;
      const q = search.toLowerCase();
      return v.vendor.toLowerCase().includes(q) ||
             v.id.toLowerCase().includes(q) ||
             v.category.toLowerCase().includes(q);
    });
  }, [vendors, tab, search]);

  const counts = {
    review:    vendors.filter(v => v.stage === "CM Review").length,
    cold:      vendors.filter(v => v.stage === "Cold submission").length,
    ap:        vendors.filter(v => v.stage === "Routed to AP").length,
    activated: vendors.filter(v => v.stage === "Activated").length,
    all:       vendors.length
  };

  return (
    <div className="page">
      <div className="crumbs">
        <a onClick={onBack}>Dashboard</a>
        <span className="sep">/</span>
        <span className="current">Vendor reviews</span>
      </div>

      <div className="page-header">
        <div>
          <div className="page-title">Vendor reviews</div>
          <div className="page-subtitle">
            New vendor setups awaiting your verification of terms, swell, and broker assignment
          </div>
        </div>
        <div className="page-header-spacer"/>
        <div className="page-header-actions">
          <button className="btn"><I.Download size={13}/> Export</button>
          <button className="btn btn-primary" onClick={() => setInviteOpen(true)}><I.Plus size={13}/> Request new vendor</button>
        </div>
      </div>

      {/* Vendor-review funnel tiles */}
      <div style={{display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 18}}>
        {[
          { label: "Warm invites", value: counts.review, numColor: "var(--green-600)", pill: "amber", pillText: "priority",
            desc: "Pre-attributed via CMs. Default to approve unless terms don't match." },
          { label: "Cold submissions", value: counts.cold, numColor: "var(--text)", pill: "green", pillText: "review",
            desc: "Public web funnel. Triage in bulk; most reject silently." },
          { label: "Today", value: 7, numColor: "var(--text)", pill: "green", pillText: "on pace",
            desc: "Approvals you've completed today (4 warm · 3 bulk-rejects)." },
        ].map((t, i) => (
          <div className="card" key={i} style={{padding: "14px 16px"}}>
            <div style={{fontSize: 10.5, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-3)"}}>{t.label}</div>
            <div style={{display: "flex", alignItems: "center", justifyContent: "space-between", margin: "4px 0 6px"}}>
              <div style={{fontSize: 28, fontWeight: 700, lineHeight: 1.1, color: t.numColor}}>{t.value}</div>
              <span className={"pill " + t.pill}><span className="dot"/>{t.pillText}</span>
            </div>
            <div style={{fontSize: 12.5, color: "var(--text-3)", lineHeight: 1.45}}>{t.desc}</div>
          </div>
        ))}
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
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                style={{
                  padding: "5px 10px",
                  borderRadius: 6,
                  border: 0,
                  background: tab === t.key ? "#fff" : "transparent",
                  fontWeight: tab === t.key ? 600 : 500,
                  fontSize: 12,
                  color: tab === t.key ? "var(--text)" : "var(--text-3)",
                  boxShadow: tab === t.key ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
                  cursor: "pointer"
                }}
              >
                {t.label} <span style={{color: "var(--text-4)"}}>· {counts[t.key]}</span>
              </button>
            ))}
          </div>
          <div className="spacer"/>
          <select className="select"><option>All categories</option><option>Frozen</option><option>Bakery</option><option>Beverages</option><option>Salty Snacks</option></select>
          <select className="select"><option>All SLAs</option><option>Overdue</option><option>Due today</option></select>
          <button className="btn"><I.Filter size={13}/> Filters</button>
        </div>

        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Category</th>
                <th>Stage</th>
                <th>Submitted</th>
                <th>Terms</th>
                <th>Swell</th>
                <th>Broker</th>
                <th>Divisions</th>
                <th className="num">Items</th>
                <th>SLA</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visible.map(v => (
                <tr key={v.id} className="clickable" onClick={() => onOpenVendor(v.id)}>
                  <td>
                    <div className="row-name">{v.vendor}</div>
                    <div className="row-meta">{v.id} · {v.hq}</div>
                  </td>
                  <td>{v.category}</td>
                  <td>
                    {v.stage === "Cold submission"
                      ? <span className="pill" style={{background: "#EEF2FF", color: "#4338CA"}}><span className="dot" style={{background: "#6366F1"}}/>Cold submission</span>
                      : <span className={"pill " + (
                          v.stage === "CM Review" ? "amber" :
                          v.stage === "Routed to AP" ? "blue" :
                          v.stage === "Activated" ? "green" : "gray"
                        )}>
                          <span className="dot"/>{v.stage}
                        </span>}
                  </td>
                  <td>
                    <div>{v.submitted}</div>
                    <div className="row-meta">by {v.submittedBy.split('·')[1]?.trim()}</div>
                  </td>
                  <td style={{fontSize: 12}}>{v.terms.payment} · {v.terms.freight}</td>
                  <td>
                    {v.swell.guaranteed
                      ? <span className="pill green"><I.Check size={10}/> Guaranteed</span>
                      : <span className="pill amber"><I.Warn size={10}/> Not gtd</span>}
                  </td>
                  <td style={{fontSize: 12}}>{v.broker || <span style={{color: "var(--text-4)"}}>Direct</span>}</td>
                  <td>
                    <div style={{display: "flex", gap: 4, flexWrap: "wrap"}}>
                      {v.divisions.slice(0, 2).map(d => <span key={d} className="pill gray">{d}</span>)}
                      {v.divisions.length > 2 && <span className="pill gray">+{v.divisions.length - 2}</span>}
                    </div>
                  </td>
                  <td className="num">{v.assumedItems}</td>
                  <td>
                    <span className={"pill " + v.sla.level}><span className="dot"/>{v.sla.label}</span>
                  </td>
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

        <div style={{display: "flex", alignItems: "center", padding: "10px 14px", borderTop: "1px solid var(--border-soft)", fontSize: 12, color: "var(--text-3)"}}>
          Showing <b style={{color: "var(--text)", margin: "0 4px"}}>{visible.length}</b> of {vendors.length} vendors
          <div style={{flex: 1}}/>
          <div style={{display: "flex", gap: 4}}>
            <button className="btn btn-sm" disabled>‹ Prev</button>
            <button className="btn btn-sm">Next ›</button>
          </div>
        </div>
      </div>

      {inviteOpen && window.InviteVendorModal && (
        <window.InviteVendorModal
          onClose={() => setInviteOpen(false)}
          onSent={(email, company) => { setInviteOpen(false); flash("Invitation sent to " + email + (company ? " · " + company : "") + " — awaiting their submission"); }}
        />
      )}

      {toast && (<div className="toast show"><span className="dot" /><span>{toast}</span></div>)}
    </div>
  );
}

window.VendorList = VendorList;
