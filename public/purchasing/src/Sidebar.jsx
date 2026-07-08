// === Sidebar nav ===
const { useState } = React;

function Sidebar({ view, setView, counts }) {
  const items = [
    { key: "pipeline",  label: "Pipeline",        icon: I.Dashboard },
    { key: "pending",   label: "My Review",       icon: I.Inbox,    count: counts.pending,  warm: true },
    { key: "inflight",  label: "In-Flight",       icon: I.Layers,   count: counts.inflight },
    { key: "active",    label: "Vendor Mgmt",     icon: I.List,     count: counts.active },
    { key: "pim",       label: "PIM",             icon: I.Cube,     count: counts.products },
    { key: "reports",   label: "Reports",         icon: I.Report },
  ];
  const secondary = [
    { key: "brokers",  label: "Brokers",          icon: I.Tag },
    { key: "divisions",label: "Divisions",        icon: I.Building },
    { key: "settings", label: "Settings",         icon: I.Settings },
  ];

  return (
    <aside className="sidebar" data-screen-label="Sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark">N</div>
        <div>
          <div className="brand-name">NCD Purchasing</div>
          <div className="brand-sub">Vendor Onboarding</div>
        </div>
      </div>

      <div className="sidebar-section-label">Workflow</div>
      {items.map(it => (
        <button
          key={it.key}
          className={"nav-item" + (view === it.key ? " active" : "")}
          onClick={() => setView(it.key)}
        >
          <span className="nav-icon"><it.icon /></span>
          <span>{it.label}</span>
          {typeof it.count === "number" && (
            <span className={"count" + (it.warm && it.count > 0 ? " warm" : "")}>{it.count}</span>
          )}
        </button>
      ))}

      <div className="sidebar-section-label">Reference</div>
      {secondary.map(it => (
        <button
          key={it.key}
          className={"nav-item" + (view === it.key ? " active" : "")}
          onClick={() => setView(it.key)}
        >
          <span className="nav-icon"><it.icon /></span>
          <span>{it.label}</span>
        </button>
      ))}

      <div className="sidebar-footer">
        <div className="user-card">
          <div className="avatar">VP</div>
          <div>
            <div className="user-name">VP Purchasing</div>
            <div className="user-role">Approval authority</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

window.Sidebar = Sidebar;
