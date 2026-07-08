// PIM — Product Information Master across every vendor and customer
const { useState: useStatePIM, useMemo: useMemoPIM, useEffect: useEffectPIM } = React;

// Extra "fully set up" SKUs so PIM feels like the whole catalog, not just
// the current Halcyon approval batch.
const PIM_EXTRA = [
  { id: "00028400090728", vendorSku: "FRLY-D-2204", desc: "Doritos Nacho Cheese 2.75oz",      brand: "Doritos",   vendor: "Frito-Lay North America",   pack: "64/2.75oz", caseCost: "$62.40", unitCost: "$0.975", category: "Salty Snacks",  tempZone: "Dry",          status: "active",  divisions: ["Polep","HLA","Century","Colonial","Allen"] },
  { id: "00028400433303", vendorSku: "FRLY-C-3401", desc: "Cheetos Flamin' Hot 3.25oz",       brand: "Cheetos",   vendor: "Frito-Lay North America",   pack: "60/3.25oz", caseCost: "$58.20", unitCost: "$0.970", category: "Salty Snacks",  tempZone: "Dry",          status: "active",  divisions: ["Polep","HLA","Century","Colonial","Allen"] },
  { id: "00034000002405", vendorSku: "HSY-RE-1010", desc: "Reese's PB Cups King Size 2.8oz",  brand: "Reese's",   vendor: "The Hershey Company",       pack: "24/2.8oz",  caseCost: "$27.60", unitCost: "$1.150", category: "Candy",         tempZone: "Dry",          status: "active",  divisions: ["Polep","HLA","Century","Colonial","Allen"] },
  { id: "00034000130108", vendorSku: "HSY-IB-2204", desc: "Ice Breakers Mints Wintergreen 1.5oz", brand: "Ice Breakers", vendor: "The Hershey Company", pack: "8/1.5oz",   caseCost: "$21.44", unitCost: "$2.680", category: "Candy",         tempZone: "Dry",          status: "active",  divisions: ["Polep","HLA","Century","Colonial","Allen"] },
  { id: "00028200005243", vendorSku: "ALT-MG-1001", desc: "Marlboro Gold King Carton",        brand: "Marlboro",  vendor: "Altria Group Distribution", pack: "12/carton", caseCost: "$101.28",unitCost: "$8.440", category: "Tobacco",       tempZone: "Dry",          status: "active",  divisions: ["Polep","HLA","Century","Colonial","Allen"] },
  { id: "00028200001146", vendorSku: "ALT-MR-1002", desc: "Marlboro Red King Carton",         brand: "Marlboro",  vendor: "Altria Group Distribution", pack: "12/carton", caseCost: "$101.28",unitCost: "$8.440", category: "Tobacco",       tempZone: "Dry",          status: "active",  divisions: ["Polep","HLA","Century","Colonial","Allen"] },
  { id: "00070847811169", vendorSku: "MNST-E-1601", desc: "Monster Energy 16oz",              brand: "Monster",   vendor: "Monster Energy Co.",        pack: "24/16oz",   caseCost: "$35.28", unitCost: "$1.470", category: "Beverages",     tempZone: "Refrigerated", status: "active",  divisions: ["Polep","Century","Allen"] },
  { id: "00070847021094", vendorSku: "MNST-U-1602", desc: "Monster Ultra Zero 16oz",          brand: "Monster",   vendor: "Monster Energy Co.",        pack: "24/16oz",   caseCost: "$35.28", unitCost: "$1.470", category: "Beverages",     tempZone: "Refrigerated", status: "active",  divisions: ["Polep","Century","Allen"] },
  { id: "00078000082401", vendorSku: "KDP-DP-2001", desc: "Dr Pepper 20oz",                   brand: "Dr Pepper", vendor: "Keurig Dr Pepper Inc.",     pack: "24/20oz",   caseCost: "$25.68", unitCost: "$1.070", category: "Beverages",     tempZone: "Dry",          status: "active",  divisions: ["Polep","HLA","Colonial"] },
  { id: "00744522109912", vendorSku: "BPD-MLK-220", desc: "Bluepeak Whole Milk Half-Gallon",  brand: "Bluepeak",  vendor: "Bluepeak Dairy",            pack: "9/64oz",    caseCost: "$22.41", unitCost: "$2.490", category: "Dairy",         tempZone: "Refrigerated", status: "active",  divisions: ["Colonial"] },
  { id: "00744522110017", vendorSku: "BPD-YGT-301", desc: "Bluepeak Greek Yogurt Vanilla 32oz", brand: "Bluepeak", vendor: "Bluepeak Dairy",            pack: "6/32oz",    caseCost: "$18.66", unitCost: "$3.110", category: "Dairy",         tempZone: "Refrigerated", status: "active",  divisions: ["Colonial"] }
];

