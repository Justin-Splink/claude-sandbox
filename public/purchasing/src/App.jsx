// === App shell — view router ===

function App() {
  const [view, setView] = React.useState("pipeline");
  const [drawerVendor, setDrawerVendor] = React.useState(null);

  const counts = {
    pending: window.NCD.PENDING_VENDORS.length,
    inflight: window.NCD.IN_FLIGHT.length,
    active: window.NCD.ACTIVE_VENDORS.filter(v => v.status === "active").length,
    products: window.NCD.PRODUCTS.length,
  };

  React.useEffect(() => {
    const handler = () => setView("detail");
    window.addEventListener("ncd-open-detail", handler);
    return () => window.removeEventListener("ncd-open-detail", handler);
  }, []);

  const crumbs = {
    pipeline:  ["Purchasing", "Vendor Onboarding", "Pipeline"],
    pending:   ["Purchasing", "Vendor Onboarding", "My Review"],
    inflight:  ["Purchasing", "Vendor Onboarding", "In-Flight"],
    active:    ["Purchasing", "Vendor Mgmt"],
    pim:       ["Purchasing", "PIM", "Active Products"],
    detail:    ["Purchasing", "Vendor Mgmt", "Ferrero USA Inc"],
    reports:   ["Purchasing", "Reports"],
    brokers:   ["Purchasing", "Brokers"],
    divisions: ["Purchasing", "Divisions"],
    settings:  ["Purchasing", "Settings"],
  }[view] || [];

  return (
    <div className="app">
      <Sidebar view={view} setView={setView} counts={counts} />

      <main className="main">
        <header className="topbar">
          <div className="crumbs">
            {crumbs.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="sep">/</span>}
                <span className={i === crumbs.length - 1 ? "here" : ""}>{c}</span>
              </React.Fragment>
            ))}
          </div>
          <div className="topbar-spacer" />
          <div className="topbar-search">
            <I.Search />
            <input placeholder="Search vendors, items, brokers…" />
            <span className="kbd">⌘K</span>
          </div>
          <button className="btn btn-ghost" title="Notifications"><I.Bell /></button>
        </header>

        {view === "pipeline" && (
          <Pipeline goto={setView} openVendor={setDrawerVendor} />
        )}

        {view === "pending" && (
          <PendingQueue openVendor={setDrawerVendor} />
        )}

        {view === "inflight" && (
          <InflightView />
        )}

        {view === "active" && (
          <window.VendorMgmtPanel />
        )}

        {view === "pim" && (
          <window.PIMPanel />
        )}

        {view === "detail" && (
          <VendorDetail goBack={() => setView("active")} />
        )}

        {view === "reports" && (
          <window.Reports />
        )}

        {(view === "brokers" || view === "divisions" || view === "settings") && (
          <PlaceholderView title={crumbs[crumbs.length - 1]} />
        )}
      </main>

      <VendorDrawer
        vendor={drawerVendor}
        onClose={() => setDrawerVendor(null)}
        onApprove={(v, cm) => {
          setDrawerVendor(null);
          // toast would go here
        }}
        onReject={() => setDrawerVendor(null)}
      />
    </div>
  );
}

// --- In-flight view: post-approval kanban-ish list ---
function InflightView() {
  const { IN_FLIGHT, CATEGORY_MANAGERS } = window.NCD;
  const stages = [
    { key: "cm_review", label: "CM Review", desc: "Confirming terms & guarantees" },
    { key: "ap_setup", label: "AP Setup", desc: "Amanda Cho · AP" },
    { key: "item_upload", label: "Item Upload", desc: "Vendor-side, gated by activation" },
  ];

  return (
    <div className="page" data-screen-label="05 In-Flight">
      <div className="page-header">
        <div>
          <h1 className="page-title">In-flight vendors</h1>
          <div className="page-sub">
            Approved by you and now moving through CM Review → AP Setup → Item Upload. You don't action here — this is monitoring. Items showing red flags are sitting in stage past SLA.
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost"><I.Filter /> All CMs</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
        {stages.map(stage => {
          const inStage = IN_FLIGHT.filter(v => v.stage === stage.key);
          return (
            <div key={stage.key} className="panel">
              <div className="panel-header">
                <div>
                  <div className="panel-title">{stage.label} <span style={{ color: "var(--muted)", fontWeight: 400, marginLeft: 4 }}>· {inStage.length}</span></div>
                  <div className="panel-sub" style={{ marginTop: 2 }}>{stage.desc}</div>
                </div>
              </div>
              <div>
                {inStage.length === 0 && (
                  <div className="empty">Nothing in this stage.</div>
                )}
                {inStage.map(v => {
                  const cm = CATEGORY_MANAGERS.find(c => c.id === v.assignedCM);
                  const stalled = v.daysInStage >= 3;
                  return (
                    <div key={v.id} style={{
                      padding: "12px 14px",
                      borderBottom: "1px solid var(--border)",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                        <div className="cell-primary">{v.dba || v.legalName}</div>
                        <span className={"pill " + (v.type === "expense" ? "pill-neutral" : "pill-violet")} style={{ fontSize: 10 }}>
                          {v.type === "expense" ? "Expense" : "Inv"}
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--muted)", marginBottom: 8 }}>
                        {v.dba && v.legalName !== v.dba ? v.legalName : <span className="mono">{v.id}</span>}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11.5 }}>
                        <span style={{ color: "var(--muted)" }}>{cm ? cm.name : "AP queue"}</span>
                        <span className={"mono"} style={{ color: stalled ? "var(--rust-ink)" : "var(--muted)", fontWeight: stalled ? 500 : 400 }}>
                          {v.daysInStage}d {stalled && "⚑"}
                        </span>
                      </div>
                      {v.stage === "item_upload" && (
                        <div style={{ marginTop: 8 }}>
                          <div style={{ fontSize: 11, fontFamily: "var(--mono)", color: "var(--muted)", marginBottom: 3 }}>
                            {v.itemsUploaded} / {v.itemsExpected} items
                          </div>
                          <div style={{ height: 3, background: "var(--surface-2)", borderRadius: 2, overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${(v.itemsUploaded / v.itemsExpected) * 100}%`, background: "var(--emerald)" }} />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 24 }}>
        <div className="banner banner-warn">
          <I.Alert className="banner-icon" />
          <div>
            <strong>SLA flag.</strong> Verdant Cleaning Products has been in AP Setup for 3 days. Amanda is out today — your queue admin can reassign or extend SLA.
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Placeholder for views not in scope ---
function PlaceholderView({ title }) {
  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{title}</h1>
          <div className="page-sub">
            Out of scope for the vendor onboarding workflow snapshot. Cross-references to this surface are listed below.
          </div>
        </div>
      </div>
      <div className="panel">
        <div className="drawer-section" style={{ borderBottom: "none" }}>
          <div className="drawer-section-label">Cross-references</div>
          <ul style={{ margin: 0, paddingLeft: 18, color: "var(--ink-2)", fontSize: 13, lineHeight: 1.7 }}>
            <li>{title} ← Vendor Master (one source of truth)</li>
            <li>{title} ← Manufacturer / Purchasing Vendor distinction</li>
            <li>{title} ← Effective-dated change history (do not overwrite)</li>
            <li>Owned by a sibling snapshot — see PIM, Rebate Management, Financial Operations</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
