// === Active Products — catalog view, grouped by manufacturer ===

function Products({ openVendor }) {
  const { PRODUCTS, SCORECARDS, PRODUCT_CATEGORIES, PRODUCT_TINTS, DIVISIONS } = window.NCD;
  const [mfg, setMfg] = React.useState("all");
  const [cat, setCat] = React.useState("all");
  const [groupBy, setGroupBy] = React.useState("mfg");
  const [q, setQ] = React.useState("");
  const [selected, setSelected] = React.useState(null);

  const mfgKeys = Array.from(new Set(PRODUCTS.map(p => p.mfgKey)));
  const mfgList = mfgKeys.map(k => {
    const sc = SCORECARDS[k];
    const short = sc?.dba || (sc?.name && sc.name.length > 14 ? sc.name.replace(/( Inc| LLC| Corp| Confectionery| Company| USA Inc)$/, "") : sc?.name) || k;
    return { key: k, name: short, count: PRODUCTS.filter(p => p.mfgKey === k).length };
  });

  const filtered = PRODUCTS.filter(p => {
    if (mfg !== "all" && p.mfgKey !== mfg) return false;
    if (cat !== "all" && p.cat !== cat) return false;
    if (q) {
      const s = (p.name + " " + p.brand + " " + p.id + " " + p.upc).toLowerCase();
      if (!s.includes(q.toLowerCase())) return false;
    }
    return true;
  });

  const totalActive = PRODUCTS.length;
  const groups = {};
  if (groupBy === "mfg") {
    for (const p of filtered) (groups[p.mfgKey] ||= []).push(p);
  } else {
    groups["__all__"] = filtered;
  }
  const groupKeys = Object.keys(groups);

  return (
    <div className="page" data-screen-label="03b Active Products">
      <div className="page-header">
        <div>
          <h1 className="page-title">Active products</h1>
          <div className="page-sub">
            Every item NCD purchases from active vendors. Grouped by manufacturer of record. Margin computed off case cost ÷ pack and last-published SRP.
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost"><I.ExtLink /> Export catalog</button>
          <button className="btn"><I.Plus /> New item</button>
        </div>
      </div>

      <div className="table-toolbar">
        <button className={"filter-chip" + (mfg === "all" ? " active" : "")} onClick={() => setMfg("all")}>
          All manufacturers <span className="num">{totalActive}</span>
        </button>
        {mfgList.map(m => (
          <button key={m.key} className={"filter-chip" + (mfg === m.key ? " active" : "")} onClick={() => setMfg(m.key)}>
            {m.name} <span className="num">{m.count}</span>
          </button>
        ))}
        <div className="toolbar-divider" />
        <span style={{ color: "var(--muted)", fontSize: 12 }}>Category:</span>
        <select className="inline" value={cat} onChange={e => setCat(e.target.value)}>
          <option value="all">All</option>
          {PRODUCT_CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
        </select>
        <div className="toolbar-divider" />
        <span style={{ color: "var(--muted)", fontSize: 12 }}>Group:</span>
        <button className={"filter-chip" + (groupBy === "mfg" ? " active" : "")} onClick={() => setGroupBy("mfg")}>By manufacturer</button>
        <button className={"filter-chip" + (groupBy === "flat" ? " active" : "")} onClick={() => setGroupBy("flat")}>Flat</button>
        <div style={{ flex: 1 }} />
        <div className="topbar-search" style={{ width: 240 }}>
          <I.Search />
          <input placeholder="Search name, brand, UPC, SKU…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="table-wrap with-toolbar"><div className="empty">No products match the current filter.</div></div>
      ) : (
        <div className="prod-stack">
          {groupKeys.map(k => {
            const items = groups[k];
            const sc = k !== "__all__" ? SCORECARDS[k] : null;
            return <ProductGroup key={k} items={items} mfg={sc} divisions={DIVISIONS} tints={PRODUCT_TINTS} openVendor={openVendor} onOpenProduct={setSelected} />;
          })}
        </div>
      )}

      {React.createElement(window.ProductDrawer, { product: selected, onClose: () => setSelected(null) })}

      <div style={{ marginTop: 16, fontSize: 11, color: "var(--muted)", fontFamily: "var(--mono)", display: "flex", justifyContent: "space-between" }}>
        <span>Showing {filtered.length} of {totalActive} items</span>
        <span>Catalog feeds PIM · Pricing · Marketing pull lists</span>
      </div>
    </div>
  );
}

