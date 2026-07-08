// Mirror panels — CM-style Vendor Mgmt & PIM, embedded in the Purchasing platform.

const MP_VENDORS = [
  { id: "V-2048", vendor: "Cascade Mountain Snacks", category: "Salty Snacks", hq: "Bend, OR", stage: "CM Review", terms: { payment: "Net 30", freight: "Prepaid & Add" }, swell: { guaranteed: true, allowance: "1.50%" }, broker: "Northbridge Sales Group", divisions: ["Polep","HLA"], assumedItems: 84, revenue: "—", margin: "—" },
  { id: "V-2047", vendor: "Pinegrove Beverage Co.", category: "Beverages", hq: "Portland, ME", stage: "CM Review", terms: { payment: "Net 45", freight: "Collect" }, swell: { guaranteed: false, allowance: "0.75%" }, broker: null, divisions: ["Polep"], assumedItems: 22, revenue: "—", margin: "—" },
  { id: "V-2039", vendor: "Halcyon Frozen Foods", category: "Frozen", hq: "Boise, ID", stage: "Activated", terms: { payment: "Net 30", freight: "Prepaid" }, swell: { guaranteed: true, allowance: "2.00%" }, broker: "Coldline Reps", divisions: ["Polep","Allen"], assumedItems: 51, revenue: "$1.2M", margin: "27.4%" },
  { id: "V-1814", vendor: "Frito-Lay North America", category: "Salty Snacks", hq: "Plano, TX", stage: "Activated", terms: { payment: "Net 21", freight: "Prepaid" }, swell: { guaranteed: true, allowance: "1.50%" }, broker: null, divisions: ["Polep","HLA","Century","Colonial","Allen"], assumedItems: 184, revenue: "$8.4M", margin: "21.4%" },
  { id: "V-1772", vendor: "The Hershey Company", category: "Candy", hq: "Hershey, PA", stage: "Activated", terms: { payment: "Net 30", freight: "Prepaid" }, swell: { guaranteed: true, allowance: "2.00%" }, broker: "Acosta Sales & Marketing", divisions: ["Polep","HLA","Century","Colonial","Allen"], assumedItems: 142, revenue: "$6.1M", margin: "24.8%" },
  { id: "V-1689", vendor: "Mars Wrigley Confectionery", category: "Candy", hq: "Newark, NJ", stage: "Activated", terms: { payment: "Net 30", freight: "Collect" }, swell: { guaranteed: true, allowance: "1.75%" }, broker: "CROSSMARK", divisions: ["Polep","HLA","Century","Colonial"], assumedItems: 96, revenue: "$4.8M", margin: "22.1%" },
  { id: "V-1604", vendor: "Altria Group Distribution", category: "Tobacco", hq: "Richmond, VA", stage: "Activated", terms: { payment: "Net 14", freight: "Prepaid" }, swell: { guaranteed: false, allowance: "0.50%" }, broker: null, divisions: ["Polep","HLA","Century","Colonial","Allen"], assumedItems: 38, revenue: "$11.2M", margin: "8.4%" },
  { id: "V-1432", vendor: "Greenfield Organic", category: "Cereal", hq: "Boulder, CO", stage: "Suspended", terms: { payment: "Net 30", freight: "Prepaid" }, swell: { guaranteed: true, allowance: "2.00%" }, broker: null, divisions: ["Polep","HLA"], assumedItems: 18, revenue: "$320K", margin: "29.6%" },
];

const MP_VENDOR_SCORECARDS = [
  { vendor: "Bluepeak Dairy", id: "V-1322", category: "Dairy", severity: "critical", topic: "Fill rate falling",
    kpis: [{ label: "Fill rate", value: "86.2%", delta: "–6.4pt", trend: "down" }, { label: "On-time", value: "71%", delta: "–9pt", trend: "down" }, { label: "OOS incidents", value: "14", delta: "+9", trend: "down" }],
    recommendation: "Schedule QBR · freight + ATP recovery plan", action: "Open QBR" },
  { vendor: "Altria Group Distribution", id: "V-1604", category: "Tobacco", severity: "warning", topic: "Contract renewal in 47 days",
    kpis: [{ label: "12-mo rev", value: "$11.2M", delta: "+4.1%", trend: "up" }, { label: "Margin", value: "8.4%", delta: "–1.2pt", trend: "down" }, { label: "Swell gtd", value: "No", delta: "—", trend: "flat" }],
    recommendation: "Push for guaranteed swell + 2% trade fund in renewal", action: "Start renewal" },
  { vendor: "Frito-Lay North America", id: "V-1814", category: "Salty Snacks", severity: "positive", topic: "Top-performer · expand assortment",
    kpis: [{ label: "12-mo rev", value: "$8.4M", delta: "+11.6%", trend: "up" }, { label: "Fill rate", value: "98.1%", delta: "+0.4pt", trend: "up" }, { label: "Velocity", value: "Top 5%", delta: "·", trend: "up" }],
    recommendation: "Greenfield+Allen interested — add 12 SKUs from the gap list", action: "Review gap list" },
];

