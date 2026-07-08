/* Purchase Orders Repository → window.PORepository */
(function () {
  const { useState, useMemo } = React;
  const Icon = window.Icon;
  const { money, money2, kmoney, fmtDate, daysUntil } = window.fmt;
  const D = () => window.DATA;

  const STATUS_META = {
    "Draft":     { kind: "neutral", ico: "pkg",   tone: "var(--muted)" },
    "Submitted": { kind: "info",    ico: "check", tone: "var(--accent)" },
    "Confirmed": { kind: "info",    ico: "check", tone: "var(--accent)" },
    "In transit":{ kind: "warn",    ico: "truck", tone: "var(--warn)" },
    "Receiving": { kind: "warn",    ico: "box",   tone: "var(--warn)" },
    "Received":  { kind: "good",    ico: "check", tone: "var(--good)" },
    "Cancelled": { kind: "danger",  ico: "x",     tone: "var(--danger)" },
  };

  // grouping for the filter chips
  const GROUPS = {
    "All":       null,
    "Drafts":    ["Draft"],
    "Open":      ["Submitted", "Confirmed", "In transit", "Receiving"],
    "Received":  ["Received"],
    "Cancelled": ["Cancelled"],
  };

  function PORepository({ wh, onNewPO, onResumeDraft }) {
    const [group, setGroup] = useState("All");
    const [q, setQ] = useState("");
    const [sort, setSort] = useState({ k: "placed", dir: "desc" });

    const all = D().ALL_POS;
    const scoped = wh === "ALL" ? all : all.filter((p) => p.wh === wh);

    // KPI strip
    const stats = useMemo(() => {
      const by = (statuses) => scoped.filter((p) => statuses.includes(p.status));
      const drafts = by(["Draft"]);
      const open = by(["Submitted", "Confirmed", "In transit", "Receiving"]);
      const recv30 = scoped.filter((p) => p.status === "Received" && daysUntil(p.received) >= -30);
      return {
        drafts: drafts.length,
        draftValue: drafts.reduce((a, b) => a + b.value, 0),
        open: open.length,
        openValue: open.reduce((a, b) => a + b.value, 0),
        recvCount: recv30.length,
        recvValue: recv30.reduce((a, b) => a + b.value, 0),
        lifetime: scoped.reduce((a, b) => a + b.value, 0),
      };
    }, [scoped]);

    // filter + search + sort
    const rows = useMemo(() => {
      const filt = GROUPS[group];
      let r = scoped.filter((p) => !filt || filt.includes(p.status));
      if (q) {
        const ql = q.toLowerCase();
        r = r.filter((p) => p.id.toLowerCase().includes(ql) || D().VENDORS[p.vendor]?.name.toLowerCase().includes(ql) || (D().REDISTRIBUTORS[p.vendor]?.name.toLowerCase().includes(ql)));
      }
      r = r.slice().sort((a, b) => {
        let av = a[sort.k], bv = b[sort.k];
        if (sort.k === "vendor") { av = D().fn.vendorById(av)?.name || ""; bv = D().fn.vendorById(bv)?.name || ""; }
        if (av == null) av = "";
        if (bv == null) bv = "";
        return (av > bv ? 1 : av < bv ? -1 : 0) * (sort.dir === "desc" ? -1 : 1);
      });
      return r;
    }, [scoped, group, q, sort]);

    const setS = (k) => setSort((s) => ({ k, dir: s.k === k && s.dir === "desc" ? "asc" : "desc" }));
    const Sortable = ({ k, children, num }) => (
      <th className={num ? "num" : ""} onClick={() => setS(k)} style={{ cursor: "pointer", userSelect: "none" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          {children}
          {sort.k === k && <Icon name={sort.dir === "desc" ? "arrowDown" : "arrowUp"} size={11} />}
        </span>
      </th>
    );

    return (
      <div className="page">
        <div style={{ display: "flex", alignItems: "flex-end", gap: 16, marginBottom: "var(--gap)" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-.02em" }}>Purchase orders</div>
            <div className="muted" style={{ fontSize: 14, marginTop: 3 }}>
              {scoped.length} POs {wh === "ALL" ? "across the network" : "at " + D().WAREHOUSES.find((w) => w.id === wh).code}
            </div>
          </div>
          <button className="btn btn-primary" onClick={onNewPO}><Icon name="plus" size={15} />New purchase order</button>
        </div>

        {/* KPI strip */}
        <div className="kpi-strip" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
          <div className="kpi">
            <div className="kpi-label"><span className="kpi-accent" style={{ background: "var(--line-2)", color: "var(--muted)" }}><Icon name="pkg" size={15} /></span>Drafts</div>
            <div className="kpi-val">{stats.drafts}</div>
            <div className="kpi-meta muted">{kmoney(stats.draftValue)} in progress</div>
          </div>
          <div className="kpi">
            <div className="kpi-label"><span className="kpi-accent" style={{ background: "var(--warn-wash)", color: "var(--warn)" }}><Icon name="truck" size={15} /></span>Open / in-flight</div>
            <div className="kpi-val">{stats.open}</div>
            <div className="kpi-meta muted">{kmoney(stats.openValue)} value</div>
          </div>
          <div className="kpi">
            <div className="kpi-label"><span className="kpi-accent" style={{ background: "var(--good-wash)", color: "var(--good)" }}><Icon name="check" size={15} /></span>Received · 30d</div>
            <div className="kpi-val">{stats.recvCount}</div>
            <div className="kpi-meta muted">{kmoney(stats.recvValue)} fulfilled</div>
          </div>
          <div className="kpi">
            <div className="kpi-label"><span className="kpi-accent" style={{ background: "var(--accent-wash)", color: "var(--accent)" }}><Icon name="chart" size={15} /></span>Total spend (scope)</div>
            <div className="kpi-val">{kmoney(stats.lifetime)}</div>
            <div className="kpi-meta muted">all POs shown</div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="section-head">
          <div className="seg">
            {Object.keys(GROUPS).map((g) => {
              const n = g === "All" ? scoped.length : scoped.filter((p) => GROUPS[g].includes(p.status)).length;
              return (
                <button key={g} className={group === g ? "on" : ""} onClick={() => setGroup(g)}>
                  {g} <span style={{ color: "var(--faint)", marginLeft: 4, fontWeight: 600 }}>{n}</span>
                </button>
              );
            })}
          </div>
          <div className="spacer" />
          <label className="search" style={{ width: 280, height: 32 }}>
            <Icon name="search" size={15} />
            <input placeholder="Search PO# or vendor…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        </div>

        {/* Table */}
        <div className="card">
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <Sortable k="id">PO #</Sortable>
                  <Sortable k="vendor">Vendor</Sortable>
                  <th>Status</th>
                  <th>Division</th>
                  <Sortable k="lines" num>Lines</Sortable>
                  <Sortable k="cases" num>Cases</Sortable>
                  <Sortable k="value" num>Value</Sortable>
                  <Sortable k="placed">Placed</Sortable>
                  <Sortable k="eta">ETA / Recv</Sortable>
                  <th>Owner</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((po) => {
                  const v = D().fn.vendorById(po.vendor);
                  const s = STATUS_META[po.status];
                  const isDraft = po.status === "Draft";
                  const dateLabel = po.received ? "Recv " + fmtDate(po.received)
                    : po.cancelled ? "Canc " + fmtDate(po.cancelled)
                    : po.eta ? "ETA " + fmtDate(po.eta)
                    : <span className="muted">—</span>;
                  return (
                    <tr key={po.id}>
                      <td><span className="mono cell-strong">{po.id}</span>{po.note && <div className="cell-sub" title={po.note} style={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{po.note}</div>}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          {v && <window.VendorChip vendor={v} size={24} />}
                          <div>
                            <div className="cell-strong">{v?.name || po.vendor}</div>
                            {v?.isRedistributor && <div className="cell-sub">Redistributor</div>}
                          </div>
                        </div>
                      </td>
                      <td><window.Pill kind={s.kind} dot={po.status !== "Received" && po.status !== "Draft"}>{po.status}</window.Pill></td>
                      <td><span className="tag mono">{D().WAREHOUSES.find((w) => w.id === po.wh)?.code || po.wh}</span></td>
                      <td className="num mono">{po.lines}</td>
                      <td className="num mono">{po.cases}</td>
                      <td className="num mono cell-strong">{money(po.value)}</td>
                      <td className="mono">{fmtDate(po.placed)}</td>
                      <td className="mono">{dateLabel}</td>
                      <td className="muted">{po.owner}</td>
                      <td className="num">
                        {isDraft
                          ? <button className="btn btn-sm btn-primary" onClick={() => onResumeDraft(po)}>Resume<Icon name="arrowRight" size={13} /></button>
                          : <button className="btn btn-sm btn-ghost" title="Open PO">Open</button>}
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr><td colSpan={11} className="muted" style={{ textAlign: "center", padding: 36 }}>
                    No POs match this filter.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  window.PORepository = PORepository;
})();