function ProductGroup({ items, mfg, divisions, tints, openVendor, onOpenProduct }) {
  const totalCost = items.reduce((s, p) => s + p.costPerCase * p.caseUnits, 0);
  const avgMargin = items.reduce((s, p) => s + (p.srp - p.costPerCase / p.caseUnits) / p.srp, 0) / items.length;

  return (
    <div className="prod-group">
      {mfg && (
        <div className="prod-group-head">
          <div className="prod-mfg-mark" style={{ background: "var(--ink)", color: "var(--bg)" }}>{(mfg.dba || mfg.name).slice(0, 2).toUpperCase()}</div>
          <div className="prod-group-meta">
            <div className="prod-group-name">
              {mfg.name}
              {mfg.dba && mfg.dba !== mfg.name && <span className="prod-group-dba"> · {mfg.dba}</span>}
            </div>
            <div className="prod-group-sub">
              <span className="mono" style={{ color: "var(--muted-2)" }}>{mfg.id}</span>
              <span>·</span><span>{mfg.role}</span>
              {mfg.broker && <><span>·</span><span>Broker: {mfg.broker}</span></>}
              <span>·</span><span>CM {mfg.cm}</span>
            </div>
          </div>
          <div className="prod-group-stats">
            <div className="prod-group-stat"><div className="lbl">Items</div><div className="val">{items.length}</div></div>
            <div className="prod-group-stat"><div className="lbl">Avg margin</div><div className="val">{Math.round(avgMargin * 100)}%</div></div>
            <div className="prod-group-stat"><div className="lbl">Catalog cost</div><div className="val">${(totalCost).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div></div>
            <button className="btn btn-sm" onClick={() => openVendor && openVendor({ ...mfg, isActive: true, legalName: mfg.name })}>Open vendor <I.Arrow size={12} /></button>
          </div>
        </div>
      )}

      <div className="table-wrap" style={{ borderTopLeftRadius: mfg ? 0 : "var(--rad)", borderTopRightRadius: mfg ? 0 : "var(--rad)" }}>
        <table className="table prod-table">
          <thead>
            <tr>
              <th style={{ width: 56 }}></th>
              <th>Product</th><th>SKU / UPC</th><th>Category</th><th>Pack</th>
              <th className="col-num">Case cost</th><th className="col-num">Unit cost</th><th className="col-num">SRP</th><th className="col-num">Margin</th>
              <th>Divisions</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map(p => {
              const unitCost = p.costPerCase / p.caseUnits;
              const margin = (p.srp - unitCost) / p.srp;
              const tint = tints[p.tint] || tints.cocoa;
              return (
                <tr key={p.id} onClick={() => onOpenProduct(p)} className="prod-row-clickable">
                  <td>
                    <div className="prod-thumb" style={{ background: tint.bg, color: tint.ink }}>{p.thumbCode}</div>
                  </td>
                  <td>
                    <div className="cell-primary">{p.name}</div>
                    <div className="cell-sub">
                      <span style={{ color: "var(--ink-2)" }}>{p.brand}</span>
                      <span style={{ color: "var(--muted-2)" }}> · {p.size}</span>
                    </div>
                  </td>
                  <td>
                    <div className="mono" style={{ fontSize: 11.5, color: "var(--ink-2)" }}>{p.id}</div>
                    <div className="mono" style={{ fontSize: 10.5, color: "var(--muted)" }}>{p.upc}</div>
                  </td>
                  <td>
                    <div style={{ color: "var(--ink-2)" }}>{p.categoryLabel}</div>
                    <div className="cell-sub">{p.subcategory}</div>
                  </td>
                  <td className="col-mono" style={{ fontSize: 11.5 }}>{p.caseUnits} / cs</td>
                  <td className="col-num col-mono">${p.costPerCase.toFixed(2)}</td>
                  <td className="col-num col-mono" style={{ color: "var(--muted)" }}>${unitCost.toFixed(3)}</td>
                  <td className="col-num col-mono">${p.srp.toFixed(2)}</td>
                  <td className="col-num"><MarginPill value={margin} /></td>
                  <td><DivisionDots all={divisions} stocked={p.divisions} /></td>
                  <td>
                    <span className={"pill " + (p.status === "active" ? "pill-green" : "pill-red")}>
                      <span className="dot" />{p.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MarginPill({ value }) {
  const pct = Math.round(value * 100);
  let tone = "ok";
  if (pct < 20) tone = "low";
  else if (pct < 35) tone = "mid";
  return <span className={"prod-margin prod-margin-" + tone}>{pct}%</span>;
}

function DivisionDots({ all, stocked }) {
  return (
    <div className="prod-divs">
      {all.map(d => (
        <span key={d} className={"prod-div-dot" + (stocked.includes(d) ? " on" : "")} title={d + (stocked.includes(d) ? " · stocked" : " · not stocked")}>
          {d.slice(0, 1)}
        </span>
      ))}
    </div>
  );
}

window.Products = Products;