function PIM({ items, onOpenItem, onBack }) {
  const [tab, setTab] = useStatePIM("all"); // all | active | pending
  const [search, setSearch] = useStatePIM("");
  const [vendorFilter, setVendorFilter] = useStatePIM("all");
  const [category, setCategory] = useStatePIM("all");

  // ---- Item scorecards (top of page) ----
  const SCORECARDS = [
    {
      desc: "Doritos Nacho Cheese 2.75oz", id: "00028400090728", brand: "Doritos", vendor: "Frito-Lay",
      severity: "critical", topic: "Losing share · units ↓17% in 8 wks",
      kpis: [
        { label: "Weekly velocity", value: "312 cs",  delta: "–17%",  trend: "down" },
        { label: "Margin",          value: "38%",     delta: "top Q",   trend: "flat" },
        { label: "Returns",         value: "0.4%",    delta: "·",       trend: "flat" }
      ],
      recommendation: "Recommend –4% customer-price — modeled +21% velocity",
      action: "Review pricing"
    },
    {
      desc: "Monster Energy 16oz", id: "00070847811169", brand: "Monster", vendor: "Monster Beverage",
      severity: "warning", topic: "Elasticity warning · 60d after price raise",
      kpis: [
        { label: "Weekly velocity", value: "218 cs", delta: "–12%",   trend: "down" },
        { label: "Last raise",      value: "+5.8%",  delta: "60d ago", trend: "flat" },
        { label: "Elasticity",      value: "−2.1×",  delta: "vs −0.9×",trend: "down" }
      ],
      recommendation: "Roll back ~3.5% — recovers ~75% of lost units in 4 wks",
      action: "Apply rollback"
    },
    {
      desc: "Bluepeak Whole Milk Half-Gallon", id: "00744522109912", brand: "Bluepeak", vendor: "Bluepeak Dairy",
      severity: "critical", topic: "Return rate spike · cold chain",
      kpis: [
        { label: "Returns",      value: "4.8%",  delta: "+3.1pt", trend: "down" },
        { label: "Weekly",       value: "284 cs", delta: "+2%",    trend: "up" },
        { label: "Complaints",   value: "23",    delta: "+18",    trend: "down" }
      ],
      recommendation: "Audit reefer temps at COL-01 receiving — last 30d",
      action: "Open ticket"
    },
    {
      desc: "Marlboro Black Menthol King", id: "028200145017", brand: "Marlboro", vendor: "Altria",
      severity: "info", topic: "Price unchanged 12 mo · category +20%",
      kpis: [
        { label: "Weekly",        value: "96 cs", delta: "–3%",   trend: "down" },
        { label: "Margin",        value: "6.1%", delta: "–4.2pt", trend: "down" },
        { label: "Cat. parity",   value: "→20%",  delta: "gap",    trend: "down" }
      ],
      recommendation: "Recommend +10% customer-price — still below category band",
      action: "Review pricing"
    },
    {
      desc: "Halcyon Garden Veggie Spring Roll 16ct", id: "00811548002411", brand: "Halcyon", vendor: "Halcyon Frozen Foods",
      severity: "positive", topic: "Launch ramping · above forecast",
      kpis: [
        { label: "Weekly",   value: "84 cs",  delta: "+38%", trend: "up" },
        { label: "Repeat",   value: "62%",    delta: "+12pt",trend: "up" },
        { label: "Margin",   value: "31%",    delta: "hi-Q", trend: "up" }
      ],
      recommendation: "Pull HLA + Century into slot — vendor min met at 3 DCs",
      action: "Expand assortment"
    },
    {
      desc: "Ice Breakers Mints Wintergreen 1.5oz", id: "00034000130108", brand: "Ice Breakers", vendor: "Hershey",
      severity: "warning", topic: "Slow mover · below reorder threshold",
      kpis: [
        { label: "Weekly",     value: "22 cs", delta: "–18%", trend: "down" },
        { label: "Days supply",value: "94d",   delta: "overstock", trend: "down" },
        { label: "Margin",     value: "19%",   delta: "low-Q", trend: "flat" }
      ],
      recommendation: "Reduce next PO by 40% — consider promo to clear",
      action: "Adjust PO"
    }
  ];
  const recCount = SCORECARDS.length;

  // Live products approved from the Vendor Partner portal (status=active) show
  // up here as the real catalog grows.
  const [liveActive, setLiveActive] = useStatePIM([]);
  useEffectPIM(() => {
    const load = () => fetch("/api/products?status=active").then(r => r.json()).then(setLiveActive).catch(() => {});
    load();
    const id = setInterval(load, 4000);
    return () => clearInterval(id);
  }, []);
  const liveMapped = useMemoPIM(() => liveActive.map(p => ({
    id: p.upc || String(p.id),
    vendorSku: "VP-" + p.id,
    desc: p.description,
    brand: p.brand || "—",
    vendor: p.vendor_name || "Vendor Partner",
    pack: p.pack || "—",
    caseCost: "$" + Number(p.unit_cost).toFixed(2),
    unitCost: "$" + Number(p.unit_cost).toFixed(2),
    category: p.category || "Uncategorized",
    tempZone: "Dry",
    status: "active",
    divisions: p.divisions || []
  })), [liveActive]);

  // Mark batch items as "pending"
  const fullCatalog = useMemoPIM(() => {
    const pendingItems = items.map(it => ({
      id: it.id,
      vendorSku: it.vendorSku,
      desc: it.desc,
      brand: it.brand,
      vendor: "Halcyon Frozen Foods",
      pack: it.pack,
      caseCost: it.caseCost,
      unitCost: it.unitCost,
      category: "Frozen",
      tempZone: "Frozen",
      status: "pending",
      divisions: it.division || []
    }));
    return [...PIM_EXTRA, ...liveMapped, ...pendingItems];
  }, [items, liveMapped]);

  const vendors    = useMemoPIM(() => [...new Set(fullCatalog.map(p => p.vendor))].sort(), [fullCatalog]);
  const categories = useMemoPIM(() => [...new Set(fullCatalog.map(p => p.category))].sort(), [fullCatalog]);

  const visible = useMemoPIM(() => fullCatalog.filter(p => {
    if (tab === "active"  && p.status !== "active")  return false;
    if (tab === "pending" && p.status !== "pending") return false;
    if (vendorFilter !== "all" && p.vendor !== vendorFilter) return false;
    if (category !== "all" && p.category !== category) return false;
    if (search) {
      const q = search.toLowerCase();
      return p.desc.toLowerCase().includes(q) ||
             p.id.includes(q) ||
             p.vendorSku.toLowerCase().includes(q) ||
             p.brand.toLowerCase().includes(q);
    }
    return true;
  }), [fullCatalog, tab, vendorFilter, category, search]);

  const counts = {
    all:       fullCatalog.length,
    active:    fullCatalog.filter(p => p.status === "active").length,
    pending:   fullCatalog.filter(p => p.status === "pending").length,
    attention: SCORECARDS.length
  };

  // Severity styling + quick lookup of flagged SKUs by id.
  const SEV = { critical: { cls: "rose", Icon: I.Warn }, warning: { cls: "amber", Icon: I.Clock }, positive: { cls: "green", Icon: I.Star }, info: { cls: "blue", Icon: I.Bulb } };
  const attnById = {}; SCORECARDS.forEach(s => { attnById[s.id] = s; });

  // Group by vendor for display
  const grouped = useMemoPIM(() => {
    const map = new Map();
    visible.forEach(p => {
      if (!map.has(p.vendor)) map.set(p.vendor, []);
      map.get(p.vendor).push(p);
    });
    return [...map.entries()].map(([vendor, items]) => ({ vendor, items }));
  }, [visible]);

  return (
    <div className="page">
      <div className="crumbs">
        <a onClick={onBack}>Dashboard</a>
        <span className="sep">/</span>
        <span className="current">PIM</span>
      </div>

      <div className="page-header">
        <div>
          <div className="page-title">PIM — Product Information Master</div>
          <div className="page-subtitle">
            Every SKU across every vendor and customer · single source of truth for item data
          </div>
        </div>
        <div className="page-header-spacer"/>
        <div className="page-header-actions">
          <button className="btn"><I.Download size={13}/> Export catalog</button>
          <button className="btn btn-primary"><I.Plus size={13}/> Add SKU</button>
        </div>
      </div>

      <div className="stats" style={{gridTemplateColumns: "repeat(4, 1fr)", marginBottom: 16, marginTop: 16}}>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon green"><I.Items size={14}/></div>
            Total SKUs
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{counts.all}</div>
        </div>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon teal"><I.CheckCircle size={14}/></div>
            Active SKUs
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{counts.active}</div>
        </div>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon amber"><I.Clock size={14}/></div>
            Pending approval
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{counts.pending}</div>
        </div>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon blue"><I.Vendor size={14}/></div>
            Vendors carrying SKUs
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{vendors.length}</div>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search">
            <I.Search size={13}/>
            <input
              type="text"
              placeholder="Search UPC, SKU, description, brand…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div style={{display: "flex", gap: 4, padding: 2, background: "#F4F4F5", borderRadius: 8}}>
            {[
              ["all",       "All",                counts.all],
              ["attention", "Requires attention", counts.attention],
              ["active",    "Active",             counts.active],
              ["pending",   "Pending",            counts.pending]
            ].map(([k, label, n]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                style={{
                  padding: "5px 10px", borderRadius: 6, border: 0,
                  background: tab === k ? "#fff" : "transparent",
                  fontWeight: tab === k ? 600 : 500, fontSize: 12,
                  color: tab === k ? "var(--text)" : "var(--text-3)",
                  boxShadow: tab === k ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
                  cursor: "pointer"
                }}>
                {label} <span style={{color: "var(--text-4)"}}>· {n}</span>
              </button>
            ))}
          </div>
          <div className="spacer"/>
          <select className="select" value={vendorFilter} onChange={e => setVendorFilter(e.target.value)}>
            <option value="all">All vendors</option>
            {vendors.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
          <select className="select" value={category} onChange={e => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button className="btn"><I.Filter size={13}/> Filters</button>
        </div>

        {tab === "attention" ? (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr><th>Item</th><th>Brand · Vendor</th><th>Issue</th><th>Recommended action</th><th></th></tr>
              </thead>
              <tbody>
                {SCORECARDS.map((s, i) => {
                  const sev = SEV[s.severity] || SEV.info;
                  return (
                    <tr key={i} className="clickable" onClick={() => onOpenItem && onOpenItem(s.id)}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div className="thumb"/>
                          <div style={{ minWidth: 0 }}>
                            <div className="row-name" style={{ whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden", maxWidth: 260 }}>{s.desc}</div>
                            <div className="row-meta">{s.id}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: 12 }}>{s.brand} · {s.vendor}</td>
                      <td><span className={"pill " + sev.cls}><sev.Icon size={10}/> {s.topic}</span></td>
                      <td style={{ fontSize: 12, color: "var(--text-2)", maxWidth: 360 }}>{s.recommendation}</td>
                      <td><button className="btn btn-sm btn-primary" onClick={(e) => { e.stopPropagation(); onOpenItem && onOpenItem(s.id); }}>{s.action} <I.ChevronRight size={12}/></button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : visible.length === 0 ? (
          <div style={{textAlign: "center", padding: 40, color: "var(--text-3)"}}>No SKUs match these filters.</div>
        ) : grouped.map(g => (
          <div key={g.vendor}>
            <div className="subhead">
              <I.Vendor size={12}/>
              {g.vendor}
              <span className="count">· {g.items.length} SKU{g.items.length === 1 ? "" : "s"}</span>
              <div className="spacer"/>
              <button className="btn btn-sm">View vendor</button>
            </div>
            <div className="table-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>UPC / GTIN</th>
                    <th>Brand</th>
                    <th>Category</th>
                    <th>Temp zone</th>
                    <th>Pack</th>
                    <th className="num">Case cost</th>
                    <th className="num">Unit</th>
                    <th>Customers</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {g.items.map(p => (
                    <tr key={p.id + p.vendorSku}
                        className={p.status === "pending" ? "clickable" : "clickable"}
                        onClick={() => p.status === "pending" && onOpenItem && onOpenItem(p.id)}>
                      <td>
                        <div style={{display: "flex", alignItems: "center", gap: 10}}>
                          <div className="thumb"/>
                          <div style={{minWidth: 0}}>
                            <div className="row-name" style={{whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden", maxWidth: 260, display: "flex", alignItems: "center", gap: 6}}>
                              {p.desc}
                              {attnById[p.id] && (() => { const sev = SEV[attnById[p.id].severity] || SEV.info; return <span className={"pill " + sev.cls} style={{ fontSize: 9.5 }} title={attnById[p.id].topic}><sev.Icon size={9}/></span>; })()}
                            </div>
                            <div className="row-meta">{p.vendorSku}</div>
                          </div>
                        </div>
                      </td>
                      <td className="row-id">{p.id}</td>
                      <td>{p.brand}</td>
                      <td>{p.category}</td>
                      <td>
                        <span className={"pill " + (p.tempZone === "Frozen" ? "blue" : p.tempZone === "Refrigerated" ? "violet" : "gray")}>
                          {p.tempZone}
                        </span>
                      </td>
                      <td>{p.pack}</td>
                      <td className="num">{p.caseCost}</td>
                      <td className="num">{p.unitCost}</td>
                      <td>
                        <div style={{display: "flex", gap: 4, flexWrap: "wrap"}}>
                          {p.divisions.slice(0, 3).map(d => <span key={d} className="pill gray">{d}</span>)}
                          {p.divisions.length > 3 && <span className="pill gray">+{p.divisions.length - 3}</span>}
                        </div>
                      </td>
                      <td>
                        {p.status === "active"
                          ? <span className="pill green"><I.Check size={10}/> Active</span>
                          : <span className="pill amber"><I.Clock size={10}/> Pending</span>}
                      </td>
                      <td>
                        <button className="btn btn-sm">
                          Open <I.ChevronRight size={12}/>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

        <div style={{display: "flex", alignItems: "center", padding: "10px 14px", borderTop: "1px solid var(--border-soft)", fontSize: 12, color: "var(--text-3)"}}>
          {tab === "attention"
            ? <>Showing <b style={{color: "var(--text)", margin: "0 4px"}}>{counts.attention}</b> flagged SKUs</>
            : <>Showing <b style={{color: "var(--text)", margin: "0 4px"}}>{visible.length}</b> of {fullCatalog.length} SKUs across {grouped.length} vendor{grouped.length === 1 ? "" : "s"}</>}
        </div>
      </div>
    </div>
  );
}

window.PIM = PIM;
