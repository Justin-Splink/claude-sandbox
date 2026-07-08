// === Vendor Detail — full record with lifecycle + history ===

function VendorDetail({ goBack }) {
  const v = window.NCD.VENDOR_DETAIL;
  const [tab, setTab] = React.useState("overview");

  const stages = [
    { key: "submit", label: "Submitted", date: "Aug 14, 2018", actor: "Inbound — direct meeting" },
    { key: "approve", label: "Approved by VP", date: "Aug 14, 2018", actor: "VP Purchasing" },
    { key: "cm", label: "CM Review", date: "Aug 15, 2018", actor: "Micah Stein · CM Snacks & Confection", detail: "Terms confirmed: Net 30; saleable returns 60d" },
    { key: "ap", label: "AP Setup", date: "Aug 16, 2018", actor: "Amanda Cho · AP", detail: "W-9, COI, agreement, remit-to, banking" },
    { key: "items", label: "Item Upload", date: "Aug 17, 2018", actor: "Vendor self-service portal", detail: "96 SKUs uploaded over 3 weeks" },
    { key: "active", label: "Active", date: "Sep 8, 2018", actor: "Continuous", detail: "All divisions except Tampa" },
  ];

  return (
    <div className="page" data-screen-label="04 Vendor Detail">
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, fontFamily: "var(--mono)", fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
        <button className="btn btn-sm btn-ghost" onClick={goBack}>← Active vendors</button>
        <span>/</span>
        <span style={{ color: "var(--ink)" }}>{v.dba || v.legalName}</span>
      </div>

      <div className="page-header" style={{ alignItems: "flex-start", marginBottom: 16 }}>
        <div>
          <div className="tag-row" style={{ marginBottom: 8 }}>
            <span className="pill pill-green"><span className="dot" />Active</span>
            <span className="pill pill-violet">Manufacturer</span>
            <span className="pill pill-cold">Purchasing</span>
            <span className="pill pill-neutral mono" style={{ fontSize: 10 }}>{v.id}</span>
          </div>
          <h1 className="page-title" style={{ marginBottom: 6 }}>{v.legalName}</h1>
          <div className="page-sub" style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <span>Approved by {v.approver} · {v.approvedAt}</span>
            <span>·</span>
            <span>Lead CM: {v.assignedCM}</span>
            <span>·</span>
            <span>Broker: {v.broker}</span>
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost"><I.History /> Audit log</button>
          <button className="btn"><I.Doc /> Documents</button>
          <button className="btn btn-danger">Deactivate</button>
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 20 }}>
        {[
          { k: "overview", label: "Overview" },
          { k: "lifecycle", label: "Lifecycle" },
          { k: "history", label: "Change history", count: v.history.length },
          { k: "contacts", label: "Contacts", count: v.contacts.length },
        ].map(t => (
          <button key={t.k} className={"tab" + (tab === t.k ? " active" : "")} onClick={() => setTab(t.k)}>
            {t.label}{typeof t.count === "number" && <span className="tab-count">{t.count}</span>}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="detail-grid">
          <div>
            <div className="panel" style={{ marginBottom: 16 }}>
              <div className="panel-header">
                <div className="panel-title">Commercial</div>
                <div className="panel-sub">CM editable</div>
              </div>
              <div className="drawer-section" style={{ borderBottom: "none" }}>
                <dl className="field-grid">
                  <dt>Payment terms</dt><dd>{v.productOrderingPayment?.netTerms || "Net 30"}</dd>
                  <dt>Damage allowance</dt><dd>{v.guarantees.damageAllowance}</dd>
                  <dt>Returns</dt><dd>{v.guarantees.returns}</dd>
                  <dt>Broker of record</dt><dd>{v.broker}</dd>
                  <dt>Rebate programs</dt><dd>{v.rebatePrograms.map(r => r.name).join(", ")}</dd>
                </dl>
              </div>
            </div>

            <div className="panel">
              <div className="panel-header">
                <div className="panel-title">AP & financial</div>
                <div className="panel-sub">AP editable · Procurement read-only</div>
              </div>
              <div className="drawer-section" style={{ borderBottom: "none" }}>
                <dl className="field-grid">
                  <dt>Vendor of record</dt><dd>{v.legalName}</dd>
                  <dt>DBA</dt><dd>{v.dba || "—"}</dd>
                  <dt>Remit-to</dt><dd className="mono">{v.remitTo?.payableTo}</dd>
                  <dt>W-9</dt><dd>On file · uploaded {v.complianceDocs?.w9?.uploaded}</dd>
                  <dt>COI</dt><dd>On file · expires {v.complianceDocs?.coi?.expiry}</dd>
                  <dt>Vendor agreement</dt><dd>{v.complianceDocs?.vendorAgreement?.version}</dd>
                </dl>
              </div>
            </div>
          </div>

          <div>
            <div className="panel" style={{ marginBottom: 16 }}>
              <div className="panel-header">
                <div className="panel-title">At a glance</div>
              </div>
              <div className="drawer-section" style={{ borderBottom: "none" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div>
                    <div className="stage-label">Active items</div>
                    <div style={{ fontSize: 22, fontWeight: 500 }}>{v.activeItems}</div>
                  </div>
                  <div>
                    <div className="stage-label">Divisions</div>
                    <div style={{ fontSize: 22, fontWeight: 500 }}>{v.divisions.length} / 5</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-header">
                <div className="panel-title">Documents</div>
                <div className="panel-sub">4 of 4</div>
              </div>
              <div className="drawer-section" style={{ borderBottom: "none" }}>
                <div className="doc-list">
                  <div className="doc-row"><I.Doc /> <div className="doc-name">W-9</div><div className="doc-meta">11/02/2024</div></div>
                  <div className="doc-row"><I.Doc /> <div className="doc-name">COI</div><div className="doc-meta">exp 11/04/2026</div></div>
                  <div className="doc-row"><I.Doc /> <div className="doc-name">Vendor agreement v3.2</div><div className="doc-meta">11/02/2024</div></div>
                  <div className="doc-row"><I.Doc /> <div className="doc-name">Banking / ACH</div><div className="doc-meta">on file</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "lifecycle" && (
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Onboarding lifecycle</div>
            <div className="panel-sub">State transitions are append-only</div>
          </div>
          <div style={{ padding: "20px 24px" }}>
            <div className="lifecycle-timeline">
              {stages.map((s, i) => {
                const status = i === stages.length - 1 ? "current" : "done";
                return (
                  <div key={s.key} className="lc-item">
                    <div className={"lc-dot " + status}></div>
                    <div className={"lc-stage " + status}>{s.label}</div>
                    <div className="lc-meta">{s.date} · {s.actor}</div>
                    {s.detail && <div className="lc-detail">{s.detail}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === "history" && (
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Change history</div>
            <div className="panel-sub">Append-only · drives reporting attribution</div>
          </div>
          {v.history.map((h, i) => (
            <div key={i} className="history-row">
              <div className="history-date">{h.date}</div>
              <div>
                <div style={{ fontWeight: 500, marginBottom: 2 }}>{h.change}</div>
                <div className="before-after">
                  <span className="before">{h.before}</span>
                  <span className="arrow">→</span>
                  <span className="after">{h.after}</span>
                </div>
              </div>
              <div className="history-actor">{h.actor} · {h.actorRole}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "contacts" && (
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Vendor-side contacts</div>
          </div>
          <table className="table">
            <thead>
              <tr><th>Role</th><th>Name</th><th>Email</th><th>Phone</th></tr>
            </thead>
            <tbody>
              {v.contacts.map(c => (
                <tr key={c.role} style={{ cursor: "default" }}>
                  <td><span className="pill pill-neutral">{c.role}</span></td>
                  <td className="cell-primary">{c.name}</td>
                  <td className="col-mono">{c.email}</td>
                  <td className="col-muted">{c.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

window.VendorDetail = VendorDetail;
