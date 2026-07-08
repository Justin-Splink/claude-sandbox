function OrdersAR() {
  const { ORDERS, AR_SUMMARY: ar } = window.VP;
  const [tab, setTab] = React.useState("orders");

  const fmtCurrency = (n) => "$" + n.toLocaleString();

  const orderStatusPill = (s) => {
    if (s === "confirmed") return <span className="pill pill-cold"><span className="status-dot confirmed" /> Confirmed</span>;
    if (s === "shipped") return <span className="pill pill-warm"><span className="status-dot shipped" /> Shipped</span>;
    if (s === "delivered") return <span className="pill pill-green"><span className="status-dot delivered" /> Delivered</span>;
    return <span className="pill">{s}</span>;
  };

  const arStatusLabel = (s) => {
    if (s === "current") return <span style={{ color: "var(--emerald-ink)" }}><span className="status-dot current" /> Current</span>;
    if (s === "30") return <span style={{ color: "var(--warm-ink)" }}><span className="status-dot past30" /> 1-30 days</span>;
    if (s === "60") return <span style={{ color: "oklch(0.5 0.13 40)" }}><span className="status-dot past60" /> 31-60 days</span>;
    if (s === "90") return <span style={{ color: "var(--rust-ink)" }}><span className="status-dot past90" /> 61-90+ days</span>;
    return s;
  };

  const total = ar.totalOutstanding;
  const pctCurrent = (ar.current / total * 100).toFixed(0);
  const pct30 = (ar.days30 / total * 100).toFixed(0);
  const pct60 = (ar.days60 / total * 100).toFixed(0);
  const pct90 = (ar.days90plus / total * 100).toFixed(0);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders & Accounts Receivable</h1>
          <div className="page-sub">
            Track outstanding purchase orders and review your AR aging with the distributor.
          </div>
        </div>
        <div className="page-actions">
          <button className="btn"><I.Filter /> All Divisions</button>
        </div>
      </div>

      <div className="tabs">
        <button className={"tab" + (tab === "orders" ? " active" : "")} onClick={() => setTab("orders")}>
          Outstanding Orders <span className="tab-count">{ORDERS.filter(o => o.status !== "delivered").length}</span>
        </button>
        <button className={"tab" + (tab === "all-orders" ? " active" : "")} onClick={() => setTab("all-orders")}>
          All Orders <span className="tab-count">{ORDERS.length}</span>
        </button>
        <button className={"tab" + (tab === "ar" ? " active" : "")} onClick={() => setTab("ar")}>
          AR Aging <span className="tab-count">{ar.invoices.length}</span>
        </button>
        <button className={"tab" + (tab === "payments" ? " active" : "")} onClick={() => setTab("payments")}>
          Recent Payments <span className="tab-count">{ar.recentPayments.length}</span>
        </button>
      </div>

      {(tab === "orders" || tab === "all-orders") && (
        <div>
          <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
            <div className="kpi-tile">
              <div className="kpi-label">Open Orders</div>
              <div className="kpi-value">{ORDERS.filter(o => o.status !== "delivered").length}</div>
              <div className="kpi-delta flat">{ORDERS.filter(o => o.status === "confirmed").length} confirmed, {ORDERS.filter(o => o.status === "shipped").length} shipped</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-label">Open Order Value</div>
              <div className="kpi-value">{fmtCurrency(ORDERS.filter(o => o.status !== "delivered").reduce((s, o) => s + o.total, 0))}</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-label">Avg Order Size</div>
              <div className="kpi-value">{fmtCurrency(Math.round(ORDERS.reduce((s, o) => s + o.total, 0) / ORDERS.length))}</div>
              <div className="kpi-delta flat">{Math.round(ORDERS.reduce((s, o) => s + o.cases, 0) / ORDERS.length)} cases avg</div>
            </div>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>PO Number</th>
                  <th>Division</th>
                  <th>PO Date</th>
                  <th>Delivery Date</th>
                  <th className="col-num">Items</th>
                  <th className="col-num">Cases</th>
                  <th className="col-num">Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(tab === "orders" ? ORDERS.filter(o => o.status !== "delivered") : ORDERS).map(o => (
                  <tr key={o.id}>
                    <td className="col-mono cell-primary">{o.id}</td>
                    <td>{o.division}</td>
                    <td className="col-mono" style={{ fontSize: 11 }}>{o.poDate}</td>
                    <td className="col-mono" style={{ fontSize: 11 }}>{o.deliveryDate}</td>
                    <td className="col-num col-mono">{o.items}</td>
                    <td className="col-num col-mono">{o.cases}</td>
                    <td className="col-num col-mono" style={{ fontWeight: 500 }}>{fmtCurrency(o.total)}</td>
                    <td>{orderStatusPill(o.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "ar" && (
        <div>
          <div className="kpi-grid">
            <div className="kpi-tile">
              <div className="kpi-label">Total Outstanding</div>
              <div className="kpi-value">{fmtCurrency(ar.totalOutstanding)}</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-label">Current</div>
              <div className="kpi-value" style={{ color: "var(--emerald-ink)" }}>{fmtCurrency(ar.current)}</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-label">1-30 Days Past Due</div>
              <div className="kpi-value" style={{ color: "var(--warm-ink)" }}>{fmtCurrency(ar.days30)}</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-label">31+ Days Past Due</div>
              <div className="kpi-value" style={{ color: "var(--rust-ink)" }}>{fmtCurrency(ar.days60 + ar.days90plus)}</div>
            </div>
          </div>

          <div className="panel" style={{ marginBottom: 20 }}>
            <div className="panel-header">
              <div className="panel-title">AR Aging Summary</div>
            </div>
            <div style={{ padding: 16 }}>
              <div className="aging-bar">
                <div className="aging-current" style={{ width: pctCurrent + "%" }}>{pctCurrent}%</div>
                <div className="aging-30" style={{ width: pct30 + "%" }}>{pct30}%</div>
                <div className="aging-60" style={{ width: pct60 + "%" }}>{pct60}%</div>
                <div className="aging-90" style={{ width: pct90 + "%" }}>{pct90}%</div>
              </div>
              <div className="aging-legend">
                <span><span className="aging-legend-dot" style={{ background: "var(--emerald-ink)" }} /> Current ({fmtCurrency(ar.current)})</span>
                <span><span className="aging-legend-dot" style={{ background: "var(--warm-ink)" }} /> 1-30 days ({fmtCurrency(ar.days30)})</span>
                <span><span className="aging-legend-dot" style={{ background: "oklch(0.55 0.13 40)" }} /> 31-60 days ({fmtCurrency(ar.days60)})</span>
                <span><span className="aging-legend-dot" style={{ background: "var(--rust-ink)" }} /> 61-90+ days ({fmtCurrency(ar.days90plus)})</span>
              </div>
            </div>
          </div>

          {ar.days90plus > 0 && (
            <div className="banner banner-warn" style={{ marginBottom: 16 }}>
              <I.Alert className="banner-icon" />
              <div>
                <strong>{fmtCurrency(ar.days90plus)} is 61-90+ days past due.</strong> Contact your AR representative to resolve outstanding balances and avoid potential hold on future orders.
              </div>
            </div>
          )}

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>PO Ref</th>
                  <th>Division</th>
                  <th className="col-num">Amount</th>
                  <th>Invoice Date</th>
                  <th>Due Date</th>
                  <th className="col-num">Days Past</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {ar.invoices.map(inv => (
                  <tr key={inv.id}>
                    <td className="col-mono cell-primary">{inv.id}</td>
                    <td className="col-mono" style={{ fontSize: 11 }}>{inv.poRef}</td>
                    <td>{inv.division}</td>
                    <td className="col-num col-mono" style={{ fontWeight: 500 }}>{fmtCurrency(inv.amount)}</td>
                    <td className="col-mono" style={{ fontSize: 11 }}>{inv.invoiceDate}</td>
                    <td className="col-mono" style={{ fontSize: 11 }}>{inv.dueDate}</td>
                    <td className="col-num col-mono">{inv.daysPast > 0 ? inv.daysPast : "--"}</td>
                    <td>{arStatusLabel(inv.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "payments" && (
        <div>
          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="panel-header">
              <div className="panel-title">Recent Payments Received</div>
              <div className="panel-sub">Last 30 days</div>
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th className="col-num">Amount</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Invoices Covered</th>
                </tr>
              </thead>
              <tbody>
                {ar.recentPayments.map(pmt => (
                  <tr key={pmt.id}>
                    <td className="col-mono cell-primary">{pmt.id}</td>
                    <td className="col-num col-mono" style={{ fontWeight: 500, color: "var(--emerald-ink)" }}>{fmtCurrency(pmt.amount)}</td>
                    <td className="col-mono" style={{ fontSize: 11 }}>{pmt.date}</td>
                    <td><span className="pill pill-neutral">{pmt.method}</span></td>
                    <td style={{ fontSize: 11, color: "var(--muted)" }}>{pmt.invoicesCovered.join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

window.OrdersAR = OrdersAR;