const MP_PRODUCTS = [
  { id: "00028400090728", vendorSku: "FRLY-D-2204", desc: "Doritos Nacho Cheese 2.75oz", brand: "Doritos", vendor: "Frito-Lay North America", pack: "64/2.75oz", caseCost: "$62.40", unitCost: "$0.975", category: "Salty Snacks", tempZone: "Dry", status: "active", divisions: ["Polep","HLA","Century","Colonial","Allen"] },
  { id: "00034000002405", vendorSku: "HSY-RE-1010", desc: "Reese's PB Cups King Size 2.8oz", brand: "Reese's", vendor: "The Hershey Company", pack: "24/2.8oz", caseCost: "$27.60", unitCost: "$1.150", category: "Candy", tempZone: "Dry", status: "active", divisions: ["Polep","HLA","Century","Colonial","Allen"] },
  { id: "00070847811169", vendorSku: "MNST-E-1601", desc: "Monster Energy 16oz", brand: "Monster", vendor: "Monster Energy Co.", pack: "24/16oz", caseCost: "$35.28", unitCost: "$1.470", category: "Beverages", tempZone: "Refrigerated", status: "active", divisions: ["Polep","Century","Allen"] },
  { id: "00811548002411", vendorSku: "HAL-FRZ-301", desc: "Halcyon Garden Veggie Spring Roll 16ct", brand: "Halcyon", vendor: "Halcyon Frozen Foods", pack: "8/16ct", caseCost: "$31.20", unitCost: "$3.900", category: "Frozen", tempZone: "Frozen", status: "pending", divisions: ["Polep","Allen"] },
];

const MPi = ({ d, size = 13, stroke = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: d }} />
);
const MPicons = {
  Search: <MPi d='<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="17" y2="17"/>' />,
  Filter: <MPi d='<polygon points="3 4 21 4 14 13 14 20 10 20 10 13 3 4"/>' />,
  Plus: <MPi d='<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>' />,
  Download: <MPi d='<path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>' />,
  Bulb: <MPi d='<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.4 1 1 1 1.7V18h6v-1.6c0-.7.4-1.3 1-1.7A7 7 0 0 0 12 2z"/>' />,
  Warn: <MPi d='<path d="M12 3l10 18H2L12 3z"/><line x1="12" y1="10" x2="12" y2="14"/>' />,
  Clock: <MPi d='<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>' />,
  Check: <MPi d='<polyline points="20 6 9 17 4 12"/>' />,
  CheckC: <MPi d='<circle cx="12" cy="12" r="9"/><polyline points="8 12 11 15 16 9"/>' />,
  XC: <MPi d='<circle cx="12" cy="12" r="9"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>' />,
  X: <MPi d='<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>' />,
  Right: <MPi d='<polyline points="9 6 15 12 9 18"/>' />,
  Vendor: <MPi d='<path d="M3 9h18l-2 11H5L3 9z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>' />,
  Items: <MPi d='<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 12l9 4 9-4"/><path d="M3 17l9 4 9-4"/>' />,
  Star: <MPi d='<polygon points="12 2 14.9 8.5 22 9.3 16.6 14.1 18.2 21 12 17.5 5.8 21 7.4 14.1 2 9.3 9.1 8.5 12 2"/>' />,
  More: <MPi d='<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>' />,
};

