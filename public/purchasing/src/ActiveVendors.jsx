// === Active Vendors — searchable master ===

function ActiveVendors({ openVendor }) {
  return (
    <React.Fragment>
      <VendorsList openVendor={openVendor} />
    </React.Fragment>
  );
}

function VendorsList({ openVendor }) {
  const { ACTIVE_VENDORS, DIVISIONS } = window.NCD;
  const [type, setType] = React.useState("all");
  const [division, setDivision] = React.useState("all");
  const [q, setQ] = React.useState("");

  const filtered = ACTIVE_VENDORS.filter(v => {
    if (type === "inventory" && v.type !== "inventory") return false;
    if (type === "expense"   && v.type !== "expense") return false;
    if (type === "manufacturer_only" && v.role !== "manufacturer_only") return false;
    if (division !== "all" && !v.divisions.includes(division)) return false;
    if (q) {
      const s = (v.legalName + " " + (v.dba || "") + " " + v.categoryHint).toLowerCase();
      if (!s.includes(q.toLowerCase())) return false;
    }
    return true;
  });

  const counts = {
    all: ACTIVE_VENDORS.length,
    inventory: ACTIVE_VENDORS.filter(v => v.type === "inventory").length,
    expense: ACTIVE_VENDORS.filter(v => v.type === "expense").length,
    manufacturer_only: ACTIVE_VENDORS.filter(v => v.role === "manufacturer_only").length,
  };

  return (
    <div className="page" data-screen-label="03 Active Vendors">
      <div className="page-header">
        <div>
          <h1 className="page-title">Vendor Mgmt</h1>
          <div className="page-sub">
            One canonical master across all five divisions. Manufacturer-only records (Colgate-style) are first-class — they exist for reporting and rebate attribution even when no PO ever cuts to them.
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost"><I.ExtLink /> Export marketing list</button>
          <button className="btn"><I.Plus /> New expense vendor</button>
        </div>
      </div>

      <div className="table-toolbar">
        <button className={"filter-chip" + (type === "all" ? " active" : "")} onClick={() => setType("all")}>
          All <span className="num">{counts.all}</span>
        </button>
        <button className={"filter-chip" + (type === "inventory" ? " active" : "")} onClick={() => setType("inventory")}>
          Inventory <span className="num">{counts.inventory}</span>
        </button>
        <button className={"filter-chip" + (type === "expense" ? " active" : "")} onClick={() => setType("expense")}>
          Expense <span className="num">{counts.expense}</span>
        </button>
        <button className={"filter-chip" + (type === "manufacturer_only" ? " active" : "")} onClick={() => setType("manufacturer_only")}>
          Manufacturer-only <span className="num">{counts.manufacturer_only}</span>
        </button>
        <div className="toolbar-divider" />
        <span style={{ color: "var(--muted)", fontSize: 12 }}>Division:</span>
        <select className="inline" value={division} onChange={e => setDivision(e.target.value)}>
          <option value="all">All</option>
          {DIVISIONS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <div style={{ flex: 1 }} />
        <div className="topbar-search" style={{ width: 240 }}>
          <I.Search />
          <input placeholder="Search vendor or DBA…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>

      <div className="table-wrap with-toolbar">
        <table className="table">
          <thead>
            <tr>
              <th>Vendor</th><th>Role</th><th>Category</th><th>Broker</th><th>Divisions</th>
              <th className="col-num">Items</th><th>Status</th><th>Last PO</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(v => (
              <tr key={v.id} onClick={() => openVendor({ ...v, isActive: true })}>
                <td>
                  <div className="cell-primary">{v.dba || v.legalName}</div>
                  <div className="cell-sub">
                    {v.dba && <span>{v.legalName} · </span>}
                    <span className="mono" style={{ color: "var(--muted-2)" }}>{v.id}</span>
                  </div>
                </td>
                <td>
                  {v.role === "manufacturer+purchasing" && (
                    <div className="tag-row">
                      <span className="pill pill-violet">Manufacturer</span>
                      <span className="pill pill-cold">Purchasing</span>
                    </div>
                  )}
                  {v.role === "manufacturer_only" && <span className="pill pill-violet">Manufacturer only</span>}
                  {v.role === "purchasing_only" && <span className="pill pill-cold">Purchasing only</span>}
                  {v.role === "expense" && <span className="pill pill-neutral">Expense</span>}
                  {v.note && <div className="cell-sub" style={{ marginTop: 4, fontStyle: "italic" }}>{v.note}</div>}
                </td>
                <td className="col-muted">{v.categoryHint}</td>
                <td className="col-muted">{v.broker}</td>
                <td>
                  {v.divisions.length === 0 ? (
                    <span className="col-muted">—</span>
                  ) : v.divisions.length === 5 ? (
                    <span className="pill pill-neutral">All 5</span>
                  ) : (
                    <div className="tag-row">
                      {v.divisions.map(d => <span key={d} className="pill pill-neutral" style={{ fontSize: 10 }}>{d}</span>)}
                    </div>
                  )}
                </td>
                <td className="col-num col-mono">{v.activeItems || "—"}</td>
                <td>
                  <span className={"pill " + (v.status === "active" ? "pill-green" : "pill-red")}>
                    <span className="dot" />
                    {v.status === "active" ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="col-mono col-muted">{v.lastPO}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="empty">No vendors match the current filter.</div>}
      </div>

      <div style={{ marginTop: 16, fontSize: 11, color: "var(--muted)", fontFamily: "var(--mono)", display: "flex", justifyContent: "space-between" }}>
        <span>Showing {filtered.length} of {ACTIVE_VENDORS.length}</span>
        <span>Single master · scoped views: AP · Marketing · Rebate · Procurement</span>
      </div>
    </div>
  );
}

window.ActiveVendors = ActiveVendors;
