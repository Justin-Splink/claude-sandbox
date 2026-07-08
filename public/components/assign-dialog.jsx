// Assign Dialog — opened from the item queue bulk bar
// Per-division sourcing decisions: Direct from this vendor, Cross-dock from another DC,
// or Use an alternate purchasing vendor that already carries this UPC.
const { useState: useStateAD, useMemo: useMemoAD } = React;

const SOURCING = {
  direct:    { label: "Direct from vendor",   help: "Vendor ships to this division's warehouse(s)" },
  crossdock: { label: "Cross-dock from DC",   help: "Pulled from another division's warehouse" },
  altvendor: { label: "Alternate vendor",     help: "Sourced from a different purchasing vendor for this UPC" }
};

function AssignDialog({ items, vendor, onClose, onConfirm, buyers, warehouses, alternateVendors, insights, vendorMin }) {
  // Default selected divisions = union of all selected items' division[]s
  const allDivs = ["Polep", "HLA", "Century", "Colonial", "Allen"];
  const defaultDivs = useMemoAD(() => {
    const s = new Set();
    items.forEach(it => (it.division || []).forEach(d => s.add(d)));
    return s;
  }, [items]);

  // Per-division row state: { enabled, buyerOverride?, sourcing, warehouses:Set, crossdockFrom, altVendor }
  const [rows, setRows] = useStateAD(() => {
    const map = {};
    allDivs.forEach(d => {
      const ins = insights[d] || {};
      const enabled = defaultDivs.has(d) || ins.fit === "recommended";
      const divWhs = warehouses.filter(w => w.div === d);
      const defaultBuyer = buyers.find(b => (b.divisions || []).includes(d));
      map[d] = {
        enabled,
        sourcing: ins.fit === "alt" ? "altvendor" : "direct",
        buyerKey: defaultBuyer ? defaultBuyer.id : (buyers[0] && buyers[0].id),
        warehouses: new Set(divWhs.slice(0, 1).map(w => w.code)),
        crossdockFrom: null,
        altVendorName: null
      };
    });
    return map;
  });

  // Detect alt-vendor availability across selected items (intersection per division)
  // Dot Foods is always offered as a fallback alternate.
  const DOT_FOODS = { name: "Dot Foods", terms: "Net 30 · +$0.60/cs · redistributor", divisions: ["Polep", "HLA", "Century", "Colonial", "Allen"] };
  const altVendorByDiv = useMemoAD(() => {
    const out = {};
    allDivs.forEach(d => {
      const lists = items.map(it => (alternateVendors[it.id] || []).filter(av => av.divisions.includes(d)));
      let shared = [];
      if (lists.length > 0 && !lists.some(l => l.length === 0)) {
        const names = lists.map(l => new Set(l.map(av => av.name)));
        const sharedNames = [...names[0]].filter(n => names.every(s => s.has(n)));
        shared = sharedNames.map(name => lists[0].find(av => av.name === name)).filter(Boolean);
      }
      // Always include Dot Foods as a redistributor fallback
      out[d] = [...shared, DOT_FOODS];
    });
    return out;
  }, [items, alternateVendors]);

  const update = (div, patch) => setRows({ ...rows, [div]: { ...rows[div], ...patch } });

  const toggleWh = (div, code) => {
    const r = rows[div];
    const next = new Set(r.warehouses);
    if (next.has(code)) next.delete(code); else next.add(code);
    update(div, { warehouses: next });
  };

  const enabledRows = allDivs.filter(d => rows[d].enabled);
  const totalWarehouses = enabledRows.reduce((s, d) => s + (rows[d].sourcing === "altvendor" ? 0 : rows[d].warehouses.size), 0);

  return (
    <>
      <div className="drawer-scrim open" onClick={onClose}/>
      <div className="modal-shell">
        <div className="modal-card" style={{ width: "min(1320px, 100%)" }}>
          <div className="modal-header">
            <div>
              <div className="card-title" style={{fontSize: 16}}>Assign {items.length} item{items.length > 1 ? "s" : ""}</div>
              <div className="card-subtitle">
                Set the primary buyer per division, choose warehouses that will carry the product,
                and switch to an alternate purchasing vendor where applicable.
              </div>
            </div>
            <button className="icon-btn" onClick={onClose} style={{marginLeft: "auto"}}><I.X size={16}/></button>
          </div>

          {/* INSIGHTS banner */}
          <div className="insights-banner">
            <div className="insights-icon"><I.Bulb size={16}/></div>
            <div style={{flex: 1}}>
              <div className="insights-title">
                Splink suggests <b>Polep</b>, <b>Allen</b>, and <b>Colonial</b> direct from vendor — covers <b>76%</b> of category demand with vendor min met.
              </div>
              <div className="insights-sub">
                Based on velocity of {items.length === 1 ? "like-for-like SKUs" : "similar items in these categories"} over the last 13 weeks,
                vendor min of <b>{vendorMin.minOrderCases} cs / order</b>, and freezer capacity per DC.
                <span style={{margin: "0 6px", color: "var(--text-4)"}}>·</span>
                <a href="#" onClick={e => e.preventDefault()} style={{color: "var(--green-600)", fontWeight: 600}}>Apply suggestion</a>
              </div>
              <div className="insights-chips">
                {[
                  { div: "Polep",    hint: "56 cs/wk projected · anchor customer",  tone: "good" },
                  { div: "Allen",    hint: "22 cs/wk · cross-dock from POL-01",     tone: "good" },
                  { div: "Colonial", hint: "38 cs/wk · top-decile fit",             tone: "good" },
                  { div: "HLA",      hint: "alt vendor +$0.40/cs (min not met)",   tone: "alt"  },
                  { div: "Century",  hint: "meets min — monitor first 30d",         tone: "warn" }
                ].map(c => (
                  <span key={c.div} className={"ins-chip " + c.tone}>
                    <span className="dot"/>{c.div} <span style={{color: "var(--text-3)", fontWeight: 500}}>· {c.hint}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* selected items strip */}
          <div className="modal-section" style={{padding: "12px 18px", borderBottom: "1px solid var(--border-soft)"}}>
            <div style={{display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap"}}>
              <span style={{fontSize: 11.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 600}}>Selected</span>
              {items.slice(0, 4).map(it => (
                <div key={it.id} style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  padding: "4px 10px 4px 4px",
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  borderRadius: 999,
                  fontSize: 11.5
                }}>
                  <div className="thumb" style={{width: 22, height: 22, borderRadius: 999}}/>
                  <span style={{fontWeight: 500, maxWidth: 360, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"}}>{it.desc}</span>
                  <span style={{color: "var(--text-3)", fontFamily: "var(--font-mono)", fontSize: 10.5}}>{it.vendorSku}</span>
                </div>
              ))}
              {items.length > 4 && (
                <span style={{fontSize: 11.5, color: "var(--text-3)"}}>+{items.length - 4} more</span>
              )}
              <div style={{flex: 1}}/>
              <span style={{fontSize: 11.5, color: "var(--text-3)"}}>From <b style={{color: "var(--text)"}}>{vendor || "Halcyon Frozen Foods"}</b></span>
            </div>
          </div>

          {/* per-division table */}
          <div className="modal-body">
            <div className="subhead" style={{borderRadius: 0}}>
              Divisions, buyers & warehouse routing
              <span className="count">· {enabledRows.length} active · {totalWarehouses} warehouses</span>
            </div>

            <div className="assign-grid">
              {/* header */}
              <div className="assign-head">Division</div>
              <div className="assign-head">Primary buyer</div>
              <div className="assign-head">Sourcing</div>
              <div className="assign-head">Warehouses / Source</div>

              {allDivs.map(div => {
                const r = rows[div];
                const buyer = buyers.find(b => b.id === r.buyerKey) || buyers.find(b => (b.divisions || []).includes(div));
                const divWhs = warehouses.filter(w => w.div === div);
                const altList = altVendorByDiv[div] || [];
                const hasAlt = altList.length > 0;
                const otherDivWhs = warehouses.filter(w => w.div !== div);
                const ins = insights[div] || {};
                const minMet = ins.projWeekly >= vendorMin.minPerSKUWeekly;

                return (
                  <React.Fragment key={div}>
                    {/* DIVISION + ENABLE TOGGLE */}
                    <div className="assign-cell">
                      <label style={{display: "flex", alignItems: "center", gap: 10, cursor: "pointer"}}>
                        <input type="checkbox" className="cbx" checked={r.enabled} onChange={e => update(div, { enabled: e.target.checked })}/>
                        <div style={{minWidth: 0, flex: 1}}>
                          <div style={{display: "flex", alignItems: "center", gap: 6}}>
                            <div style={{fontWeight: 600, fontSize: 13}}>{div}</div>
                            {ins.fit && (
                              <span className={"fit-pill " + ins.fit}>
                                {ins.fit === "recommended" && <><I.Star size={9}/> Recommended</>}
                                {ins.fit === "neutral"     && <>Neutral fit</>}
                                {ins.fit === "low"         && <>Low fit</>}
                                {ins.fit === "alt"         && <>Use alt vendor</>}
                              </span>
                            )}
                          </div>
                          <div style={{fontSize: 10.5, color: "var(--text-3)", marginTop: 3, lineHeight: 1.35}}>
                            <b style={{color: "var(--text-2)"}}>{ins.projWeekly || 0}</b> cs/wk projected ·
                            cat. velocity <b style={{color: "var(--text-2)"}}>{ins.velocity || 0}</b> cs/wk
                          </div>
                          <div style={{display: "flex", alignItems: "center", gap: 6, marginTop: 4}}>
                            <span className={"micro-pill " + (minMet ? "good" : "warn")}>
                              {minMet ? <I.Check size={9}/> : <I.Warn size={9}/>}
                              Min {minMet ? "met" : "not met"}
                            </span>
                            <span style={{fontSize: 10, color: "var(--text-4)"}}>vs {vendorMin.minPerSKUWeekly} cs/wk</span>
                          </div>
                        </div>
                      </label>
                    </div>

                    {/* BUYER */}
                    <div className="assign-cell">
                      <select
                        className="select"
                        disabled={!r.enabled}
                        value={r.buyerKey}
                        onChange={e => update(div, { buyerKey: e.target.value })}
                        style={{width: "100%"}}
                      >
                        {buyers.map(b => (
                          <option key={b.id} value={b.id}>{b.name} — {(b.divisions || []).join(", ")}</option>
                        ))}
                      </select>
                    </div>

                    {/* SOURCING */}
                    <div className="assign-cell">
                      <div className="seg">
                        {Object.entries(SOURCING).map(([k, meta]) => {
                          const disabled = !r.enabled || (k === "altvendor" && !hasAlt);
                          return (
                            <button
                              key={k}
                              disabled={disabled}
                              onClick={() => update(div, { sourcing: k })}
                              className={"seg-btn" + (r.sourcing === k ? " on" : "")}
                              title={meta.help + (k === "altvendor" && !hasAlt ? " — no alt vendor for selected items" : "")}
                            >
                              {meta.label}
                            </button>
                          );
                        })}
                      </div>
                      <div style={{fontSize: 11, color: "var(--text-3)", marginTop: 6}}>
                        {SOURCING[r.sourcing].help}
                        {r.sourcing === "altvendor" && !hasAlt ? " — none available" : ""}
                      </div>
                    </div>

                    {/* WAREHOUSES / SOURCE */}
                    <div className="assign-cell">
                      {ins.reason && (
                        <div className={"insight-note " + (ins.fit === "recommended" ? "good" : ins.fit === "alt" ? "alt" : ins.fit === "low" ? "warn" : "")}>
                          <I.Bulb size={10}/>
                          <span>{ins.reason}</span>
                        </div>
                      )}
                      {r.sourcing === "direct" && (
                        <div className="vendor-source">
                          <div className="vendor-source-mark"><I.Vendor size={14}/></div>
                          <div style={{minWidth: 0}}>
                            <div style={{fontWeight: 600, fontSize: 13}}>{vendor || "Primary vendor"}</div>
                            <div style={{fontSize: 11, color: "var(--text-3)"}}>Primary purchasing vendor · ships to {div} DC{warehouses.filter(w=>w.div===div).length === 1 ? "" : "s"}</div>
                          </div>
                        </div>
                      )}

                      {r.sourcing === "crossdock" && (
                        <div className="wh-list">
                          {otherDivWhs.map(w => {
                            const on = r.crossdockFrom === w.code;
                            return (
                              <label key={w.code} className={"wh-pill" + (on ? " on" : "") + (!r.enabled ? " dis" : "")}>
                                <input
                                  type="radio"
                                  name={"cd-" + div}
                                  className="cbx"
                                  style={{borderRadius: 999}}
                                  checked={on}
                                  disabled={!r.enabled}
                                  onChange={() => update(div, { crossdockFrom: w.code })}
                                />
                                <div>
                                  <div style={{fontWeight: 600, fontSize: 12}}>{w.name}</div>
                                  <div style={{fontSize: 10.5, color: "var(--text-3)", fontFamily: "var(--font-mono)"}}>
                                    {w.code} · {w.div}
                                  </div>
                                </div>
                                <div style={{flex: 1}}/>
                                <div title={Math.round(w.capacity * 100) + "% capacity"} style={{
                                  display: "flex", alignItems: "center", gap: 4,
                                  fontSize: 10.5, color: "var(--text-3)"
                                }}>
                                  <div style={{width: 36, height: 4, borderRadius: 999, background: "#F1F5F9", overflow: "hidden"}}>
                                    <div style={{width: (w.capacity * 100) + "%", height: "100%", background: w.capacity > 0.75 ? "var(--amber-400)" : "var(--green-500)"}}/>
                                  </div>
                                  {Math.round(w.capacity * 100)}%
                                </div>
                              </label>
                            );
                          })}
                          <div style={{fontSize: 11, color: "var(--text-3)", padding: "2px 4px"}}>
                            <I.Truck size={11}/> Inbound to local DC via cross-dock. Purchasing stays with this vendor.
                          </div>
                        </div>
                      )}

                      {r.sourcing === "altvendor" && (
                        <div style={{display: "flex", flexDirection: "column", gap: 6}}>
                          {hasAlt ? (
                            <>
                              {altList.map(av => {
                                const on = (r.altVendorName || altList[0].name) === av.name;
                                return (
                                  <label key={av.name} className={"wh-pill" + (on ? " on" : "") + (!r.enabled ? " dis" : "")}>
                                    <input
                                      type="radio"
                                      name={"av-" + div}
                                      className="cbx"
                                      style={{borderRadius: 999}}
                                      checked={on}
                                      disabled={!r.enabled}
                                      onChange={() => update(div, { altVendorName: av.name })}
                                    />
                                    <div style={{minWidth: 0}}>
                                      <div style={{fontWeight: 600, fontSize: 12}}>{av.name}</div>
                                      <div style={{fontSize: 10.5, color: "var(--text-3)"}}>
                                        {av.terms}
                                      </div>
                                    </div>
                                    <div style={{flex: 1}}/>
                                    <span className="pill green" style={{fontSize: 9.5}}>
                                      <I.CheckCircle size={9}/> Set up
                                    </span>
                                  </label>
                                );
                              })}
                              <div style={{fontSize: 11, color: "var(--green-700)", padding: "2px 4px"}}>
                                <I.CheckCircle size={11}/> UPC is already configured under selected vendor for {div}.
                              </div>
                            </>
                          ) : (
                            <div style={{fontSize: 11.5, color: "var(--text-3)"}}>No alternate purchasing vendor configured for this UPC + division.</div>
                          )}
                        </div>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          <div className="modal-footer">
            <div style={{fontSize: 11.5, color: "var(--text-3)"}}>
              {enabledRows.length} division{enabledRows.length === 1 ? "" : "s"} ·
              {" "}{enabledRows.filter(d => rows[d].sourcing === "direct").length} direct ·
              {" "}{enabledRows.filter(d => rows[d].sourcing === "crossdock").length} cross-dock ·
              {" "}{enabledRows.filter(d => rows[d].sourcing === "altvendor").length} alt vendor
            </div>
            <div style={{flex: 1}}/>
            <button className="btn" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary btn-lg" onClick={() => onConfirm(rows)}>
              <I.Check size={14}/> Assign &amp; route
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

window.AssignDialog = AssignDialog;
