function Dashboard() {
  const { SALES_METRICS: sm, VENDOR_PROFILE: vp } = window.VP;
  const s = sm.summary;
  const maxRev = Math.max(...sm.byDivision.map(d => d.revenue));
  const maxMonthly = Math.max(...sm.monthlyTrend.map(m => m.revenue));

  const fmtCurrency = (n) => {
    if (n >= 1000000) return "$" + (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return "$" + (n / 1000).toFixed(0) + "K";
    return "$" + n.toLocaleString();
  };

  const fmtNum = (n) => n.toLocaleString();

  const deltaClass = (v) => v > 0 ? "up" : v < 0 ? "down" : "flat";
  const deltaLabel = (v, suffix = "") => (v > 0 ? "+" : "") + v + suffix + " vs PY";

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales Dashboard</h1>
          <div className="page-sub">
            Performance across {vp.divisions.length} divisions. YTD through June 2026.
          </div>
        </div>
        <div className="page-actions">
          <button className="btn"><I.Calendar /> This Year</button>
          <button className="btn"><I.Filter /> All Divisions</button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-tile">
          <div className="kpi-label">YTD Revenue</div>
          <div className="kpi-value">{fmtCurrency(s.ytdRevenue)}</div>
          <div className={"kpi-delta " + deltaClass(s.vsLastYear.revenue)}>{deltaLabel(s.vsLastYear.revenue, "%")}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">Units Shipped</div>
          <div className="kpi-value">{fmtNum(s.ytdUnits)}</div>
          <div className={"kpi-delta " + deltaClass(s.vsLastYear.units)}>{deltaLabel(s.vsLastYear.units, "%")}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">Avg Fill Rate</div>
          <div className="kpi-value">{s.avgFillRate}%</div>
          <div className={"kpi-delta " + deltaClass(s.vsLastYear.fillRate)}>{deltaLabel(s.vsLastYear.fillRate, "pp")}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">Avg Margin</div>
          <div className="kpi-value">{s.avgMargin}%</div>
          <div className={"kpi-delta " + deltaClass(s.vsLastYear.margin)}>{deltaLabel(s.vsLastYear.margin, "pp")}</div>
        </div>
      </div>

      <div className="split-2-wide" style={{ marginBottom: 24 }}>
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Revenue by Division</div>
            <div className="panel-sub">YTD 2026</div>
          </div>
          {sm.byDivision.map(d => (
            <div className="div-bar-row" key={d.name}>
              <div className="div-bar-name">{d.name}</div>
              <div className="div-bar">
                <div style={{ width: (d.revenue / maxRev * 100) + "%" }} />
              </div>
              <div className="div-bar-val">{fmtCurrency(d.revenue)}</div>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Monthly Trend</div>
            <div className="panel-sub">Revenue</div>
          </div>
          <div style={{ padding: "16px 16px 12px", display: "flex", alignItems: "flex-end", gap: 8, height: 160 }}>
            {sm.monthlyTrend.map(m => (
              <div key={m.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{
                  width: "100%",
                  background: "var(--emerald-ink)",
                  borderRadius: "3px 3px 0 0",
                  height: (m.revenue / maxMonthly * 100) + "px",
                  minHeight: 8,
                  opacity: 0.8,
                }} />
                <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--muted)", textTransform: "uppercase" }}>{m.month}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-header">
          <div className="panel-title">Performance by Division</div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Division</th>
              <th className="col-num">Items</th>
              <th className="col-num">Revenue</th>
              <th className="col-num">Units</th>
              <th className="col-num">Fill Rate</th>
              <th className="col-num">Margin</th>
            </tr>
          </thead>
          <tbody>
            {sm.byDivision.map(d => (
              <tr key={d.name}>
                <td className="cell-primary">{d.name}</td>
                <td className="col-num col-mono">{d.items}</td>
                <td className="col-num col-mono">{fmtCurrency(d.revenue)}</td>
                <td className="col-num col-mono">{fmtNum(d.units)}</td>
                <td className="col-num">
                  <span className={"pill " + (d.fillRate >= 96 ? "pill-green" : d.fillRate >= 94 ? "pill-warm" : "pill-red")}>{d.fillRate}%</span>
                </td>
                <td className="col-num col-mono">{d.margin}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Top Selling Items</div>
          <div className="panel-sub">By revenue</div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>UPC</th>
              <th>Description</th>
              <th className="col-num">Cases</th>
              <th className="col-num">Revenue</th>
              <th className="col-num">Margin</th>
              <th>Trend</th>
            </tr>
          </thead>
          <tbody>
            {sm.topItems.map(item => (
              <tr key={item.upc}>
                <td className="col-mono">{item.upc}</td>
                <td className="cell-primary">{item.description}</td>
                <td className="col-num col-mono">{fmtNum(item.cases)}</td>
                <td className="col-num col-mono">{fmtCurrency(item.revenue)}</td>
                <td className="col-num">
                  <span className={"pill " + (item.margin >= 29 ? "pill-green" : item.margin >= 26 ? "pill-warm" : "pill-red")}>{item.margin}%</span>
                </td>
                <td>
                  {item.trend === "up" && <span style={{ color: "var(--emerald-ink)" }}><I.ArrowUp size={12} /> Up</span>}
                  {item.trend === "down" && <span style={{ color: "var(--rust-ink)" }}><I.ArrowDown size={12} /> Down</span>}
                  {item.trend === "flat" && <span style={{ color: "var(--muted)" }}>-- Flat</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

window.Dashboard = Dashboard;
