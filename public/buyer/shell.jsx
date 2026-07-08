/* Shell: Sidebar, Topbar (search + warehouse filter) → window */
(function () {
  const { useState, useRef, useEffect } = React;
  const Icon = window.Icon;

  const NAV = [
    { id: "home", label: "Command Center", icon: "grid" },
    { id: "catalog", label: "Buying Analysis", icon: "chart" },
    { id: "po", label: "Purchase Orders", icon: "cart", badgeFn: () => window.DATA.ALL_POS.filter((p) => ["Draft","Submitted","Confirmed","In transit","Receiving"].includes(p.status)).length },
    // Pricing Alerts — moved to the Category Manager; hidden here (restore to re-enable)
    // { id: "price", label: "Pricing Alerts", icon: "tag", badgeFn: () => window.DATA.PRICE_CHANGES.length + (window.DATA.PENDING_PRICE_CHANGES || []).length },
    { id: "transfer", label: "Transfers", icon: "swap" },
    { id: "analytics", label: "Margin & Analytics", icon: "chart" },
  ];

  function Sidebar({ view, setView }) {
    return (
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">P</div>
          <div>
            <div className="brand-name">Pallet</div>
            <div className="brand-sub">Buyer Workspace</div>
          </div>
        </div>

        <div className="nav-label">Workspace</div>
        {NAV.slice(0, 4).map((n) => {
          const b = n.badgeFn ? n.badgeFn() : null;
          return (
            <button key={n.id} className={"nav-item" + (view === n.id ? " active" : "")} onClick={() => setView(n.id)}>
              <Icon name={n.icon} className="ico" />
              <span>{n.label}</span>
              {b ? <window.Pill kind={view === n.id ? "info" : "neutral"}>{b}</window.Pill> : null}
            </button>
          );
        })}

        <div className="nav-label">Reference</div>
        {NAV.slice(4).map((n) => (
          <button key={n.id} className={"nav-item" + (view === n.id ? " active" : "")} onClick={() => setView(n.id)}>
            <Icon name={n.icon} className="ico" />
            <span>{n.label}</span>
          </button>
        ))}

        <div className="nav-spacer" />
        <div className="sidebar-foot">
          <div className="user-chip clickable">
            <div className="avatar">JS</div>
            <div style={{ minWidth: 0 }}>
              <div className="user-name">John Smith</div>
              <div className="user-role">Sr. Buyer · Beverages & Snacks</div>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // ---- Warehouse dropdown ----
  function WarehouseFilter({ wh, setWh }) {
    const [open, setOpen] = useState(false);
    const ref = useRef();
    useEffect(() => {
      const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
      document.addEventListener("mousedown", h);
      return () => document.removeEventListener("mousedown", h);
    }, []);
    const WHS = window.DATA.WAREHOUSES;
    const label = wh === "ALL" ? "All divisions" : WHS.find((w) => w.id === wh).code;
    return (
      <div style={{ position: "relative" }} ref={ref}>
        <button className="wh-select" onClick={() => setOpen(!open)}>
          <span className="wh-dot" />
          <span>{label}</span>
          <Icon name="chevDown" size={15} style={{ color: "var(--faint)" }} />
        </button>
        {open && (
          <div className="cmd-results" style={{ width: 280, left: "auto", right: 0 }}>
            <div className={"cmd-row clickable" + (wh === "ALL" ? " active" : "")} onClick={() => { setWh("ALL"); setOpen(false); }}>
              <span className="wh-dot" style={{ width: 9, height: 9 }} />
              <div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>All divisions</div><div className="cell-sub">Network-wide view · {WHS.length} divisions</div></div>
              {wh === "ALL" && <Icon name="check" size={16} style={{ color: "var(--accent)" }} />}
            </div>
            {WHS.map((w, i) => (
              <div key={w.id} className={"cmd-row clickable" + (wh === w.id ? " active" : "")} onClick={() => { setWh(w.id); setOpen(false); }}>
                <span className="tag mono">{w.short}</span>
                <div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>{w.code}</div><div className="cell-sub">{window.DATA.PRODUCTS.filter((p) => window.DATA.fn.dos(p, w.id) <= 10).length} SKUs at risk</div></div>
                {wh === w.id && <Icon name="check" size={16} style={{ color: "var(--accent)" }} />}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ---- Global manufacturer/product search ----
  function SearchBox({ onPickVendor }) {
    const [q, setQ] = useState("");
    const [focus, setFocus] = useState(false);
    const ref = useRef();
    useEffect(() => {
      const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setFocus(false); };
      document.addEventListener("mousedown", h);
      return () => document.removeEventListener("mousedown", h);
    }, []);
    const vendors = Object.values(window.DATA.VENDORS);
    const ql = q.toLowerCase();
    const matches = q ? vendors.filter((v) => v.name.toLowerCase().includes(ql)) : vendors;
    // count at-risk products per vendor (network)
    const riskCount = (vid) => window.DATA.PRODUCTS.filter((p) => p.vendor === vid && window.DATA.fn.dos(p, "ALL") <= 10).length;

    return (
      <div style={{ position: "relative", width: 360 }} ref={ref}>
        <label className="search" style={{ width: "100%" }}>
          <Icon name="search" size={17} />
          <input
            placeholder="Search manufacturer or product…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => setFocus(true)}
          />
          {!q && <span className="kbd">⌘K</span>}
        </label>
        {focus && (
          <div className="cmd-results">
            <div style={{ padding: "9px 14px 4px", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: "var(--muted)" }}>
              Manufacturers
            </div>
            {matches.slice(0, 6).map((v) => {
              const rc = riskCount(v.id);
              return (
                <div key={v.id} className="cmd-row clickable" onClick={() => { onPickVendor(v.id); setFocus(false); setQ(""); }}>
                  <window.VendorChip vendor={v} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{v.name}</div>
                    <div className="cell-sub">{window.DATA.PRODUCTS.filter((p) => p.vendor === v.id).length} active SKUs · {v.lead}-day lead</div>
                  </div>
                  {rc > 0 ? <window.Pill kind="danger" dot>{rc} at risk</window.Pill> : <window.Pill kind="good">Healthy</window.Pill>}
                </div>
              );
            })}
            {matches.length === 0 && <div className="cmd-row muted">No manufacturers match “{q}”.</div>}
          </div>
        )}
      </div>
    );
  }

  function Topbar({ title, date, wh, setWh, onPickVendor }) {
    return (
      <header className="topbar">
        <div>
          <div className="page-title">{title}</div>
        </div>
        <div style={{ marginLeft: 6 }} className="page-date">{date}</div>
        <div className="topbar-spacer" />
        <SearchBox onPickVendor={onPickVendor} />
        <WarehouseFilter wh={wh} setWh={setWh} />
        <button className="icon-btn"><Icon name="bell" size={18} /><span className="dot" /></button>
        <button className="icon-btn"><Icon name="settings" size={18} /></button>
      </header>
    );
  }

  Object.assign(window, { Sidebar, Topbar });
})();
