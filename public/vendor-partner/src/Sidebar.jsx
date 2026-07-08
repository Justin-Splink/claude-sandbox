function Sidebar({ view, setView, counts }) {
  const items = [
    { key: "dashboard",  label: "Sales Dashboard",   icon: I.Chart,     count: null },
    { key: "products",   label: "Product Catalog",    icon: I.Cube,      count: counts.products },
    { key: "pricing",    label: "Price Changes",      icon: I.Dollar,    count: counts.pendingPrices, warm: true },
    { key: "marketing",  label: "Marketing",          icon: I.Megaphone, count: counts.activePrograms },
    // Hidden for now — restore by uncommenting:
    // { key: "orders",     label: "Orders & AR",        icon: I.Clipboard, count: counts.openOrders },
  ];
  const secondary = [
    { key: "profile",  label: "Company Profile",   icon: I.Building },
    { key: "contacts", label: "Contacts",           icon: I.User },
    { key: "settings", label: "Settings",           icon: I.Settings },
  ];

  const { VENDOR_PROFILE: vp } = window.VP;

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark">F</div>
        <div>
          <div className="brand-name">{vp.legalName}</div>
          <div className="brand-sub">Vendor Partner</div>
        </div>
      </div>

      <div className="sidebar-section-label">Workspace</div>
      {items.map(it => (
        <button
          key={it.key}
          className={"nav-item" + (view === it.key ? " active" : "")}
          onClick={() => setView(it.key)}
        >
          <span className="nav-icon"><it.icon /></span>
          <span>{it.label}</span>
          {it.count != null && (
            <span className={"count" + (it.warm && it.count > 0 ? " warm" : "")}>{it.count}</span>
          )}
        </button>
      ))}

      <div className="sidebar-section-label">Account</div>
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
          <div className="avatar">MK</div>
          <div>
            <div className="user-name">Maya Krishnan</div>
            <div className="user-role">Sales Lead</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

window.Sidebar = Sidebar;
