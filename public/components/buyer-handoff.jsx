// Buyer Hand-off — items routed from CM to divisional buyers for warehouse slotting
const { useState: useStateBH, useMemo: useMemoBH } = React;

function BuyerHandoff({ handoffs, buyers, onBack }) {
  const [tab, setTab] = useStateBH("awaiting"); // awaiting | slotted | all
  const [groupBy, setGroupBy] = useStateBH("buyer"); // buyer | vendor | none
  const [search, setSearch] = useStateBH("");
  const [slotting, setSlotting] = useStateBH(null); // id being slotted inline

  const tabs = [
    { key: "awaiting", label: "Awaiting slot" },
    { key: "slotted",  label: "Slotted" },
    { key: "all",      label: "All" }
  ];
  const counts = {
    awaiting: handoffs.filter(h => h.status === "awaiting-slot").length,
    slotted:  handoffs.filter(h => h.status === "slotted").length,
    all:      handoffs.length
  };

  const visible = useMemoBH(() => {
    return handoffs.filter(h => {
      if (tab === "awaiting" && h.status !== "awaiting-slot") return false;
      if (tab === "slotted"  && h.status !== "slotted") return false;
      if (search) {
        const q = search.toLowerCase();
        return h.desc.toLowerCase().includes(q) ||
               h.id.includes(q) ||
               h.vendor.toLowerCase().includes(q) ||
               h.buyer.toLowerCase().includes(q);
      }
      return true;
    });
  }, [handoffs, tab, search]);

  // group
  const groups = useMemoBH(() => {
    if (groupBy === "none") return [{ key: "All", items: visible }];
    const map = new Map();
    visible.forEach(h => {
      const k = groupBy === "buyer" ? h.buyer : h.vendor;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(h);
    });
    return [...map.entries()].map(([k, items]) => ({ key: k, items }));
  }, [visible, groupBy]);

  // Per-buyer summary cards (individual people, not divisions)
  const buyerSummary = useMemoBH(() => {
    const map = new Map();
    buyers.forEach(b => map.set(b.name, {
      name: b.name,
      initials: b.initials,
      role: b.role || "Buyer",
      divisions: b.divisions || [],
      awaiting: 0,
      slotted: 0,
      overdue: 0,
      forecastWeekly: 0
    }));
    handoffs.forEach(h => {
      const row = map.get(h.buyer);
      if (!row) return;
      if (h.status === "awaiting-slot") row.awaiting++;
      if (h.status === "slotted") row.slotted++;
      if (h.slaLevel === "rose") row.overdue++;
      row.forecastWeekly += h.forecastWeekly || 0;
    });
    return [...map.values()].filter(r => r.awaiting + r.slotted > 0);
  }, [handoffs, buyers]);

  return (
    <div className="page">
      <div className="crumbs">
        <a onClick={onBack}>Dashboard</a>
        <span className="sep">/</span>
        <span className="current">Buyer hand-off</span>
      </div>

      <div className="page-header">
        <div>
          <div className="page-title">Buyer hand-off</div>
          <div className="page-subtitle">
            Items you approved are routed here for divisional buyers to slot in the warehouse
          </div>
        </div>
        <div className="page-header-spacer"/>
        <div className="page-header-actions">
          <button className="btn"><I.Download size={13}/> Export</button>
          <button className="btn"><I.Bell size={13}/> Nudge buyers</button>
        </div>
      </div>

      {/* Buyer workload strip */}
      <div className="card" style={{marginBottom: 20}}>
        <div className="subhead">
          Buyer workload
          <span className="count">· {buyerSummary.length} buyer{buyerSummary.length === 1 ? "" : "s"} · covers {[...new Set(buyerSummary.flatMap(b => b.divisions))].length} customers</span>
        </div>
        <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 0}}>
          {buyerSummary.map((b, i) => (
            <div key={b.name} style={{
              padding: "16px 18px",
              borderRight: i < buyerSummary.length - 1 ? "1px solid var(--border-soft)" : 0,
              display: "flex", flexDirection: "column", gap: 10
            }}>
              <div style={{display: "flex", alignItems: "center", gap: 10}}>
                <div className="av-mini" style={{
                  background: "var(--green-50)",
                  color: "var(--green-600)",
                  width: 32, height: 32, fontSize: 12
                }}>{b.initials}</div>
                <div style={{minWidth: 0, flex: 1}}>
                  <div style={{fontWeight: 600, fontSize: 13}}>{b.name}</div>
                  <div style={{fontSize: 11, color: "var(--text-3)"}}>{b.role}</div>
                </div>
                {b.overdue > 0 && (
                  <span className="pill rose">
                    <I.Warn size={10}/> {b.overdue}
                  </span>
                )}
              </div>
              <div style={{display: "flex", flexWrap: "wrap", gap: 4}}>
                {b.divisions.map(d => (
                  <span key={d} className="pill gray" style={{fontSize: 10}}>{d}</span>
                ))}
              </div>
              <div style={{display: "flex", gap: 16, alignItems: "baseline", marginTop: 2}}>
                <div>
                  <div style={{fontSize: 22, fontWeight: 600, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em"}}>{b.awaiting}</div>
                  <div style={{fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 500}}>Awaiting</div>
                </div>
                <div style={{width: 1, height: 24, background: "var(--border-soft)"}}/>
                <div>
                  <div style={{fontSize: 16, fontWeight: 600, color: "var(--text-3)", fontVariantNumeric: "tabular-nums"}}>{b.slotted}</div>
                  <div style={{fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 500}}>Slotted</div>
                </div>
                <div style={{width: 1, height: 24, background: "var(--border-soft)"}}/>
                <div>
                  <div style={{fontSize: 16, fontWeight: 600, color: "var(--text-3)", fontVariantNumeric: "tabular-nums"}}>{b.forecastWeekly}</div>
                  <div style={{fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 500}}>cs/wk</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search">
            <I.Search size={13}/>
            <input
              type="text"
              placeholder="Search UPC, item, vendor, buyer…"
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
                  padding: "5px 10px", borderRadius: 6, border: 0,
                  background: tab === t.key ? "#fff" : "transparent",
                  fontWeight: tab === t.key ? 600 : 500, fontSize: 12,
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
          <div style={{display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-3)"}}>
            Group by
            <select className="select" value={groupBy} onChange={e => setGroupBy(e.target.value)}>
              <option value="buyer">Buyer</option>
              <option value="vendor">Vendor</option>
              <option value="none">No grouping</option>
            </select>
          </div>
          <button className="btn"><I.Filter size={13}/> Filters</button>
        </div>

        {groups.length === 0 || visible.length === 0 ? (
          <div style={{textAlign: "center", padding: 40, color: "var(--text-3)"}}>
            No items match these filters.
          </div>
        ) : groups.map(g => (
          <div key={g.key}>
            {groupBy !== "none" && (
              <div className="subhead">
                {groupBy === "buyer" ? (() => {
                  const buyerObj = buyers.find(b => b.name === g.key) || { initials: "?", divisions: [] };
                  return (
                    <>
                      <div className="av-mini" style={{background: "var(--green-50)", color: "var(--green-600)", width: 20, height: 20, fontSize: 10}}>
                        {buyerObj.initials}
                      </div>
                      {g.key}
                      <span className="count">· {buyerObj.role || "Buyer"} · {(buyerObj.divisions || []).join(", ")}</span>
                    </>
                  );
                })() : (
                  <>
                    <I.Vendor size={12}/>
                    {g.key}
                  </>
                )}
                <span className="count">· {g.items.length} items</span>
                <div className="spacer"/>
                <button className="btn btn-sm">
                  {groupBy === "buyer" ? <><I.Send size={11}/> Nudge buyer</> : <>View vendor</>}
                </button>
              </div>
            )}
            <div className="table-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>UPC / GTIN</th>
                    {groupBy !== "vendor" && <th>Vendor</th>}
                    <th>Temp zone</th>
                    <th>Pack</th>
                    <th className="num">Case cost</th>
                    <th className="num">Cube</th>
                    <th className="num">Fcst wkly</th>
                    {groupBy !== "buyer" && <th>Division / Buyer</th>}
                    <th>Approved</th>
                    <th>Slot</th>
                    <th>SLA</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {g.items.map((h, idx) => {
                    const rowKey = h.id + "-" + h.division + "-" + idx;
                    const isSlotting = slotting === rowKey;
                    return (
                      <tr key={rowKey}>
                        <td>
                          <div style={{display: "flex", alignItems: "center", gap: 10}}>
                            <div className="thumb"/>
                            <div style={{minWidth: 0}}>
                              <div className="row-name" style={{whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden", maxWidth: 240}}>{h.desc}</div>
                              <div className="row-meta">{h.vendorSku} · {h.category}</div>
                            </div>
                          </div>
                        </td>
                        <td className="row-id">{h.id}</td>
                        {groupBy !== "vendor" && <td style={{fontSize: 12}}>{h.vendor}</td>}
                        <td>
                          <span className={"pill " + (h.tempZone === "Frozen" ? "blue" : h.tempZone === "Refrigerated" ? "violet" : "gray")}>
                            {h.tempZone}
                          </span>
                        </td>
                        <td>{h.pack}</td>
                        <td className="num">{h.caseCost}</td>
                        <td className="num">{h.cube}</td>
                        <td className="num">{h.forecastWeekly}</td>
                        {groupBy !== "buyer" && (
                          <td>
                            <div style={{display: "flex", alignItems: "center", gap: 6}}>
                              <div className="av-mini" style={{background: "#F3F4F6", color: "var(--text-2)", width: 20, height: 20, fontSize: 9.5}}>{h.buyerInitials}</div>
                              <div>
                                <div style={{fontSize: 12, fontWeight: 500}}>{h.division}</div>
                                <div className="row-meta">{h.buyer.split(" ")[0]}</div>
                              </div>
                            </div>
                          </td>
                        )}
                        <td>
                          <div style={{fontSize: 11.5}}>{h.approvedWhen}</div>
                          <div className="row-meta">by {h.approvedBy.split(" ")[0]}</div>
                        </td>
                        <td>
                          {h.status === "slotted" ? (
                            <span style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: 11.5,
                              color: "var(--green-700)",
                              background: "var(--green-50)",
                              padding: "2px 7px",
                              borderRadius: 5
                            }}>{h.assignedSlot}</span>
                          ) : isSlotting ? (
                            <input
                              className="input"
                              autoFocus
                              placeholder="e.g. FZ-04-118"
                              style={{maxWidth: 110, padding: "4px 8px", fontSize: 11.5, fontFamily: "var(--font-mono)"}}
                              onBlur={() => setSlotting(null)}
                              onKeyDown={e => { if (e.key === "Enter" || e.key === "Escape") setSlotting(null); }}
                            />
                          ) : (
                            <button className="btn btn-sm" onClick={() => setSlotting(rowKey)}>
                              <I.Plus size={11}/> Assign
                            </button>
                          )}
                        </td>
                        <td>
                          <span className={"pill " + h.slaLevel}><span className="dot"/>{h.slaLabel}</span>
                        </td>
                        <td>
                          <button className="icon-btn"><I.More size={13}/></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}

        <div style={{display: "flex", alignItems: "center", padding: "10px 14px", borderTop: "1px solid var(--border-soft)", fontSize: 12, color: "var(--text-3)"}}>
          Showing <b style={{color: "var(--text)", margin: "0 4px"}}>{visible.length}</b> of {handoffs.length} hand-offs
          <div style={{flex: 1}}/>
          <div style={{fontSize: 11.5}}>
            <span style={{color: "var(--text-4)"}}>Slot codes follow </span>
            <span style={{fontFamily: "var(--font-mono)"}}>ZONE-AISLE-BAY-LEVEL</span>
          </div>
        </div>
      </div>
    </div>
  );
}

window.BuyerHandoff = BuyerHandoff;
