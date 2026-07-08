// Shell: Sidebar, Topbar, Page chrome
const { useState } = React;

function Sidebar({ view, setView, counts }) {
  const items = [
    { key: "dashboard",   label: "Command Center",   icon: I.Dashboard },
    { key: "vendors",     label: "Vendor reviews",   icon: I.Vendor,  badge: counts.vendors, badgeColor: "amber" },
    { key: "items",       label: "Item approvals",   icon: I.Items,   badge: counts.items },
    { key: "pricing",     label: "Pricing alerts",   icon: I.Tag,     badge: counts.pricing,    badgeColor: "amber" },
    // Buyer hand-off — hidden for now (not deleted; restore to re-enable)
    // { key: "buyers",      label: "Buyer hand-off",   icon: I.Buyers,  badge: counts.buyers, badgeColor: "muted" },
    { key: "vendorMgmt",  label: "Vendor Mgmt",      icon: I.Building, badge: counts.vendorMgmt, badgeColor: "muted" },
    { key: "pim",         label: "PIM",              icon: I.Tag,     badge: counts.pim,        badgeColor: "muted" },
  ];
  const settings = [
    { key: "users",       label: "Users",            icon: I.Users },
    { key: "account",     label: "Account",          icon: I.Account },
  ];

  const renderItem = (it) => (
    <div key={it.key}
         className={"nav-item" + (view === it.key ? " active" : "")}
         onClick={() => setView(it.key)}>
      <it.icon size={16} />
      <span>{it.label}</span>
      {it.badge ? (
        <span className={"badge" + (it.badgeColor ? " " + it.badgeColor : "")}>{it.badge}</span>
      ) : null}
    </div>
  );

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">s</div>
        <div className="brand-word">splink</div>
      </div>

      <div>
        <div className="nav-section-label">General</div>
        <div className="nav-list">{items.map(renderItem)}</div>
      </div>

      <div>
        <div className="nav-section-label">Settings</div>
        <div className="nav-list">{settings.map(renderItem)}</div>
      </div>

      <div className="sidebar-footer">
        Need assistance? Contact us at <br/>
        <a href="#">help@splinktechnologies.com</a>
      </div>
    </aside>
  );
}

function Topbar({ user, customer }) {
  return (
    <div className="topbar">
      <button className="hamburger" aria-label="menu"><I.Menu size={18}/></button>
      <div className="topbar-spacer"/>
      <button className="icon-btn" aria-label="notifications">
        <I.Bell size={17}/>
      </button>
    </div>
  );
}

window.Sidebar = Sidebar;
window.Topbar = Topbar;
