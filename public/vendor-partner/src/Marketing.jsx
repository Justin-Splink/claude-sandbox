function Marketing() {
  const { MARKETING_PROGRAMS } = window.VP;
  const [filter, setFilter] = React.useState("all");
  const [showCreate, setShowCreate] = React.useState(false);
  const [successMsg, setSuccessMsg] = React.useState(null);

  const filtered = filter === "all" ? MARKETING_PROGRAMS
    : MARKETING_PROGRAMS.filter(p => p.status === filter);

  const counts = {
    all: MARKETING_PROGRAMS.length,
    active: MARKETING_PROGRAMS.filter(p => p.status === "active").length,
    planned: MARKETING_PROGRAMS.filter(p => p.status === "planned").length,
    completed: MARKETING_PROGRAMS.filter(p => p.status === "completed").length,
  };

  const statusPill = (s) => {
    if (s === "active") return <span className="pill pill-green"><span className="dot" /> Active</span>;
    if (s === "planned") return <span className="pill pill-cold"><span className="dot" /> Planned</span>;
    if (s === "completed") return <span className="pill pill-neutral">Completed</span>;
    return <span className="pill">{s}</span>;
  };

  const typePill = (t) => {
    if (t === "Display") return <span className="pill pill-violet">Display</span>;
    if (t === "Seasonal") return <span className="pill pill-warm">Seasonal</span>;
    if (t === "Rebate") return <span className="pill pill-green">Rebate</span>;
    if (t === "Ad/Circular") return <span className="pill pill-cold">Ad/Circular</span>;
    return <span className="pill">{t}</span>;
  };

  const fmtCurrency = (n) => {
    if (n >= 1000) return "$" + (n / 1000).toFixed(1) + "K";
    return "$" + n.toLocaleString();
  };

  const handleCreate = () => {
    setShowCreate(false);
    setSuccessMsg("Marketing program submitted. The Category Manager will review and confirm participation details.");
    setTimeout(() => setSuccessMsg(null), 6000);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Marketing Programs & Incentives</h1>
          <div className="page-sub">
            Create and track promotional programs, display programs, rebates, and ad placements across the distributor.
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}><I.Plus /> Create Program</button>
        </div>
      </div>

      {successMsg && (
        <div className="banner banner-info">
          <I.Check className="banner-icon" />
          <div>{successMsg}</div>
        </div>
      )}

      <div className="tabs">
        <button className={"tab" + (filter === "all" ? " active" : "")} onClick={() => setFilter("all")}>
          All Programs <span className="tab-count">{counts.all}</span>
        </button>
        <button className={"tab" + (filter === "active" ? " active" : "")} onClick={() => setFilter("active")}>
          Active <span className="tab-count">{counts.active}</span>
        </button>
        <button className={"tab" + (filter === "planned" ? " active" : "")} onClick={() => setFilter("planned")}>
          Planned <span className="tab-count">{counts.planned}</span>
        </button>
        <button className={"tab" + (filter === "completed" ? " active" : "")} onClick={() => setFilter("completed")}>
          Completed <span className="tab-count">{counts.completed}</span>
        </button>
      </div>

      {filtered.map(prog => {
        const spendPct = prog.budget > 0 ? (prog.spend / prog.budget * 100) : 0;
        return (
          <div className="program-card" key={prog.id}>
            <div className="program-card-header">
              <div>
                <div className="program-name">{prog.name}</div>
                <div className="program-meta">
                  {typePill(prog.type)}
                  <span style={{ color: "var(--muted-2)" }}>|</span>
                  {statusPill(prog.status)}
                  <span style={{ color: "var(--muted-2)" }}>|</span>
                  <span>{prog.startDate} — {prog.endDate}</span>
                </div>
              </div>
              <button className="btn btn-sm"><I.More /> Details</button>
            </div>
            <div className="program-card-body">
              <div style={{ fontSize: 12.5, color: "var(--ink-2)", marginBottom: 14, lineHeight: 1.5 }}>
                {prog.description}
              </div>
              <div className="program-kpis">
                <div>
                  <div className="program-kpi-label">Budget</div>
                  <div className="program-kpi-value">{fmtCurrency(prog.budget)}</div>
                </div>
                <div>
                  <div className="program-kpi-label">Spend to Date</div>
                  <div className="program-kpi-value">{fmtCurrency(prog.spend)}</div>
                  {prog.budget > 0 && (
                    <div className="progress-bar" style={{ marginTop: 6 }}>
                      <div style={{
                        width: spendPct + "%",
                        background: spendPct > 90 ? "var(--rust-ink)" : "var(--emerald-ink)",
                      }} />
                    </div>
                  )}
                </div>
                <div>
                  <div className="program-kpi-label">Divisions</div>
                  <div className="program-kpi-value">{prog.divisions.length}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{prog.divisions.join(", ")}</div>
                </div>
              </div>
            </div>
            <div className="program-card-footer">
              <I.Tag size={12} />
              <span>Incentive: {prog.incentive}</span>
              <span style={{ color: "var(--muted-2)" }}>|</span>
              <span>Items: {prog.items.join(", ")}</span>
            </div>
          </div>
        );
      })}

      {filtered.length === 0 && (
        <div className="panel">
          <div className="empty">No programs match this filter.</div>
        </div>
      )}

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Create Marketing Program</div>
              <button className="modal-close" onClick={() => setShowCreate(false)}><I.Close /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Program Name</label>
                <input className="form-input" placeholder="e.g. Q4 Holiday Display Program" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Program Type</label>
                  <select className="form-input">
                    <option>Display</option>
                    <option>Seasonal</option>
                    <option>Rebate</option>
                    <option>Ad/Circular</option>
                    <option>Scan-Back</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Budget</label>
                  <input className="form-input" type="number" placeholder="0" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input className="form-input" type="date" />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input className="form-input" type="date" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input" placeholder="Describe the program, placement, and goals..."></textarea>
              </div>
              <div className="form-group">
                <label className="form-label">Incentive Details</label>
                <input className="form-input" placeholder="e.g. Free-fill first case + 5% scan-back" />
              </div>
              <div className="form-group">
                <label className="form-label">Target Divisions</label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                  {["Farmingdale", "Chickopee", "Rockville", "Philadelphia", "Tampa"].map(d => (
                    <label key={d} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, cursor: "pointer" }}>
                      <input type="checkbox" defaultChecked={d !== "Tampa"} /> {d}
                    </label>
                  ))}
                </div>
              </div>
              <div className="upload-area" style={{ marginTop: 4 }}>
                <div className="upload-icon"><I.Doc size={20} /></div>
                <div className="upload-label">Attach program materials</div>
                <div className="upload-hint">Planograms, display specs, program terms, etc.</div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate}>Submit Program</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

window.Marketing = Marketing;