function MPScorecard({ s }) {
  const sevIcon = s.severity === "critical" ? MPicons.Warn
                : s.severity === "warning"  ? MPicons.Clock
                : s.severity === "positive" ? MPicons.Star
                : MPicons.Bulb;
  return (
    <div className={"mp-sc " + s.severity}>
      <div className="mp-sc-top">
        <div className={"mp-sc-sev " + s.severity}>{sevIcon}{s.topic}</div>
        <div className="mp-sc-id">{s.id}</div>
      </div>
      <div className="mp-sc-name">{s.vendor || s.desc}</div>
      <div className="mp-sc-sub">{s.category}</div>
      <div className="mp-sc-kpis">
        {s.kpis.map((k, j) => (
          <div key={j}>
            <div className="mp-sc-kpi-label">{k.label}</div>
            <div className="mp-sc-kpi-value">{k.value}</div>
            <div className={"mp-sc-kpi-delta " + k.trend}>{k.delta}</div>
          </div>
        ))}
      </div>
      <div className="mp-sc-rec">{MPicons.Bulb}<span>{s.recommendation}</span></div>
      <div className="mp-sc-actions">
        <button className="mp-btn" style={{ flex: 1 }}>{s.action} {MPicons.Right}</button>
        <button className="mp-btn mp-btn-ghost" title="Dismiss">{MPicons.X}</button>
      </div>
    </div>
  );
}

