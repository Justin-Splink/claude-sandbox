// === Pending Queue — VP Purchasing review surface ===

function PendingQueue({ openVendor }) {
  const { PENDING_VENDORS } = window.NCD;
  const [source, setSource] = React.useState("all");
  const [type, setType] = React.useState("all");
  const [selected, setSelected] = React.useState(new Set());

  const filtered = PENDING_VENDORS.filter(v => {
    if (source === "warm" && v.source !== "warm_invite") return false;
    if (source === "cold" && v.source !== "cold_web") return false;
    if (type !== "all" && v.type !== type) return false;
    return true;
  });

  const warmCount = PENDING_VENDORS.filter(v => v.source === "warm_invite").length;
  const coldCount = PENDING_VENDORS.filter(v => v.source === "cold_web").length;

  const toggle = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };
  const toggleAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map(v => v.id)));
  };
  const clear = () => setSelected(new Set());

  return (
    <div className="page" data-screen-label="02 Pending Queue">
      <div className="page-header">
        <div>
          <h1 className="page-title">My review queue</h1>
          <div className="page-sub">
            You're the only approval authority for new vendors. Warm invites are pre-attributed by your category managers — review and assign. Cold submissions you can bulk-triage; most won't pursue.
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost"><I.Filter /> Saved views</button>
          <button className="btn"><I.ExtLink /> Open as marketing list</button>
        </div>
      </div>

      <div className="banner banner-info">
        <I.Info className="banner-icon" />
        <div>
          <strong>Warm invites are visually striped and sorted first.</strong> When a category manager generates an invite link from their pipeline view, the invite token attributes them as the lead CM — you can override on approve, but the default is correct.
        </div>
      </div>

      {selected.size === 0 ? (
        <div className="table-toolbar">
          <button className={"filter-chip" + (source === "all" ? " active" : "")} onClick={() => setSource("all")}>All <span className="num">{PENDING_VENDORS.length}</span></button>
          <button className={"filter-chip" + (source === "warm" ? " active" : "")} onClick={() => setSource("warm")}>Warm invite <span className="num">{warmCount}</span></button>
          <button className={"filter-chip" + (source === "cold" ? " active" : "")} onClick={() => setSource("cold")}>Cold web <span className="num">{coldCount}</span></button>
          <div className="toolbar-divider" />
          <button className={"filter-chip" + (type === "inventory" ? " active" : "")} onClick={() => setType(type === "inventory" ? "all" : "inventory")}>Inventory only</button>
          <button className={"filter-chip" + (type === "expense" ? " active" : "")} onClick={() => setType(type === "expense" ? "all" : "expense")}>Expense only</button>
          <div style={{ flex: 1 }} />
          <span style={{ color: "var(--muted)", fontSize: 12 }}>Sort:</span>
          <select className="inline">
            <option>Warm first, then age</option>
            <option>Age (oldest first)</option>
            <option>Vendor name</option>
          </select>
        </div>
      ) : (
        <div className="bulk-bar">
          <span className="count">{selected.size}</span>
          <span>selected</span>
          <div className="spacer" />
          <button><I.User /> Assign CM…</button>
          <button><I.Check /> Approve all</button>
          <button><I.X /> Reject &amp; archive</button>
          <button onClick={clear} className="btn-ghost">Clear</button>
        </div>
      )}

      <div className="table-wrap with-toolbar">
        <table className="table">
          <thead>
            <tr>
              <th className="col-check">
                <input type="checkbox" className="sleek" checked={selected.size > 0 && selected.size === filtered.length} onChange={toggleAll} />
              </th>
              <th>Vendor</th><th>Source</th><th>Type</th><th>Category</th><th>Docs</th><th>Aged</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(v => {
              const cd = v.complianceDocs || {};
              const coiExpired = cd.coi?.expired;
              return (
                <tr key={v.id} className={(v.source === "warm_invite" ? "row-warm-stripe " : "") + (selected.has(v.id) ? "selected" : "")} onClick={() => openVendor(v)}>
                  <td className="col-check" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" className="sleek" checked={selected.has(v.id)} onChange={() => toggle(v.id)} />
                  </td>
                  <td>
                    <div className="cell-primary">{v.dba || v.legalName}</div>
                    <div className="cell-sub">
                      {v.legalName !== (v.dba || v.legalName) && <span>{v.legalName} · </span>}
                      <span className="mono" style={{ color: "var(--muted-2)" }}>{v.id}</span>
                    </div>
                  </td>
                  <td>
                    {v.source === "warm_invite" ? (
                      <div className="vendor-stack">
                        <span className="pill pill-warm" style={{ alignSelf: "flex-start" }}><span className="dot" />Warm invite</span>
                        <span style={{ fontSize: 11, color: "var(--muted)" }}>via {v.invitedByName}</span>
                      </div>
                    ) : (
                      <span className="pill pill-cold"><span className="dot" />Cold web</span>
                    )}
                  </td>
                  <td>
                    <span className={"pill " + (v.type === "expense" ? "pill-neutral" : "pill-violet")}>
                      {v.type === "expense" ? "Expense" : "Inventory"}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: 12.5 }}>{v.category}</div>
                    <div className="cell-sub">{v.productHint}</div>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                      <span style={{ fontFamily: "var(--mono)", fontSize: 10, padding: "1px 5px", borderRadius: 3, border: "1px solid", color: cd.w9?.onFile ? "var(--emerald-ink)" : "var(--rust-ink)", borderColor: cd.w9?.onFile ? "oklch(0.85 0.04 155)" : "oklch(0.85 0.04 30)", background: cd.w9?.onFile ? "var(--emerald-soft)" : "var(--rust-soft)" }}>W-9</span>
                      <span style={{ fontFamily: "var(--mono)", fontSize: 10, padding: "1px 5px", borderRadius: 3, border: "1px solid", color: coiExpired ? "var(--rust-ink)" : cd.coi?.onFile ? "var(--emerald-ink)" : "var(--rust-ink)", borderColor: coiExpired ? "oklch(0.85 0.04 30)" : cd.coi?.onFile ? "oklch(0.85 0.04 155)" : "oklch(0.85 0.04 30)", background: coiExpired ? "var(--rust-soft)" : cd.coi?.onFile ? "var(--emerald-soft)" : "var(--rust-soft)" }}>COI{coiExpired && " ⚑"}</span>
                    </div>
                    {coiExpired && <div style={{ fontSize: 10, color: "var(--rust-ink)", marginTop: 3, fontFamily: "var(--mono)" }}>COI expired</div>}
                  </td>
                  <td className="col-mono">{v.daysAged}d</td>
                  <td style={{ textAlign: "right", width: 1, whiteSpace: "nowrap" }} onClick={(e) => e.stopPropagation()}>
                    <div className="row-actions">
                      <button className="btn btn-sm btn-success" title="Approve" onClick={() => openVendor(v)}><I.Check /></button>
                      <button className="btn btn-sm btn-danger" title="Reject"><I.X /></button>
                      <button className="btn btn-sm btn-ghost" title="More"><I.More /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 16, fontSize: 11, color: "var(--muted)", fontFamily: "var(--mono)", display: "flex", justifyContent: "space-between" }}>
        <span>Showing {filtered.length} of {PENDING_VENDORS.length}</span>
        <span>Auto-archive cold &gt;14d: <span style={{ color: "var(--ink-2)" }}>enabled</span></span>
      </div>
    </div>
  );
}

window.PendingQueue = PendingQueue;
