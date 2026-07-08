function App() {
  const [view, setView] = React.useState("dashboard");
  const [remCount, setRemCount] = React.useState(0);

  React.useEffect(() => {
    const load = () => fetch("/api/remediations?status=open&vendor_id=v-0167")
      .then(r => r.json()).then(rows => setRemCount(rows.length)).catch(() => {});
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  const counts = {
    products: window.VP.PRODUCTS.length,
    pendingPrices: window.VP.PRICE_CHANGES.filter(pc => pc.status === "pending").length,
    activePrograms: window.VP.MARKETING_PROGRAMS.filter(p => p.status === "active" || p.status === "planned").length,
    openOrders: window.VP.ORDERS.filter(o => o.status !== "delivered").length,
  };

  const crumbs = {
    dashboard: ["Vendor Partner", "Sales Dashboard"],
    products:  ["Vendor Partner", "Product Catalog"],
    pricing:   ["Vendor Partner", "Price Changes"],
    marketing: ["Vendor Partner", "Marketing Programs"],
    orders:    ["Vendor Partner", "Orders & AR"],
    profile:   ["Vendor Partner", "Company Profile"],
    contacts:  ["Vendor Partner", "Contacts"],
    settings:  ["Vendor Partner", "Settings"],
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
            <input placeholder="Search products, orders, programs..." />
            <span className="kbd">&#x2318;K</span>
          </div>
          <button className="btn btn-ghost" title={remCount > 0 ? remCount + " item(s) need changes" : "Notifications"} onClick={() => setView("products")} style={{ position: "relative" }}>
            <I.Bell />
            {remCount > 0 && (
              <span style={{ position: "absolute", top: 2, right: 2, minWidth: 15, height: 15, padding: "0 4px", borderRadius: 999, background: "var(--rust-ink)", color: "#fff", fontSize: 9.5, fontWeight: 700, display: "grid", placeItems: "center", lineHeight: 1 }}>{remCount}</span>
            )}
          </button>
        </header>

        {view === "dashboard" && <Dashboard />}
        {view === "products" && <Products />}
        {view === "pricing" && <Pricing />}
        {view === "marketing" && <Marketing />}
        {view === "orders" && <OrdersAR />}

        {(view === "profile" || view === "contacts" || view === "settings") && (
          <PlaceholderView title={crumbs[crumbs.length - 1]} />
        )}
      </main>
    </div>
  );
}

function PlaceholderView({ title }) {
  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{title}</h1>
          <div className="page-sub">
            This section is coming soon. Cross-references from other vendor partner surfaces are listed below.
          </div>
        </div>
      </div>
      <div className="panel">
        <div style={{ padding: 18, borderBottom: "none" }}>
          <div style={{ fontFamily: "var(--mono)", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted)", marginBottom: 10 }}>Cross-references</div>
          <ul style={{ margin: 0, paddingLeft: 18, color: "var(--ink-2)", fontSize: 13, lineHeight: 1.7 }}>
            <li>{title} data is synced from your vendor onboarding submission</li>
            <li>Changes flow to the distributor's Category Manager for review</li>
            <li>Contact your assigned CM (Micah Stein) for updates</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
