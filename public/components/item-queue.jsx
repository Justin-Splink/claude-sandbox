// Item Approval Queue — first-pass yes/no
const { useState: useStateIQ, useMemo } = React;

function ValidationBar({ score, level }) {
  return (
    <div className="validation">
      <div className="bar">
        <span className={level === "amber" ? "amber" : level === "rose" ? "rose" : ""} style={{width: score + "%"}}/>
      </div>
      <span className="num" style={{fontVariantNumeric: "tabular-nums", color: "var(--text-2)"}}>{score}</span>
    </div>
  );
}

function ItemQueue({ batch, items, onOpenItem, onBack, onApproveSelected, onRejectSelected, onAssignSelected }) {
  const [selected, setSelected] = useStateIQ(new Set());
  const [filter, setFilter] = useStateIQ("all"); // all | clean | issues
  const [search, setSearch] = useStateIQ("");

  const visible = useMemo(() => {
    return items.filter(it => {
      if (filter === "clean" && it.validation.level !== "green") return false;
      if (filter === "issues" && it.validation.level === "green") return false;
      if (search) {
        const q = search.toLowerCase();
        return it.desc.toLowerCase().includes(q) || it.id.includes(q) || it.vendorSku.toLowerCase().includes(q);
      }
      return true;
    });
  }, [items, filter, search]);

  const allChecked = visible.length > 0 && visible.every(it => selected.has(it.id));
  const someChecked = visible.some(it => selected.has(it.id)) && !allChecked;

  const toggleAll = () => {
    const next = new Set(selected);
    if (allChecked) visible.forEach(it => next.delete(it.id));
    else visible.forEach(it => next.add(it.id));
    setSelected(next);
  };

  const toggleOne = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  return (
    <div className="page">
      <div className="crumbs">
        <a onClick={onBack}>Dashboard</a>
        <span className="sep">/</span>
        <a onClick={onBack}>Item approvals</a>
        <span className="sep">/</span>
        <span className="current">{batch.vendor} · {batch.id}</span>
      </div>

      <div className="page-header">
        <button className="btn" onClick={onBack}><I.Back size={13}/> Back</button>
        <div>
          <div className="page-title" style={{display: "flex", alignItems: "center", gap: 10}}>
            {batch.vendor}
            <span className="pill gray"><span className="dot"/>{batch.id}</span>
          </div>
          <div className="page-subtitle">
            First-pass approval · {batch.items} items submitted {batch.submitted} by {batch.submittedBy.split('·')[1]?.trim()}
          </div>
        </div>
        <div className="page-header-spacer"/>
        <div className="page-header-actions">
          <button className="btn"><I.Download size={13}/> Export CSV</button>
          <button className="btn"><I.Comment size={13}/> Message vendor</button>
        </div>
      </div>

      {/* Summary strip */}
      <div className="stats" style={{gridTemplateColumns: "repeat(4, 1fr)", marginBottom: 16}}>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon green"><I.Items size={14}/></div>
            Pending first-pass
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{items.length}</div>
        </div>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon teal"><I.CheckCircle size={14}/></div>
            Clean validation
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{items.filter(i => i.validation.level === "green").length}</div>
        </div>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon amber"><I.Warn size={14}/></div>
            Needs attention
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{items.filter(i => i.validation.level !== "green").length}</div>
        </div>
        <div className="stat" style={{padding: "14px 16px"}}>
          <div className="stat-head" style={{fontSize: 12}}>
            <div className="stat-icon blue"><I.Image size={14}/></div>
            With spec & photos
          </div>
          <div className="stat-value" style={{fontSize: 22}}>{items.filter(i => i.hasSpec && i.hasPhotos > 0).length}</div>
        </div>
      </div>

      <div className="card">
        {/* Toolbar */}
        <div className="toolbar">
          <div className="search">
            <I.Search size={13}/>
            <input
              type="text"
              placeholder="Search UPC, SKU, description…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div style={{display: "flex", gap: 4, padding: 2, background: "#F4F4F5", borderRadius: 8}}>
            {[
              ["all", "All items", items.length],
              ["clean", "Clean", items.filter(i => i.validation.level === "green").length],
              ["issues", "Issues", items.filter(i => i.validation.level !== "green").length]
            ].map(([k, label, n]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                style={{
                  padding: "5px 10px",
                  borderRadius: 6,
                  border: 0,
                  background: filter === k ? "#fff" : "transparent",
                  fontWeight: filter === k ? 600 : 500,
                  fontSize: 12,
                  color: filter === k ? "var(--text)" : "var(--text-3)",
                  boxShadow: filter === k ? "0 1px 2px rgba(0,0,0,0.06)" : "none"
                }}
              >
                {label} <span style={{color: "var(--text-4)"}}>· {n}</span>
              </button>
            ))}
          </div>
          <div className="spacer"/>
          <select className="select"><option>All customers</option><option>Polep</option><option>HLA</option><option>Century</option><option>Colonial</option><option>Allen</option></select>
          <select className="select"><option>Sort: validation</option><option>Sort: case cost</option><option>Sort: SKU</option></select>
          <button className="btn"><I.Filter size={13}/> Filters</button>
        </div>

        {/* Bulk bar (only when items selected) */}
        {selected.size > 0 && (
          <div className="bulk-bar">
            <I.Check size={14}/>
            <span><b>{selected.size}</b> item{selected.size > 1 ? "s" : ""} selected</span>
            <span style={{color: "var(--text-3)", fontWeight: 400, marginLeft: 8}}>
              · routes to <b style={{color: "var(--text)"}}>Polep &amp; Allen</b> buyers
            </span>
            <div className="spacer"/>
            <button className="btn btn-sm" onClick={() => setSelected(new Set())}>Clear</button>
            <button className="btn btn-sm" onClick={() => onAssignSelected([...selected])}>
              <I.Buyers size={12}/> Assign
            </button>
            <button className="btn btn-sm btn-danger" onClick={() => onRejectSelected(selected)}>
              <I.X size={12}/> Reject &amp; send back
            </button>
            <button className="btn btn-sm btn-primary" onClick={() => onApproveSelected(selected)}>
              <I.Check size={12}/> Approve {selected.size} item{selected.size > 1 ? "s" : ""}
            </button>
          </div>
        )}

        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th style={{width: 36}}>
                  <input type="checkbox"
                    className={"cbx" + (someChecked ? " indeterminate" : "")}
                    checked={allChecked}
                    onChange={toggleAll}/>
                </th>
                <th>Item</th>
                <th>UPC / GTIN</th>
                <th>Pack</th>
                <th className="num">Case cost</th>
                <th className="num">Unit</th>
                <th>Tie × Hi</th>
                <th className="num">Cube</th>
                <th>Validation</th>
                <th>Files</th>
                <th>Primary Buyer</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visible.map(it => (
                <tr key={it.id}
                    className={"clickable" + (selected.has(it.id) ? " selected" : "")}
                    onClick={(e) => {
                      if (e.target.type === "checkbox") return;
                      onOpenItem(it.id);
                    }}>
                  <td onClick={e => e.stopPropagation()}>
                    <input type="checkbox" className="cbx"
                      checked={selected.has(it.id)}
                      onChange={() => toggleOne(it.id)}/>
                  </td>
                  <td>
                    <div style={{display: "flex", alignItems: "center", gap: 10}}>
                      <div className="thumb"/>
                      <div style={{minWidth: 0}}>
                        <div className="row-name" style={{whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden", maxWidth: 280}}>{it.desc}</div>
                        <div className="row-meta">{it.vendorSku} · {it.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td className="row-id">{it.id}</td>
                  <td>{it.pack}</td>
                  <td className="num">{it.caseCost}</td>
                  <td className="num">{it.unitCost}</td>
                  <td className="num">{it.tieHi}</td>
                  <td className="num">{it.cube}</td>
                  <td><ValidationBar score={it.validation.score} level={it.validation.level}/></td>
                  <td>
                    <div style={{display: "flex", gap: 4, alignItems: "center"}}>
                      <span title="Spec sheet" style={{color: it.hasSpec ? "var(--green-600)" : "var(--text-4)"}}>
                        <I.Doc size={13}/>
                      </span>
                      <span title="Photos" style={{display: "inline-flex", alignItems: "center", gap: 2, color: it.hasPhotos ? "var(--blue-600)" : "var(--text-4)"}}>
                        <I.Image size={13}/>
                        <span style={{fontSize: 11, fontVariantNumeric: "tabular-nums"}}>{it.hasPhotos}</span>
                      </span>
                    </div>
                  </td>
                  <td>
                    {(() => {
                      const d = Array.isArray(it.division) ? it.division[0] : it.division;
                      const buyer = (window.APP_DATA.buyers || []).find(b => (b.divisions || []).includes(d));
                      return (
                        <div style={{display: "flex", alignItems: "center", gap: 6}}>
                          <div className="av-mini" style={{background: "#F3F4F6", color: "var(--text-2)", width: 22, height: 22, fontSize: 10}}>{buyer ? buyer.initials : "?"}</div>
                          <div style={{minWidth: 0}}>
                            <div style={{fontSize: 12.5, fontWeight: 500, lineHeight: 1.2}}>{buyer ? buyer.name : "—"}</div>
                            <div className="row-meta" style={{marginTop: 0}}>{d}</div>
                          </div>
                        </div>
                      );
                    })()}
                  </td>
                  <td onClick={e => e.stopPropagation()}>
                    <div style={{display: "flex", gap: 4}}>
                      <button className="icon-btn" title="Approve" onClick={() => { const s = new Set([it.id]); onApproveSelected(s); }}>
                        <I.Check size={13}/>
                      </button>
                      <button className="icon-btn" title="Reject" onClick={() => { const s = new Set([it.id]); onRejectSelected(s); }}>
                        <I.X size={13}/>
                      </button>
                      <button className="icon-btn" title="Open" onClick={() => onOpenItem(it.id)}>
                        <I.ChevronRight size={13}/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr><td colSpan={12} style={{textAlign: "center", padding: 40, color: "var(--text-3)"}}>
                  No items match these filters.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div style={{display: "flex", alignItems: "center", padding: "10px 14px", borderTop: "1px solid var(--border-soft)", fontSize: 12, color: "var(--text-3)"}}>
          Showing <b style={{color: "var(--text)", margin: "0 4px"}}>{visible.length}</b> of {items.length} items
          <div style={{flex: 1}}/>
          <div style={{display: "flex", gap: 4}}>
            <button className="btn btn-sm" disabled>‹ Prev</button>
            <button className="btn btn-sm">Next ›</button>
          </div>
        </div>
      </div>
    </div>
  );
}

window.ItemQueue = ItemQueue;