function VendorMgmtPanel() {
  const [type, setType] = React.useState("all");
  const [search, setSearch] = React.useState("");

  const visible = MP_VENDORS.filter(v => {
    if (type === "active" && v.stage !== "Activated") return false;
    if (type === "review" && v.stage !== "CM Review") return false;
    if (type === "suspended" && v.stage !== "Suspended") return false;
    if (search) {
      const q = search.toLowerCase();
      return v.vendor.toLowerCase().includes(q) || v.id.toLowerCase().includes(q);
    }
    return true;
  });

  const counts = {
    all: MP_VENDORS.length,
    active: MP_VENDORS.filter(v => v.stage === "Activated").length,
    review: MP_VENDORS.filter(v => v.stage === "CM Review").length,
    suspended: MP_VENDORS.filter(v => v.stage === "Suspended").length
  };

  return (
    <div className="mp-root">
      <div className="mp-page-header">
        <div>
          <div className="mp-title">Vendor Mgmt</div>
          <div className="mp-subtitle">Master record for every vendor across Polep, HLA, Century, Colonial and Allen</div>
        </div>
        <div className="mp-spacer" />
        <div className="mp-header-actions">
          <button className="mp-btn">{MPicons.Download} Export</button>
          <button className="mp-btn mp-btn-primary">{MPicons.Plus} Request new vendor</button>
        </div>
      </div>

      <div className="mp-cc">
        <div className="mp-cc-header">
          <div className="mp-cc-title">{MPicons.Bulb} Command center
            <span className="mp-cc-pill">{MP_VENDOR_SCORECARDS.length} actions recommended</span>
          </div>
          <div className="mp-cc-sub">Vendors flagged by fill rate, sales trend, contract events and SLA</div>
        </div>
        <div className="mp-cc-grid">
          {MP_VENDOR_SCORECARDS.map((s, i) => <MPScorecard key={i} s={s} />)}
        </div>
      </div>

      <div className="mp-stats">
        <div className="mp-stat"><div className="mp-stat-head"><div className="mp-stat-icon green">{MPicons.CheckC}</div>Active vendors</div><div className="mp-stat-value">{counts.active}</div></div>
        <div className="mp-stat"><div className="mp-stat-head"><div className="mp-stat-icon amber">{MPicons.Clock}</div>In review</div><div className="mp-stat-value">{counts.review}</div></div>
        <div className="mp-stat"><div className="mp-stat-head"><div className="mp-stat-icon rose">{MPicons.XC}</div>Suspended</div><div className="mp-stat-value">{counts.suspended}</div></div>
        <div className="mp-stat"><div className="mp-stat-head"><div className="mp-stat-icon blue">{MPicons.Vendor}</div>Total vendors</div><div className="mp-stat-value">{counts.all}</div></div>
      </div>

      <div className="mp-card">
        <div className="mp-toolbar">
          <div className="mp-search">
            {MPicons.Search}
            <input type="text" placeholder="Search vendor, ID, category…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="mp-segments">
            {[["all","All",counts.all],["active","Active",counts.active],["review","In review",counts.review],["suspended","Suspended",counts.suspended]].map(([k, l, n]) => (
              <button key={k} className={"mp-seg" + (type === k ? " on" : "")} onClick={() => setType(k)}>
                {l} <span className="mp-seg-n">· {n}</span>
              </button>
            ))}
          </div>
          <div className="mp-spacer" />
          <button className="mp-btn">{MPicons.Filter} Filters</button>
        </div>
        <div className="mp-tbl-wrap">
          <table className="mp-tbl">
            <thead><tr>
              <th>Vendor</th><th>Category</th><th>Status</th><th>Terms</th><th>Broker</th>
              <th>Customers</th><th className="num">SKUs</th><th className="num">12-mo rev</th>
            </tr></thead>
            <tbody>
              {visible.map(v => (
                <tr key={v.id}>
                  <td><div className="mp-row-name">{v.vendor}</div><div className="mp-row-meta">{v.id} · {v.hq}</div></td>
                  <td>{v.category}</td>
                  <td><span className={"mp-pill " + (v.stage === "Activated" ? "green" : v.stage === "CM Review" ? "amber" : v.stage === "Suspended" ? "rose" : "gray")}><span className="mp-pill-dot" />{v.stage}</span></td>
                  <td style={{ fontSize: 12 }}>{v.terms.payment}</td>
                  <td style={{ fontSize: 12 }}>{v.broker || "Direct"}</td>
                  <td><div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {(v.divisions || []).slice(0, 3).map(d => <span key={d} className="mp-pill gray">{d}</span>)}
                  </div></td>
                  <td className="num">{v.assumedItems}</td>
                  <td className="num">{v.revenue || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PIMPanel() {
  const [tab, setTab] = React.useState("all");
  const [search, setSearch] = React.useState("");

  const visible = MP_PRODUCTS.filter(p => {
    if (tab === "active" && p.status !== "active") return false;
    if (tab === "pending" && p.status !== "pending") return false;
    if (search) {
      const q = search.toLowerCase();
      return p.desc.toLowerCase().includes(q);
    }
    return true;
  });

  const counts = {
    all: MP_PRODUCTS.length,
    active: MP_PRODUCTS.filter(p => p.status === "active").length,
    pending: MP_PRODUCTS.filter(p => p.status === "pending").length,
  };

  return (
    <div className="mp-root">
      <div className="mp-page-header">
        <div>
          <div className="mp-title">PIM — Product Information Master</div>
          <div className="mp-subtitle">Every SKU across every vendor and customer · single source of truth</div>
        </div>
        <div className="mp-spacer" />
        <div className="mp-header-actions">
          <button className="mp-btn">{MPicons.Download} Export catalog</button>
          <button className="mp-btn mp-btn-primary">{MPicons.Plus} Add SKU</button>
        </div>
      </div>

      <div className="mp-stats">
        <div className="mp-stat"><div className="mp-stat-head"><div className="mp-stat-icon green">{MPicons.Items}</div>Total SKUs</div><div className="mp-stat-value">{counts.all}</div></div>
        <div className="mp-stat"><div className="mp-stat-head"><div className="mp-stat-icon teal">{MPicons.CheckC}</div>Active SKUs</div><div className="mp-stat-value">{counts.active}</div></div>
        <div className="mp-stat"><div className="mp-stat-head"><div className="mp-stat-icon amber">{MPicons.Clock}</div>Pending approval</div><div className="mp-stat-value">{counts.pending}</div></div>
      </div>

      <div className="mp-card">
        <div className="mp-toolbar">
          <div className="mp-search">
            {MPicons.Search}
            <input type="text" placeholder="Search UPC, SKU, description…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="mp-segments">
            {[["all","All",counts.all],["active","Active",counts.active],["pending","Pending",counts.pending]].map(([k, l, n]) => (
              <button key={k} className={"mp-seg" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>
                {l} <span className="mp-seg-n">· {n}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mp-tbl-wrap">
          <table className="mp-tbl">
            <thead><tr>
              <th>Item</th><th>UPC / GTIN</th><th>Brand</th><th>Category</th>
              <th>Pack</th><th className="num">Case cost</th><th>Status</th>
            </tr></thead>
            <tbody>
              {visible.map(p => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div className="mp-thumb" />
                      <div><div className="mp-row-name">{p.desc}</div><div className="mp-row-meta">{p.vendor}</div></div>
                    </div>
                  </td>
                  <td className="mp-row-id">{p.id}</td>
                  <td>{p.brand}</td>
                  <td>{p.category}</td>
                  <td>{p.pack}</td>
                  <td className="num">{p.caseCost}</td>
                  <td>{p.status === "active" ? <span className="mp-pill green">{MPicons.Check} Active</span> : <span className="mp-pill amber">{MPicons.Clock} Pending</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

window.VendorMgmtPanel = VendorMgmtPanel;
window.PIMPanel = PIMPanel;
