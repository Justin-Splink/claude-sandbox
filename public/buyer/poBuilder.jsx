/* PO Builder screen → window.POBuilder  +  window.minStatus */
(function () {
  const { useState, useMemo } = React;
  const Icon = window.Icon;
  const { money, money2, kmoney, pct, fmtDate, daysUntil } = window.fmt;
  const D = () => window.DATA;

  // ---- vendor minimum evaluation (shared with reroute) ----
  function minStatus(vendor, lines, products) {
    let cases = 0, dollar = 0, pallets = 0;
    Object.entries(lines).forEach(([sku, qty]) => {
      if (!qty) return;
      const p = products.find((x) => x._id === sku);
      if (!p) return;
      cases += qty; dollar += qty * p.curCost; pallets += qty / (p.tie * p.high);
    });
    pallets = Math.round(pallets * 10) / 10;
    let met, progress, reqLabel, haveLabel;
    if (vendor.minType === "truckload") {
      progress = pallets / vendor.minPallets;
      met = pallets >= vendor.minPallets;
      reqLabel = `${vendor.minPallets} pallets (full truckload)`;
      haveLabel = `${pallets.toFixed(1)} / ${vendor.minPallets} pallets`;
    } else {
      progress = dollar / vendor.minDollar;
      met = dollar >= vendor.minDollar;
      reqLabel = `${money(vendor.minDollar)} minimum`;
      haveLabel = `${money(dollar)} / ${money(vendor.minDollar)}`;
    }
    return { cases, dollar, pallets, met, progress: Math.min(progress, 1), rawProgress: progress, reqLabel, haveLabel };
  }
  window.minStatus = minStatus;

  function VendorPicker({ onPick, onCancel }) {
    const vendors = Object.values(D().VENDORS);
    return (
      <div className="page">
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          {onCancel && <button className="btn btn-sm btn-ghost" onClick={onCancel}><Icon name="chevLeft" size={15} />Back to purchase orders</button>}
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-.02em", marginBottom: 4 }}>Create a purchase order</div>
        <div className="muted" style={{ fontSize: 14, marginBottom: "var(--gap)" }}>Select a manufacturer to load their catalog, costs, and suggested rebuys.</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: "var(--gap)" }}>
          {vendors.map((v) => {
            const skus = D().PRODUCTS.filter((p) => p.vendor === v.id);
            const risk = skus.filter((p) => D().fn.dos(p, "ALL") <= 10).length;
            return (
              <button key={v.id} className="card card-pad clickable" style={{ textAlign: "left", border: "1px solid var(--line)" }} onClick={() => onPick(v.id)}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <window.VendorChip vendor={v} size={42} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{v.name}</div>
                    <div className="cell-sub">{skus.length} SKUs · {v.lead}-day lead · {v.terms}</div>
                  </div>
                  <Icon name="chevRight" size={18} style={{ color: "var(--faint)" }} />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {risk > 0 ? <window.Pill kind="danger" dot>{risk} at risk</window.Pill> : <window.Pill kind="good">Healthy</window.Pill>}
                  <window.Pill kind="neutral">{v.minType === "truckload" ? `TL min · ${v.minPallets} plt` : `Min ${kmoney(v.minDollar)}`}</window.Pill>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  function ProductRow({ p, wh, qty, setQty, expanded, toggle, mode, onRemove, onAdd }) {
    const { fn } = D();
    const on = fn.whSum(p.on, wh), po = fn.whSum(p.openPO, wh), co = fn.whSum(p.custOrd, wh);
    const avail = on - co;
    const dos = fn.dos(p, wh);
    const sugg = fn.suggestedCases(p, wh);
    const cpp = fn.casesPerPallet(p);
    const s7 = fn.whSum(p.s7, wh), s30 = fn.whSum(p.s30, wh), s90 = fn.whSum(p.s90, wh);
    return (
      <>
        <tr className={mode === "line" ? "selected" : ""}>
          <td>
            {mode === "line"
              ? <button className="btn btn-sm btn-ghost" title="Remove from PO" style={{ width: 26, height: 26, padding: 0, color: "var(--danger)" }} onClick={() => onRemove(p._id)}><Icon name="x" size={15} /></button>
              : <button className="btn btn-sm" title="Add to PO" style={{ width: 26, height: 26, padding: 0 }} onClick={() => onAdd(p._id)}><Icon name="plus" size={15} /></button>}
          </td>
          <td style={{ minWidth: 210 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <button className="btn-ghost btn btn-sm" style={{ width: 22, height: 22, padding: 0 }} onClick={() => toggle(p._id)}>
                <Icon name={expanded ? "chevDown" : "chevRight"} size={14} />
              </button>
              <div>
                <div className="cell-strong">{p.name}</div>
                <div className="cell-sub">{p.cat}</div>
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
          <td className="num">
            {mode === "line"
              ? <window.Stepper value={qty} onChange={setQty} step={p.tie} />
              : <button className="btn btn-sm btn-primary" onClick={() => onAdd(p._id)}>Add {sugg > 0 ? sugg : p.tie} cs</button>}
          </td>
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
                  <div className="kv"><span className="k">7-day</span><span className="v mono">{fn.whSum(p.s7, wh)}</span></div>
                  <div className="kv"><span className="k">30-day</span><span className="v mono">{fn.whSum(p.s30, wh)}</span></div>
                  <div className="kv"><span className="k">90-day</span><span className="v mono">{fn.whSum(p.s90, wh)}</span></div>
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

  function POBuilder({ wh, vendorId, cart, setCart, onChangeVendor, onReview, onGoToVendor }) {
    const v = D().fn.vendorById(vendorId);
    const products = useMemo(() => D().fn.productsForVendor(vendorId), [vendorId]);
    const [expanded, setExpanded] = useState([]);
    const [showAdd, setShowAdd] = useState(false);
    const [addQuery, setAddQuery] = useState("");
    const toggle = (id) => setExpanded((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));

    const lines = cart.vendorId === vendorId ? cart.lines : {};
    const setQty = (sku, qty) => {
      const next = { ...(cart.vendorId === vendorId ? cart.lines : {}) };
      if (qty <= 0) delete next[sku]; else next[sku] = qty;
      setCart({ vendorId, wh, lines: next });
    };
    // Adding an item auto-populates the suggested rebuy (falls back to one layer).
    const addItem = (sku) => {
      const p = products.find((x) => x._id === sku);
      const s = D().fn.suggestedCases(p, wh);
      setQty(sku, s > 0 ? s : p.tie);
    };
    const removeItem = (sku) => setQty(sku, 0);
    const autoFillAll = () => {
      const next = {};
      products.forEach((p) => { const s = D().fn.suggestedCases(p, wh); if (s > 0) next[p._id] = s; });
      setCart({ vendorId, wh, lines: next });
    };
    const clearAll = () => setCart({ vendorId, wh, lines: {} });

    // Priority = urgency to buy: lowest days-of-supply first, then largest
    // suggested rebuy. Items with no demand (dos 999) fall to the bottom.
    const prio = (a, b) => D().fn.dos(a, wh) - D().fn.dos(b, wh) || D().fn.suggestedCases(b, wh) - D().fn.suggestedCases(a, wh);
    // Everything in `lines` is in the PO. The rest of the catalog is addable.
    const inPo = products.filter((p) => (lines[p._id] || 0) > 0).sort(prio);
    const addable = products.filter((p) => !((lines[p._id] || 0) > 0)).sort(prio);
    const addableShown = addQuery
      ? addable.filter((p) => p.name.toLowerCase().includes(addQuery.toLowerCase()) || p.cat.toLowerCase().includes(addQuery.toLowerCase()) || (p.upcEach || "").includes(addQuery))
      : addable;

    const ms = minStatus(v, lines, products);
    const nLines = inPo.length;

    // switch to a secondary redistributor, carrying the current draft lines over
    const goToSecondary = (sec) => {
      const seed = {};
      Object.entries(lines).forEach(([sku, qty]) => { seed[sec.id + "::" + sku] = qty; });
      onGoToVendor(sec.id, seed);
    };

    const HEAD = (
      <tr>
        <th style={{ width: 34 }}></th>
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
        <th className="num" style={{ width: 120 }}>Order qty</th>
      </tr>
    );

    return (
      <div className="page">
        {/* vendor header */}
        <div className="card card-pad" style={{ marginBottom: "var(--gap)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button className="btn btn-sm btn-ghost" onClick={onChangeVendor}><Icon name="chevLeft" size={15} />All vendors</button>
            <window.VendorChip vendor={v} size={46} />
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                <span style={{ fontSize: 18, fontWeight: 700 }}>{v.name}</span>
                {v.isRedistributor && <window.Pill kind="info">Redistributor</window.Pill>}
              </div>
              <div className="cell-sub" style={{ fontSize: 12.5 }}>
                {v.isRedistributor
                  ? <>{products.length} SKUs sourced via redistribution · Rep {v.rep} · {v.terms}</>
                  : <>{products.length} active SKUs · Rep {v.rep} · {v.terms}</>}
              </div>
            </div>
            <div style={{ display: "flex", gap: 26 }}>
              <div><div className="eyebrow">Lead time</div><div className="mono" style={{ fontSize: 17, fontWeight: 700, marginTop: 3 }}>{v.lead} days</div></div>
              <div><div className="eyebrow">Purchase minimum</div><div className="mono" style={{ fontSize: 17, fontWeight: 700, marginTop: 3 }}>{v.minType === "truckload" ? `${v.minPallets} plt` : kmoney(v.minDollar)}</div></div>
              {v.isRedistributor
                ? <div><div className="eyebrow">Brands carried</div><div style={{ fontSize: 14, fontWeight: 700, marginTop: 5 }}>{v.carries.map((id) => D().VENDORS[id].short).join(" · ")}</div></div>
                : (v.secondary.length ? (
                    <div>
                      <div className="eyebrow">Secondary vendor</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 5 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.2 }}>{D().fn.vendorById(v.secondary[0].id).name}</div>
                        <button className="btn btn-sm" onClick={() => goToSecondary(v.secondary[0])} title={"Switch to " + D().fn.vendorById(v.secondary[0].id).name}>
                          Go to vendor<Icon name="arrowRight" size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div><div className="eyebrow">Secondary vendors</div><div style={{ fontSize: 14, fontWeight: 700, marginTop: 5 }}>None</div></div>
                  ))}
            </div>
          </div>
        </div>

        {/* toolbar */}
        <div className="section-head">
          <div className="section-title">Purchase order lines</div>
          <window.Pill kind="neutral">{nLines} {nLines === 1 ? "item" : "items"}</window.Pill>
          <span className="muted" style={{ fontSize: 12.5 }}>Every item here is on the PO · quantities pre-filled to suggested</span>
          <div className="spacer" />
          <button className={"btn btn-sm" + (showAdd ? " btn-primary" : "")} onClick={() => setShowAdd((s) => !s)}>
            <Icon name="plus" size={14} />Add additional items{addable.length ? " (" + addable.length + ")" : ""}
          </button>
          <button className="btn btn-sm" onClick={autoFillAll} title="Add every suggested item at its suggested quantity"><Icon name="sparkle" size={14} />Auto-fill suggested</button>
          <button className="btn btn-sm btn-ghost" onClick={clearAll} disabled={nLines === 0}>Clear</button>
        </div>

        <div className="card">
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>{HEAD}</thead>
              <tbody>
                {inPo.map((p) => (
                  <ProductRow key={p._id} p={p} wh={wh} mode="line" qty={lines[p._id] || 0}
                    setQty={(q) => setQty(p._id, q)} onRemove={removeItem}
                    expanded={expanded.includes(p._id)} toggle={toggle} />
                ))}
                {inPo.length === 0 && (
                  <tr><td colSpan={14} className="muted" style={{ textAlign: "center", padding: 30 }}>
                    No items on this PO yet. Use <b>Add additional items</b> or <b>Auto-fill suggested</b> to add SKUs.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* add-items panel */}
        {showAdd && (
          <div className="card" style={{ marginTop: "var(--gap)" }}>
            <div className="card-pad" style={{ paddingBottom: 10 }}>
              <div className="section-head" style={{ marginBottom: 0 }}>
                <div className="section-title">Add items to this PO</div>
                <window.Pill kind="neutral">{addableShown.length} available</window.Pill>
                <div className="spacer" />
                <label className="search" style={{ height: 34, width: 260 }}>
                  <Icon name="search" size={15} />
                  <input placeholder="Search this vendor's catalog…" value={addQuery} onChange={(e) => setAddQuery(e.target.value)} />
                </label>
                <button className="btn btn-sm btn-ghost" onClick={() => setShowAdd(false)}>Done</button>
              </div>
            </div>
            <div className="tbl-wrap">
              <table className="tbl">
                <thead>{HEAD}</thead>
                <tbody>
                  {addableShown.map((p) => (
                    <ProductRow key={p._id} p={p} wh={wh} mode="add" qty={0}
                      onAdd={addItem} expanded={expanded.includes(p._id)} toggle={toggle} />
                  ))}
                  {addableShown.length === 0 && (
                    <tr><td colSpan={14} className="muted" style={{ textAlign: "center", padding: 24 }}>
                      {addable.length === 0 ? "Every SKU from this vendor is already on the PO." : "No SKUs match your search."}
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* sticky cart / minimum bar */}
        <div className="sticky-bar">
          <div className="sticky-bar-inner">
            <div>
              <div className="eyebrow">Draft PO · {v.short}</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>{nLines} line{nLines !== 1 ? "s" : ""} · {ms.cases} cs · {ms.pallets.toFixed(1)} plt</div>
            </div>
            <div style={{ flex: 1, maxWidth: 420 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                <span className="muted">{v.minType === "truckload" ? "Truckload minimum" : "Order minimum"}</span>
                <span className={ms.met ? "good-t" : "warn-t"} style={{ fontWeight: 700 }}>{ms.haveLabel}</span>
              </div>
              <div className="minbar"><i style={{ width: (ms.progress * 100) + "%", background: ms.met ? "var(--good)" : "var(--warn)" }} /></div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="eyebrow">PO value</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 700 }}>{money(ms.dollar)}</div>
            </div>
            {!ms.met && nLines > 0 && (
              <window.Pill kind="warn" dot>Below minimum</window.Pill>
            )}
            <button className="btn btn-primary" disabled={nLines === 0} onClick={() => onReview(v, lines, ms)}>
              {ms.met ? "Generate PO" : "Resolve minimum"}<Icon name="arrowRight" size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  window.POBuilder = POBuilder;
  window.VendorPicker = VendorPicker;
})();
