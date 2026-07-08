/* Review + Suggested Reroute modal → window.ReviewModal */
(function () {
  const { useState, useMemo } = React;
  const Icon = window.Icon;
  const { money, money2, kmoney, pct, fmtDate } = window.fmt;
  const D = () => window.DATA;

  function StrategyCard({ active, onClick, icon, tone, title, desc, children, badge }) {
    const tones = { good: "var(--good)", warn: "var(--warn)", info: "var(--accent)" };
    return (
      <div className="card clickable" onClick={onClick} role="button"
        style={{ textAlign: "left", padding: 16, border: active ? `2px solid var(--accent)` : "1px solid var(--line)", display: "block", width: "100%", background: active ? "var(--accent-wash)" : "var(--surface)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <span className="kpi-accent" style={{ background: "var(--surface)", color: tones[tone], width: 30, height: 30, boxShadow: "inset 0 0 0 1px var(--line)" }}><Icon name={icon} size={16} /></span>
          <div style={{ fontWeight: 700, fontSize: 14 }}>{title}</div>
          <div style={{ flex: 1 }} />
          {badge}
          <span className={"chk" + (active ? " on" : "")} style={{ borderRadius: "50%" }}>{active && <Icon name="check" size={11} />}</span>
        </div>
        <div className="cell-sub" style={{ fontSize: 12.5, lineHeight: 1.5, marginBottom: children ? 10 : 0 }}>{desc}</div>
        {children}
      </div>
    );
  }

  function ReviewModal({ vendor, lines, ms, wh, onApply, onClose, onBuildViaSecondary }) {
    const products = D().fn.productsForVendor(vendor.id);
    const [submitted, setSubmitted] = useState(false);
    const [strategy, setStrategy] = useState(null);
    const poNum = useMemo(() => "PO-" + (48210 + Math.floor(Math.random() * 80)), []);

    const lineList = Object.entries(lines).map(([sku, qty]) => ({ p: products.find((x) => x._id === sku), qty })).filter((x) => x.p);

    // ---- reroute computations ----
    const sec = vendor.secondary && vendor.secondary[0];
    const secNewDollar = ms.dollar * (1 + (sec ? sec.costAdj : 0));
    const secExtra = secNewDollar - ms.dollar;

    // add-products: distribute a balanced "fill the truck / hit the minimum"
    // across the vendor's catalog, weighted by sales velocity
    const addCandidates = useMemo(() => {
      const totVel = products.reduce((a, p) => a + D().fn.whSum(p.s30, wh), 0) || 1;
      const remaining = vendor.minType === "truckload"
        ? Math.max(vendor.minPallets - ms.pallets, 0)
        : Math.max(vendor.minDollar - ms.dollar, 0);
      return products.map((p) => {
        const w = (D().fn.whSum(p.s30, wh) || 1) / totVel;
        let add;
        if (vendor.minType === "truckload") {
          add = Math.round((remaining * w) * D().fn.casesPerPallet(p) / p.tie) * p.tie;
        } else {
          add = Math.round((remaining * w) / p.curCost / p.tie) * p.tie;
        }
        return { p, add, dos: D().fn.dos(p, wh) };
      }).filter((c) => c.add > 0).sort((a, b) => b.add - a.add);
    }, [products, wh, ms.pallets, ms.dollar]);
    const addValue = addCandidates.reduce((a, c) => a + c.add * c.p.curCost, 0);
    const addPallets = addCandidates.reduce((a, c) => a + c.add / D().fn.casesPerPallet(c.p), 0);

    // cross-warehouse consolidation (truckload)
    const otherWh = D().WAREHOUSES.filter((w) => wh === "ALL" ? false : w.id !== wh);
    const whContrib = otherWh.map((w) => {
      const cs = products.reduce((a, p) => a + (D().fn.dos(p, w.id) <= 14 ? D().fn.suggestedCases(p, w.id) : 0), 0);
      const plt = products.reduce((a, p) => a + (D().fn.dos(p, w.id) <= 14 ? D().fn.suggestedCases(p, w.id) : 0) / D().fn.casesPerPallet(p), 0);
      return { w, cs, plt };
    });
    const consolidatedPallets = ms.pallets + whContrib.reduce((a, b) => a + b.plt, 0);

    function applyStrategy() {
      if (strategy === "add") {
        const next = { ...lines };
        addCandidates.forEach((c) => { next[c.p._id] = (next[c.p._id] || 0) + c.add; });
        onApply({ lines: next });
      }
      // secondary & consolidate just proceed to submit in this prototype
      setSubmitted(true);
    }

    const needsResolve = !ms.met;

    return (
      <div className="modal-wrap">
        <div className="scrim show" onClick={onClose} style={{ position: "absolute" }} />
        <div className="modal show" style={{ position: "relative" }}>
          {submitted ? (
            <>
              <div className="modal-body" style={{ textAlign: "center", padding: "48px 32px" }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--good-wash)", color: "var(--good)", display: "grid", placeItems: "center", margin: "0 auto 18px" }}>
                  <Icon name="check" size={32} />
                </div>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{poNum} submitted</div>
                <div className="muted" style={{ marginTop: 8, fontSize: 14 }}>
                  Sent to {strategy === "secondary" && sec ? sec.name : vendor.name} · {lineList.length} lines · {money(strategy === "secondary" ? secNewDollar : ms.dollar)}
                </div>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 24 }}>
                  <button className="btn btn-primary" onClick={onClose}>Done</button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="modal-head" style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <window.VendorChip vendor={vendor} size={38} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{needsResolve ? "Order minimum not met" : "Review purchase order"}</div>
                  <div className="cell-sub">{vendor.name} · {wh === "ALL" ? "All divisions" : D().WAREHOUSES.find((w) => w.id === wh).code}</div>
                </div>
                <button className="icon-btn" onClick={onClose}><Icon name="x" size={18} /></button>
              </div>

              <div className="modal-body">
                {needsResolve && (
                  <>
                    <div className="card" style={{ padding: 14, background: "var(--warn-wash)", border: "1px solid #F0DCB8", marginBottom: 20 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Icon name="alert" size={18} style={{ color: "var(--warn)" }} />
                        <div style={{ fontSize: 13.5 }}>
                          This order is <b>{ms.haveLabel}</b> — short of {vendor.name}'s {vendor.minType === "truckload" ? "full-truckload requirement" : "order minimum"}. Choose a reroute:
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "grid", gap: 12, marginBottom: 8 }}>
                      {sec && (
                        <StrategyCard active={strategy === "secondary"} onClick={() => setStrategy("secondary")} icon="swap" tone="info"
                          title={"Reroute to secondary vendor"}
                          badge={<window.Pill kind="info">Lead {sec.lead}d</window.Pill>}
                          desc={<>Buy through <b>{sec.name}</b> — minimum just {money(sec.minDollar)}, met immediately. Cost runs {pct(sec.costAdj * 100)} higher (≈ {money(secExtra)} more on this order), but avoids over-buying {(vendor.minPallets - ms.pallets).toFixed(1)} extra pallets.</>}>
                          <div style={{ display: "flex", gap: 22, marginTop: 6, flexWrap: "wrap", alignItems: "flex-end" }}>
                            <div><div className="eyebrow" style={{ whiteSpace: "nowrap" }}>New value</div><div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>{money(secNewDollar)}</div></div>
                            <div><div className="eyebrow" style={{ whiteSpace: "nowrap" }}>Added cost</div><div className="mono warn-t" style={{ fontWeight: 700, marginTop: 3 }}>+{money(secExtra)}</div></div>
                            <div><div className="eyebrow" style={{ whiteSpace: "nowrap" }}>Minimum</div><div className="good-t" style={{ fontWeight: 700, marginTop: 3 }}>✓ Met</div></div>
                            <div style={{ flex: 1 }} />
                            <button className="btn btn-sm" onClick={(e) => { e.stopPropagation(); onBuildViaSecondary(sec, vendor, lines); }}>
                              Build PO via {sec.short || sec.name.split(" ")[0]}<Icon name="arrowRight" size={14} />
                            </button>
                          </div>
                        </StrategyCard>
                      )}

                      <StrategyCard active={strategy === "add"} onClick={() => setStrategy("add")} icon="plus" tone="good"
                        title={vendor.minType === "truckload" ? "Fill the truck with this vendor" : "Add products to reach minimum"}
                        badge={<window.Pill kind="good">+{addPallets.toFixed(1)} plt</window.Pill>}
                        desc={<>Build a balanced load across {vendor.name}'s catalog, weighted to sell-through, to clear the {vendor.minType === "truckload" ? "truckload" : "order"} minimum. Adds <b>{money(addValue)}</b> of inventory.</>}>
                        <div>
                          {addCandidates.map((c) => (
                            <div key={c.p._id} className="li" style={{ padding: "8px 0" }}>
                              <div>
                                <div className="li-name">{c.p.name}</div>
                                <div className="li-sub">{c.dos >= 999 ? "healthy" : c.dos + "d supply"} · +{c.add} cs ({(c.add / D().fn.casesPerPallet(c.p)).toFixed(1)} plt)</div>
                              </div>
                              <div className="mono cell-strong">{money(c.add * c.p.curCost)}</div>
                            </div>
                          ))}
                        </div>
                      </StrategyCard>

                      {vendor.minType === "truckload" && wh !== "ALL" && (
                        <StrategyCard active={strategy === "consolidate"} onClick={() => setStrategy("consolidate")} icon="truck" tone="warn"
                          title="Consolidate across divisions"
                          badge={<window.Pill kind={consolidatedPallets >= vendor.minPallets ? "good" : "warn"}>{consolidatedPallets.toFixed(1)} / {vendor.minPallets} plt</window.Pill>}
                          desc={<>Fill the truck by combining other divisions' replenishment needs into one network PO, then cross-dock on arrival.</>}>
                          <div>
                            <div className="li" style={{ padding: "8px 0" }}>
                              <div className="li-name">{D().WAREHOUSES.find((w) => w.id === wh).code} <span className="muted">(this order)</span></div>
                              <div className="mono cell-strong">{ms.pallets.toFixed(1)} plt</div>
                            </div>
                            {whContrib.map((x) => (
                              <div key={x.w.id} className="li" style={{ padding: "8px 0" }}>
                                <div><div className="li-name">{x.w.code}</div><div className="li-sub">{x.w.city}</div></div>
                                <div className="mono cell-strong">+{x.plt.toFixed(1)} plt</div>
                              </div>
                            ))}
                          </div>
                        </StrategyCard>
                      )}
                    </div>
                  </>
                )}

                {!needsResolve && (
                  <>
                    <div style={{ display: "flex", gap: 18, marginBottom: 16 }}>
                      <div><div className="eyebrow">Lines</div><div style={{ fontWeight: 700, fontSize: 17, marginTop: 3 }}>{lineList.length}</div></div>
                      <div><div className="eyebrow">Total cases</div><div className="mono" style={{ fontWeight: 700, fontSize: 17, marginTop: 3 }}>{ms.cases}</div></div>
                      <div><div className="eyebrow">Pallets</div><div className="mono" style={{ fontWeight: 700, fontSize: 17, marginTop: 3 }}>{ms.pallets.toFixed(1)}</div></div>
                      <div><div className="eyebrow">Lead time</div><div className="mono" style={{ fontWeight: 700, fontSize: 17, marginTop: 3 }}>{vendor.lead}d</div></div>
                      <div style={{ flex: 1 }} />
                      <div style={{ textAlign: "right" }}><div className="eyebrow">PO value</div><div className="mono" style={{ fontWeight: 700, fontSize: 22, marginTop: 1 }}>{money(ms.dollar)}</div></div>
                    </div>
                    <div className="card" style={{ overflow: "hidden" }}>
                      <table className="tbl">
                        <thead><tr><th>Product</th><th className="num">Cases</th><th className="num">Pallets</th><th className="num">Unit cost</th><th className="num">Ext. cost</th></tr></thead>
                        <tbody>
                          {lineList.map(({ p, qty }) => (
                            <tr key={p._id}>
                              <td><div className="cell-strong">{p.name}</div><div className="cell-sub">{p.desc}</div></td>
                              <td className="num mono">{qty}</td>
                              <td className="num mono">{(qty / D().fn.casesPerPallet(p)).toFixed(1)}</td>
                              <td className="num mono">{money2(p.curCost)}</td>
                              <td className="num mono cell-strong">{money(qty * p.curCost)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>

              <div className="modal-foot">
                <div className="muted" style={{ fontSize: 12.5, flex: 1 }}>
                  {needsResolve ? (strategy ? "Strategy selected — review impact above." : "Select a reroute strategy to continue.") : `Terms ${vendor.terms} · est. delivery in ${vendor.lead} days`}
                </div>
                <button className="btn" onClick={onClose}>Cancel</button>
                {needsResolve ? (
                  <button className="btn btn-primary" disabled={!strategy} onClick={applyStrategy}>
                    {strategy === "add" ? "Add items & submit" : strategy === "secondary" ? "Reroute & submit" : strategy === "consolidate" ? "Build network PO" : "Continue"}
                  </button>
                ) : (
                  <button className="btn btn-primary" onClick={() => setSubmitted(true)}><Icon name="check" size={16} />Submit PO</button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  window.ReviewModal = ReviewModal;
})();
