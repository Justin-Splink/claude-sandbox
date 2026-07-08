// === Pipeline overview — VP Purchasing landing page ===

function Pipeline({ goto, openVendor }) {
  const { PIPELINE, ACTIVITY, PENDING_VENDORS, IN_FLIGHT } = window.NCD;
  const warmCount = PENDING_VENDORS.filter(v => v.source === "warm_invite").length;
  const coldCount = PENDING_VENDORS.filter(v => v.source === "cold_web").length;
  const oldestCold = Math.max(...PENDING_VENDORS.filter(v => v.source === "cold_web").map(v => v.daysAged));

  return (
    <div className="page" data-screen-label="01 Pipeline">
      <div className="page-header">
        <div>
          <h1 className="page-title">Vendor pipeline</h1>
          <div className="page-sub">
            Monday, May 25 — 12 vendors are waiting on you. 3 came in warm through your category managers; 9 are cold-web submissions and the oldest is {oldestCold} days old.
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost"><I.Calendar /> Week</button>
          <button className="btn"><I.Plus /> New warm invite</button>
        </div>
      </div>

      <div className="pipeline-grid">
        {PIPELINE.map((s) => (
          <button
            key={s.key}
            className={"pipeline-stage" + (s.attention ? " attention" : "")}
            onClick={() => {
              if (s.key === "my_review" || s.key === "inbound") goto("pending");
              else if (s.key === "active") goto("active");
              else goto("inflight");
            }}
            style={{ textAlign: "left", cursor: "pointer", border: "1px solid var(--border)" }}
          >
            <div className="stage-label">{s.label}</div>
            <div className="stage-count">{s.count}</div>
            <div className="stage-meta">{s.sub}</div>
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 24 }}>
        <div className="channel-card warm">
          <div style={{ flex: 1 }}>
            <div className="lbl">Warm invites</div>
            <div className="num">{warmCount}</div>
            <div className="desc">Pre-attributed via CMs. Default to approve unless terms don't match.</div>
          </div>
          <span className="pill pill-warm"><span className="dot"></span>priority</span>
        </div>
        <div className="channel-card cold">
          <div style={{ flex: 1 }}>
            <div className="lbl">Cold submissions</div>
            <div className="num">{coldCount}</div>
            <div className="desc">Public web funnel. Triage in bulk; most reject silently.</div>
          </div>
          <span className="pill pill-cold"><span className="dot"></span>review</span>
        </div>
        <div className="channel-card">
          <div style={{ flex: 1 }}>
            <div className="lbl">Today</div>
            <div className="num" style={{ color: "var(--ink)" }}>7</div>
            <div className="desc">Approvals you've completed today (4 warm · 3 bulk-rejects).</div>
          </div>
          <span className="pill pill-green"><span className="dot"></span>on pace</span>
        </div>
      </div>

      <div className="dash-split">
        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Up next — warm invites</div>
              <div className="panel-sub" style={{ marginTop: 2 }}>Pre-attributed by your category managers</div>
            </div>
            <button className="btn btn-sm btn-ghost" onClick={() => goto("pending")}>
              Open full queue <I.Chevron />
            </button>
          </div>
          <table className="table">
            <thead>
              <tr><th>Vendor</th><th>Invited by</th><th>Category</th><th>Aged</th><th></th></tr>
            </thead>
            <tbody>
              {PENDING_VENDORS.filter(v => v.source === "warm_invite").map(v => (
                <tr key={v.id} className="row-warm-stripe" onClick={() => openVendor(v)}>
                  <td>
                    <div className="cell-primary">{v.dba || v.legalName}</div>
                    <div className="cell-sub">{v.legalName !== (v.dba || v.legalName) ? v.legalName : v.productHint}</div>
                  </td>
                  <td><span className="pill pill-warm">{v.invitedByName}</span></td>
                  <td className="col-muted">{v.category}</td>
                  <td className="col-mono">{v.daysAged}d</td>
                  <td style={{ width: 1 }}>
                    <div className="row-actions">
                      <button className="btn btn-sm btn-success" onClick={(e) => { e.stopPropagation(); openVendor(v); }}><I.Check /></button>
                      <button className="btn btn-sm btn-danger" onClick={(e) => e.stopPropagation()}><I.X /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Activity</div>
              <div className="panel-sub" style={{ marginTop: 2 }}>Last 24 hours · all stages</div>
            </div>
            <button className="btn btn-sm btn-ghost"><I.More /></button>
          </div>
          <div className="activity">
            {ACTIVITY.map(a => (
              <div key={a.id} className="activity-item">
                <div className={"activity-icon " + a.type}>
                  {a.type === "approve" && <I.Check size={12} />}
                  {a.type === "reject" && <I.X size={12} />}
                  {a.type === "assign" && <I.Arrow size={12} />}
                  {a.type === "activate" && <I.Dot size={12} />}
                  {a.type === "submit" && <I.Plus size={12} />}
                </div>
                <div className="activity-body">
                  <strong>{a.target}</strong>
                  <span className="who"> — {a.detail}</span>
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{a.who}</div>
                </div>
                <div className="activity-time">{a.t}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">In-flight after approval</div>
              <div className="panel-sub" style={{ marginTop: 2 }}>Handed off — your job's done, monitoring only</div>
            </div>
            <button className="btn btn-sm btn-ghost" onClick={() => goto("inflight")}>
              Open full list <I.Chevron />
            </button>
          </div>
          <table className="table">
            <thead>
              <tr><th>Vendor</th><th>Type</th><th>Stage</th><th>Assigned</th><th>Days in stage</th><th>Progress</th></tr>
            </thead>
            <tbody>
              {IN_FLIGHT.map(v => {
                const cm = window.NCD.CATEGORY_MANAGERS.find(c => c.id === v.assignedCM);
                const stalled = v.daysInStage >= 3;
                return (
                  <tr key={v.id}>
                    <td>
                      <div className="cell-primary">{v.dba || v.legalName}</div>
                      <div className="cell-sub">{v.legalName}</div>
                    </td>
                    <td>
                      <span className={"pill " + (v.type === "expense" ? "pill-neutral" : "pill-violet")}>
                        {v.type === "expense" ? "Expense" : "Inventory"}
                      </span>
                    </td>
                    <td>
                      <span className={"pill " + (v.stage === "cm_review" ? "pill-cold" : v.stage === "ap_setup" ? "pill-violet" : "pill-green")}>{v.stageLabel}</span>
                    </td>
                    <td className="col-muted">{cm ? cm.name : v.stage === "ap_setup" ? "Amanda Cho · AP" : "—"}</td>
                    <td className={"col-mono " + (stalled ? "" : "col-muted")} style={stalled ? { color: "var(--rust-ink)", fontWeight: 500 } : {}}>
                      {v.daysInStage}d {stalled && "⚑"}
                    </td>
                    <td style={{ width: 160 }}>
                      {v.stage === "item_upload" ? (
                        <div>
                          <div className="col-mono col-muted" style={{ fontSize: 11, marginBottom: 3 }}>
                            {v.itemsUploaded} / {v.itemsExpected} items
                          </div>
                          <div style={{ height: 4, background: "var(--surface-2)", borderRadius: 2, overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${(v.itemsUploaded / v.itemsExpected) * 100}%`, background: "var(--emerald)" }} />
                          </div>
                        </div>
                      ) : (
                        <span className="col-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

window.Pipeline = Pipeline;
