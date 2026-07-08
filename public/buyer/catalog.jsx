/* Catalog + Analytics → window.Catalog, window.Analytics
   Catalog is a buying surface: same columns as the PO Builder, but spans
   every manufacturer. Select rows (or auto-fill) and the sticky bar groups
   selections by vendor and routes each group into a draft PO. */
(function () {
  const { useState, useMemo } = React;
  const Icon = window.Icon;
  const { money, money2, kmoney, pct, fmtDate } = window.fmt;
  const D = () => window.DATA;

  /* -------------------- manufacturer combo (unchanged) -------------------- */
  function ManufacturerCombo({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState("");
    const ref = React.useRef();
    React.useEffect(() => {
      const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
      document.addEventListener("mousedown", h);
      return () => document.removeEventListener("mousedown", h);
    }, []);
    const vendors = Object.values(D().VENDORS);
    const ql = q.toLowerCase();
    const matches = q ? vendors.filter((v) => v.name.toLowerCase().includes(ql)) : vendors;
    const selected = value === "all" ? null : D().VENDORS[value];
    return (
      <div ref={ref} style={{ position: "relative", flex: 1, maxWidth: 460 }}>
        <button className="wh-select" style={{ width: "100%", height: 44, justifyContent: "flex-start", gap: 12 }} onClick={() => setOpen(!open)}>
          {selected ? <window.VendorChip vendor={selected} size={26} /> : <span className="kpi-accent" style={{ background: "var(--line-2)", color: "var(--muted)", width: 26, height: 26 }}><Icon name="store" size={14} /></span>}
          <div style={{ flex: 1, textAlign: "left", minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)" }}>{selected ? selected.name : "All manufacturers"}</div>
            <div className="cell-sub" style={{ fontSize: 11.5 }}>
              {selected
                ? `${D().PRODUCTS.filter((p) => p.vendor === selected.id).length} SKUs · ${selected.lead}-day lead · ${selected.terms}`
                : `${vendors.length} manufacturers · ${D().PRODUCTS.length} active SKUs`}
            </div>
          </div>
          <Icon name="chevDown" size={15} style={{ color: "var(--faint)" }} />
        </button>
        {open && (
          <div className="cmd-results" style={{ top: 50, maxHeight: 380, overflowY: "auto" }}>
            <div style={{ padding: 10, borderBottom: "1px solid var(--line-2)", position: "sticky", top: 0, background: "var(--surface)", zIndex: 1 }}>
              <label className="search" style={{ height: 32, width: "100%" }}>
                <Icon name="search" size={14} />
                <input autoFocus placeholder="Search manufacturers…" value={q} onChange={(e) => setQ(e.target.value)} />
              </label>
            </div>
            <div className={"cmd-row clickable" + (value === "all" ? " active" : "")} onClick={() => { onChange("all"); setOpen(false); setQ(""); }}>
              <span className="kpi-accent" style={{ background: "var(--line-2)", color: "var(--muted)", width: 30, height: 30 }}><Icon name="grid" size={15} /></span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>All manufacturers</div>
                <div className="cell-sub">Show every SKU across vendors</div>
              </div>
              {value === "all" && <Icon name="check" size={16} style={{ color: "var(--accent)" }} />}
            </div>
            {matches.map((v) => {
              const skus = D().PRODUCTS.filter((p) => p.vendor === v.id);
              const risk = skus.filter((p) => D().fn.dos(p, "ALL") <= 10).length;
              return (
                <div key={v.id} className={"cmd-row clickable" + (value === v.id ? " active" : "")} onClick={() => { onChange(v.id); setOpen(false); setQ(""); }}>
                  <window.VendorChip vendor={v} size={30} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{v.name}</div>
                    <div className="cell-sub">{skus.length} SKUs · {v.lead}-day lead</div>
                  </div>
                  {risk > 0 && <window.Pill kind="danger">{risk} at risk</window.Pill>}
                  {value === v.id && <Icon name="check" size={16} style={{ color: "var(--accent)" }} />}
                </div>
              );
            })}
            {matches.length === 0 && <div className="cmd-row muted">No manufacturers match “{q}”.</div>}
          </div>
        )}
      </div>
    );
  }

  /* ----------------------------- catalog row ------------------------------ */
  function CatalogRow({ p, wh, qty, setQty, expanded, toggle, showVendor }) {
    const { fn } = D();
    const on = fn.whSum(p.on, wh), po = fn.whSum(p.openPO, wh), co = fn.whSum(p.custOrd, wh);
    const avail = on - co;
    const dos = fn.dos(p, wh);
    const sugg = fn.suggestedCases(p, wh);
    const cpp = fn.casesPerPallet(p);
    const selected = qty > 0;
    const s7 = fn.whSum(p.s7, wh), s30 = fn.whSum(p.s30, wh), s90 = fn.whSum(p.s90, wh);
    const v = D().VENDORS[p.vendor];
    return (
      <>
        <tr className={selected ? "selected" : ""}>
          <td onClick={() => setQty(selected ? 0 : Math.max(sugg, p.tie))} className="clickable" title={selected ? "Deselect" : "Select & load suggested"}>
            <window.Chk on={selected} />
          </td>
          <td style={{ minWidth: 220 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <button className="btn-ghost btn btn-sm" style={{ width: 22, height: 22, padding: 0 }} onClick={() => toggle(p._id)}>
                <Icon name={expanded ? "chevDown" : "chevRight"} size={14} />
              </button>
              <div style={{ minWidth: 0 }}>
                <div className="cell-strong">{p.name}</div>
                <div className="cell-sub" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {showVendor && <window.VendorChip vendor={v} size={14} />}
                  <span>{p.cat}</span>
                </div>
              </div>
            </div>
          </td>
          <td className="num mono nowrap">{p.pack} ea<div className="cell-sub">per case</div></td>
          <td className="num mono nowrap">{p.tie}×{p.high}<div className="cell-sub">{cpp}/plt</div></td>
          <td className="num mono">{on}<div className="cell-sub">cases</div></td>
          <td className="num mono">{po > 0 ? <span className="accent-t">{po}</span> : <span className="muted">0</span>}</td>
          <td className="num mono">{co}</td>
          <td className="num"><window.HeatCell days={dos} /></td>
          <td className="num mono nowrap">{s7}<div className="cell-sub">{s30} / {s90}</div></td>
          <td className="num mono">{money2(p.lastCost)}</td>
          <td className="num mono cell-strong">{money2(p.curCost)}</td>
          <td className="num nowrap">
            {p.futureCost ? (
              <window.Pill kind="warn">{pct(((p.futureCost / p.curCost) - 1) * 100)} {fmtDate(p.futureDate)}</window.Pill>
            ) : <span className="muted">—</span>}
          </td>
          <td className="num mono cell-strong nowrap">{sugg} cs<div className="cell-sub">{(sugg / cpp).toFixed(1)} plt · {(sugg / p.tie).toFixed(0)} lyr</div></td>
          <td className="num"><window.Stepper value={qty} onChange={setQty} step={p.tie} /></td>
        </tr>
        {expanded && (
          <tr>
            <td></td>
            <td colSpan={13} style={{ background: "var(--surface-2)", padding: 0 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24, padding: "16px 18px" }}>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 8 }}>Identifiers & conversion</div>
                  <div className="kv"><span className="k">Each UPC</span><span className="v mono">{p.upcEach}</span></div>
                  <div className="kv"><span className="k">Case UPC (GTIN-14)</span><span className="v mono">{p.upcCase}</span></div>
                  <div className="kv"><span className="k">Each → Case</span><span className="v mono">{p.pack} ea / cs</span></div>
                  <div className="kv"><span className="k">Case → Layer (tie)</span><span className="v mono">{p.tie} cs / layer</span></div>
                  <div className="kv"><span className="k">Layer → Pallet (high)</span><span className="v mono">{p.high} layers ({fn.casesPerPallet(p)} cs)</span></div>
                </div>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 8 }}>Sales velocity (cases)</div>
                  <div className="kv"><span className="k">7-day</span><span className="v mono">{s7}</span></div>
                  <div className="kv"><span className="k">30-day</span><span className="v mono">{s30}</span></div>
                  <div className="kv"><span className="k">90-day</span><span className="v mono">{s90}</span></div>
                  <div className="kv"><span className="k">Weekly run-rate</span><span className="v mono">{fn.whSum(p.dmd, wh)} cs/wk</span></div>
                  <div style={{ marginTop: 6 }}><window.Trend vals={[p.s90/13, p.s90/12, p.s30*0.9/4.3, p.s30/4.3, p.s7*0.92, p.s7]} /></div>
                </div>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 8 }}>Position & margin</div>
                  <div className="kv"><span className="k">On-hand</span><span className="v mono">{on} cs</span></div>
                  <div className="kv"><span className="k">Open POs (in transit)</span><span className="v mono">{po} cs</span></div>
                  <div className="kv"><span className="k">Open customer orders</span><span className="v mono">{co} cs</span></div>
                  <div className="kv"><span className="k">Available to sell</span><span className="v mono good-t">{avail} cs</span></div>
                  <div className="kv"><span className="k">Margin / case</span><span className="v mono">{money2(p.sell - p.curCost)} ({(((p.sell - p.curCost) / p.sell) * 100).toFixed(1)}%)</span></div>
                </div>
              </div>
            </td>
          </tr>
        )}
      </>
    );
  }

  /* ------------------------------- catalog -------------------------------- */
  function Catalog({ wh, onOpenVendor }) {
    const [q, setQ] = useState("");
    const [vf, setVf] = useState("all");
    const [onlyRisk, setOnlyRisk] = useState(false);
    const [expanded, setExpanded] = useState([]);
    const [lines, setLines] = useState({}); // sku → qty (across any vendor)

    const toggle = (id) => setExpanded((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));

    const rows = D().PRODUCTS.filter((p) =>
      (vf === "all" || p.vendor === vf) &&
      (!q || p.name.toLowerCase().includes(q.toLowerCase()) || p.cat.toLowerCase().includes(q.toLowerCase()) || p.upcEach.includes(q)) &&
      (!onlyRisk || D().fn.dos(p, wh) <= 10)
    );

    const setQty = (sku, qty) => {
      setLines((prev) => {
        const next = { ...prev };
        if (qty <= 0) delete next[sku]; else next[sku] = qty;
        return next;
      });
    };

    const autoFillVisible = () => {
      setLines((prev) => {
        const next = { ...prev };
        rows.forEach((p) => {
          const s = D().fn.suggestedCases(p, wh);
          if (s > 0) next[p._id] = s;
        });
        return next;
      });
    };
    const clearAll = () => setLines({});

    // group selected lines by vendor for PO creation
    const groups = useMemo(() => {
      const g = {};
      Object.entries(lines).forEach(([sku, qty]) => {
        if (!qty) return;
        const p = D().PRODUCTS.find((x) => x._id === sku);
        if (!p) return;
        if (!g[p.vendor]) {
          g[p.vendor] = {
            vendor: D().VENDORS[p.vendor],
            lines: {},
            cases: 0, dollar: 0, pallets: 0, skus: 0,
          };
        }
        const grp = g[p.vendor];
        grp.lines[sku] = qty;
        grp.skus += 1;
        grp.cases += qty;
        grp.dollar += qty * p.curCost;
        grp.pallets += qty / (p.tie * p.high);
      });
      Object.values(g).forEach((grp) => {
        grp.pallets = Math.round(grp.pallets * 10) / 10;
        if (grp.vendor.minType === "truckload") {
          grp.met = grp.pallets >= grp.vendor.minPallets;
          grp.progress = Math.min(grp.pallets / grp.vendor.minPallets, 1);
        } else {
          grp.met = grp.dollar >= grp.vendor.minDollar;
          grp.progress = Math.min(grp.dollar / grp.vendor.minDollar, 1);
        }
      });
      return Object.values(g).sort((a, b) => b.dollar - a.dollar);
    }, [lines]);

    const totalSkus = Object.keys(lines).length;
    const totalCases = Object.values(lines).reduce((a, b) => a + b, 0);
    const totalDollar = groups.reduce((a, g) => a + g.dollar, 0);

    const openGroup = (grp) => onOpenVendor(grp.vendor.id, grp.lines);

    return (
      <div className="page">
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-.02em", marginBottom: 4 }}>Catalog</div>
        <div className="muted" style={{ fontSize: 14, marginBottom: "var(--gap)" }}>
          {D().PRODUCTS.length} active SKUs across {Object.keys(D().VENDORS).length} manufacturers. Select rows to build purchase orders.
        </div>

        {/* filters */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: "var(--gap)" }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: 7 }}>Manufacturer</div>
            <ManufacturerCombo value={vf} onChange={setVf} />
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 7 }}>Search</div>
            <label className="search" style={{ width: "100%", maxWidth: 460, height: 44 }}>
              <Icon name="search" size={17} />
              <input placeholder="Search name, category or UPC…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
          </div>
        </div>

        {/* toolbar */}
        <div className="section-head" style={{ marginBottom: 12 }}>
          <window.Pill kind="neutral">{rows.length} {rows.length === 1 ? "SKU" : "SKUs"}</window.Pill>
          {vf !== "all" && <button className="btn btn-sm btn-ghost" onClick={() => setVf("all")}>Clear manufacturer</button>}
          <div className="spacer" />
          <button className={"btn btn-sm" + (onlyRisk ? " btn-primary" : "")} onClick={() => setOnlyRisk(!onlyRisk)}>
            <Icon name="filter" size={14} />At-risk only
          </button>
          <button className="btn btn-sm" onClick={autoFillVisible}><Icon name="sparkle" size={14} />Auto-fill suggested</button>
          <button className="btn btn-sm btn-ghost" onClick={clearAll} disabled={totalSkus === 0}>Clear</button>
        </div>

        <div className="card">
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ width: 28 }}></th>
                  <th>Product</th>
                  <th className="num">Conv.</th>
                  <th className="num">Tie×High</th>
                  <th className="num">On-hand</th>
                  <th className="num">In transit</th>
                  <th className="num">Cust. ord</th>
                  <th className="num">Days</th>
                  <th className="num">7/30/90d</th>
                  <th className="num">Last</th>
                  <th className="num">Current</th>
                  <th className="num">Price change</th>
                  <th className="num">Suggested</th>
                  <th className="num" style={{ width: 110 }}>Order qty</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <CatalogRow
                    key={p._id}
                    p={p}
                    wh={wh}
                    qty={lines[p._id] || 0}
                    setQty={(q) => setQty(p._id, q)}
                    expanded={expanded.includes(p._id)}
                    toggle={toggle}
                    showVendor={vf === "all"}
                  />
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={14} className="muted" style={{ textAlign: "center", padding: 32 }}>No SKUs match these filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* sticky multi-vendor build bar */}
        {totalSkus > 0 && (
          <div className="sticky-bar">
            <div className="sticky-bar-inner" style={{ flexWrap: "wrap", gap: 18 }}>
              <div style={{ minWidth: 200 }}>
                <div className="eyebrow">Selection</div>
                <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>
                  {totalSkus} SKU{totalSkus !== 1 ? "s" : ""} · {totalCases} cs · <span className="mono">{money(totalDollar)}</span>
                </div>
                <div className="cell-sub" style={{ marginTop: 2 }}>
                  Across {groups.length} manufacturer{groups.length !== 1 ? "s" : ""}
                </div>
              </div>

              <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "flex-end", alignItems: "stretch" }}>
                {groups.map((grp) => (
                  <button
                    key={grp.vendor.id}
                    className="vendor-build-chip"
                    onClick={() => openGroup(grp)}
                    title={`Open draft PO with ${grp.vendor.name}`}
                  >
                    <window.VendorChip vendor={grp.vendor} size={30} />
                    <div style={{ textAlign: "left", minWidth: 110 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontWeight: 700, fontSize: 13 }}>{grp.vendor.short}</span>
                        <span className="cell-sub" style={{ fontSize: 11 }}>{grp.skus} line{grp.skus !== 1 ? "s" : ""} · {grp.cases} cs</span>
                      </div>
                      <div className="mono" style={{ fontSize: 12.5, fontWeight: 600, marginTop: 2 }}>{money(grp.dollar)}</div>
                      <div className="minbar" style={{ height: 4, marginTop: 4 }}>
                        <i style={{ width: (grp.progress * 100) + "%", background: grp.met ? "var(--good)" : "var(--warn)" }} />
                      </div>
                    </div>
                    <Icon name="arrowRight" size={15} style={{ color: "var(--faint)" }} />
                  </button>
                ))}
                <button className="btn btn-ghost btn-sm" onClick={clearAll} style={{ alignSelf: "center" }}>Clear all</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ------------------------------- analytics ------------------------------ */
  function Analytics({ wh }) {
    const cats = useMemo(() => {
      const map = {};
      D().PRODUCTS.forEach((p) => {
        const rev = D().fn.whSum(p.s30, wh) * p.sell;
        const gp = D().fn.whSum(p.s30, wh) * (p.sell - p.curCost);
        if (!map[p.cat]) map[p.cat] = { rev: 0, gp: 0 };
        map[p.cat].rev += rev; map[p.cat].gp += gp;
      });
      return Object.entries(map).map(([cat, v]) => ({ cat, ...v, m: v.gp / v.rev * 100 })).sort((a, b) => b.rev - a.rev);
    }, [wh]);
    const maxRev = Math.max(...cats.map((c) => c.rev));
    const totRev = cats.reduce((a, c) => a + c.rev, 0);
    const totGp = cats.reduce((a, c) => a + c.gp, 0);
    const movers = D().PRODUCTS.map((p) => ({ p, s30: D().fn.whSum(p.s30, wh), gp: D().fn.whSum(p.s30, wh) * (p.sell - p.curCost) })).sort((a, b) => b.gp - a.gp).slice(0, 6);

    return (
      <div className="page">
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-.02em", marginBottom: 4 }}>Margin & analytics</div>
        <div className="muted" style={{ fontSize: 14, marginBottom: "var(--gap)" }}>Trailing 30-day performance {wh === "ALL" ? "network-wide" : "at " + D().WAREHOUSES.find((w) => w.id === wh).code}.</div>

        <div className="kpi-strip" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
          <div className="kpi"><div className="kpi-label">30-day revenue</div><div className="kpi-val">{window.fmt.kmoney(totRev)}</div><div className="kpi-meta"><span className="kpi-up">▲ 4.2%</span> vs prior 30d</div></div>
          <div className="kpi"><div className="kpi-label">Gross profit</div><div className="kpi-val">{window.fmt.kmoney(totGp)}</div><div className="kpi-meta"><span className="kpi-up">▲ 5.1%</span> vs prior 30d</div></div>
          <div className="kpi"><div className="kpi-label">Blended margin</div><div className="kpi-val">{(totGp / totRev * 100).toFixed(1)}%</div><div className="kpi-meta"><span className="kpi-up">▲ 0.6 pt</span></div></div>
        </div>

        <div className="cols">
          <div className="card card-pad">
            <div className="section-title" style={{ marginBottom: 16 }}>Revenue & margin by category</div>
            {cats.map((c) => (
              <div key={c.cat} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                  <span style={{ fontWeight: 600 }}>{c.cat}</span>
                  <span className="mono muted">{window.fmt.kmoney(c.rev)} · <span style={{ color: c.m >= 25 ? "var(--good)" : "var(--ink-2)", fontWeight: 700 }}>{c.m.toFixed(1)}%</span></span>
                </div>
                <div style={{ height: 8, background: "var(--line-2)", borderRadius: 5, overflow: "hidden" }}>
                  <i style={{ display: "block", height: "100%", width: (c.rev / maxRev * 100) + "%", background: "var(--accent)", borderRadius: 5 }} />
                </div>
              </div>
            ))}
          </div>

          <div className="card card-pad">
            <div className="section-title" style={{ marginBottom: 8 }}>Top gross-profit movers</div>
            <table className="tbl">
              <thead><tr><th>Product</th><th className="num">30d cases</th><th className="num">GP</th></tr></thead>
              <tbody>
                {movers.map(({ p, s30, gp }) => (
                  <tr key={p._id}>
                    <td><div className="cell-strong">{p.name}</div><div className="cell-sub">{D().VENDORS[p.vendor].name}</div></td>
                    <td className="num mono">{s30}</td>
                    <td className="num mono cell-strong good-t">{window.fmt.money(gp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  /* --------------------------- Buying Analysis ---------------------------- */
  /* Tiles by purchasing vendor with a health status. Clicking a tile opens the
     vendor's product catalog (PO builder) with the suggested rebuy pre-filled. */
  function analyzeVendor(v, wh) {
    const { fn } = D();
    const products = fn.productsForVendor(v.id);
    const lines = {};
    let reorder = 0, stockout = 0, forward = 0, suggCases = 0, suggValue = 0, worstDos = 999;
    products.forEach((p) => {
      const weekly = fn.whSum(p.dmd, wh);
      if (weekly <= 0) return;
      const dos = fn.dos(p, wh);
      const sugg = fn.suggestedCases(p, wh);
      if (dos <= 10 && sugg > 0) {
        lines[p._id] = sugg; reorder++; suggCases += sugg; suggValue += sugg * p.curCost;
        if (dos <= 5) stockout++;
        if (dos < worstDos) worstDos = dos;
      }
      if (p.futureCost) {
        const du = window.fmt.daysUntil(p.futureDate);
        if (du >= 0 && du <= 21) forward++;
      }
    });
    const status = stockout > 0 ? "atrisk" : (reorder > 0 || forward > 0) ? "attention" : "healthy";
    const ms = window.minStatus(v, lines, products);
    return { v, products, reorder, stockout, forward, suggCases, suggValue, worstDos, status, ms };
  }

  function VendorTile({ a, onOpen }) {
    const { v } = a;
    const statusMeta = {
      atrisk:    { pill: "danger", label: "At risk",            rail: "var(--danger)" },
      attention: { pill: "warn",   label: "Requires attention", rail: "var(--warn)" },
      healthy:   { pill: "good",   label: "Healthy",            rail: "var(--good)" },
    }[a.status];
    return (
      <button className="card clickable" style={{ textAlign: "left", border: "1px solid var(--line)", padding: 0, overflow: "hidden", display: "block" }} onClick={() => onOpen(v.id)}>
        <div style={{ height: 4, background: statusMeta.rail }} />
        <div style={{ padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <window.VendorChip vendor={v} size={40} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{v.name}</div>
              <div className="cell-sub">{a.products.length} SKUs · {v.lead}-day lead · {v.terms}</div>
            </div>
            <window.Pill kind={statusMeta.pill} dot>{statusMeta.label}</window.Pill>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 14 }}>
            <div>
              <div className="eyebrow">Below reorder</div>
              <div className="mono" style={{ fontSize: 17, fontWeight: 700, marginTop: 2, color: a.reorder > 0 ? "var(--warn-t, var(--ink))" : "var(--ink)" }}>{a.reorder}</div>
              <div className="cell-sub">{a.stockout > 0 ? <span className="danger-t">{a.stockout} stockout risk</span> : "SKUs"}</div>
            </div>
            <div>
              <div className="eyebrow">Forward buys</div>
              <div className="mono" style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>{a.forward}</div>
              <div className="cell-sub">price ↑ &lt;21d</div>
            </div>
            <div>
              <div className="eyebrow">Suggested PO</div>
              <div className="mono" style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>{a.suggValue > 0 ? kmoney(a.suggValue) : "—"}</div>
              <div className="cell-sub">{a.suggCases > 0 ? a.suggCases + " cs" : "nothing due"}</div>
            </div>
          </div>

          {a.suggValue > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 4 }}>
                <span className="muted">{v.minType === "truckload" ? "Truckload minimum" : "Order minimum"}</span>
                <span className={a.ms.met ? "good-t" : "warn-t"} style={{ fontWeight: 700 }}>{a.ms.haveLabel}</span>
              </div>
              <div className="minbar"><i style={{ width: (a.ms.progress * 100) + "%", background: a.ms.met ? "var(--good)" : "var(--warn)" }} /></div>
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span className="cell-sub">{a.status === "healthy" ? "Review catalog" : "Review suggested PO"}</span>
            <span className="btn btn-sm btn-primary" style={{ pointerEvents: "none" }}>
              {a.status === "healthy" ? "Open catalog" : "Build PO"}<Icon name="arrowRight" size={15} />
            </span>
          </div>
        </div>
      </button>
    );
  }

  function BuyingAnalysis({ wh, onOpenVendorPO }) {
    const [f, setF] = useState("all");
    const analyses = useMemo(() => {
      const order = { atrisk: 0, attention: 1, healthy: 2 };
      return Object.values(D().VENDORS)
        .map((v) => analyzeVendor(v, wh))
        .sort((a, b) => order[a.status] - order[b.status] || b.suggValue - a.suggValue);
    }, [wh]);

    const counts = {
      all: analyses.length,
      atrisk: analyses.filter((a) => a.status === "atrisk").length,
      attention: analyses.filter((a) => a.status === "attention").length,
      healthy: analyses.filter((a) => a.status === "healthy").length,
    };
    const shown = f === "all" ? analyses : analyses.filter((a) => a.status === f);
    const totalSugg = analyses.reduce((s, a) => s + a.suggValue, 0);

    const chip = (key, label, kind) => (
      <button className={"btn btn-sm" + (f === key ? " btn-primary" : "")} onClick={() => setF(key)}>
        {kind && <window.Pill kind={kind} dot></window.Pill>}{label} <span className="mono" style={{ opacity: 0.7 }}>{counts[key]}</span>
      </button>
    );

    return (
      <div className="page">
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-.02em", marginBottom: 4 }}>Buying Analysis</div>
        <div className="muted" style={{ fontSize: 14, marginBottom: "var(--gap)" }}>
          Your {analyses.length} purchasing vendors {wh === "ALL" ? "network-wide" : "at " + D().WAREHOUSES.find((w) => w.id === wh).code}.
          {" "}<b style={{ color: "var(--ink)" }}>{counts.atrisk} at risk</b>, {counts.attention} require attention · {kmoney(totalSugg)} in suggested POs.
        </div>

        <div className="section-head" style={{ marginBottom: 14 }}>
          {chip("all", "All vendors")}
          {chip("atrisk", "At risk", "danger")}
          {chip("attention", "Requires attention", "warn")}
          {chip("healthy", "Healthy", "good")}
          <div className="spacer" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(340px,1fr))", gap: "var(--gap)" }}>
          {shown.map((a) => <VendorTile key={a.v.id} a={a} onOpen={onOpenVendorPO} />)}
          {shown.length === 0 && <div className="card card-pad muted" style={{ textAlign: "center" }}>No vendors in this status.</div>}
        </div>
      </div>
    );
  }

  window.Catalog = Catalog;
  window.Analytics = Analytics;
  window.BuyingAnalysis = BuyingAnalysis;
})();
