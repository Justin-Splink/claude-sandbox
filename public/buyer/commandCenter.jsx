/* Command Center screen → window.CommandCenter */
(function () {
  const { useMemo, useState } = React;
  const Icon = window.Icon;
  const { money, money2, kmoney, pct, fmtDate, daysUntil } = window.fmt;
  const D = () => window.DATA;

  // Build ranked priority decisions from data for a warehouse scope
  function buildDecisions(wh) {
    const { PRODUCTS, fn, VENDORS } = D();
    const out = [];
    PRODUCTS.forEach((p) => {
      const v = VENDORS[p.vendor];
      const dos = fn.dos(p, wh);
      const weekly = fn.whSum(p.dmd, wh);
      if (weekly <= 0) return;
      const marginCase = p.sell - p.curCost;

      // 1) Reorder / stockout
      if (dos <= 10) {
        const cases = fn.suggestedCases(p, wh);
        const sev = dos <= 5 ? "crit" : "warn";
        out.push({
          id: "re-" + p._id, kind: "reorder", sev, product: p, vendor: v,
          title: p.name, dos, cases,
          orderValue: cases * p.curCost,
          riskWeekly: weekly * marginCase,
          conf: dos <= 5 ? 96 : 90,
          tagText: dos <= 5 ? "Stockout risk" : "Low stock",
          rank: (dos <= 5 ? 0 : 100) + dos,
        });
      }
    });
    // 2) Forward buy (price increase imminent)
    D().PRODUCTS.forEach((p) => {
      if (!p.futureCost) return;
      const du = daysUntil(p.futureDate);
      if (du < 0 || du > 21) return;
      const v = VENDORS[p.vendor];
      const weekly = fn.whSum(p.dmd, wh);
      if (weekly <= 0) return;
      const fwdCases = Math.ceil(weekly * 6 / p.tie) * p.tie; // 6 wks forward
      const savings = (p.futureCost - p.curCost) * fwdCases;
      if (savings < 60) return;
      out.push({
        id: "fb-" + p._id, kind: "forward", sev: "good", product: p, vendor: v,
        title: p.name, cases: fwdCases, du,
        orderValue: fwdCases * p.curCost, savings, conf: 88,
        tagText: "Forward buy", rank: 300 - savings / 100,
      });
    });
    // 3) Rebalance (network only)
    if (wh === "ALL") {
      D().PRODUCTS.forEach((p) => {
        const perWh = D().WAREHOUSES.map((w) => ({ w, d: fn.dos(p, w.id) }));
        const short = perWh.find((x) => x.d <= 7);
        const over = perWh.slice().sort((a, b) => b.d - a.d)[0];
        if (short && over && over.d >= 45 && over.w.id !== short.w.id) {
          const v = VENDORS[p.vendor];
          const moveCases = Math.ceil(fn.whSum(p.dmd, short.w.id) * 1.5 / p.tie) * p.tie;
          out.push({
            id: "rb-" + p._id, kind: "rebalance", sev: "warn", product: p, vendor: v,
            title: p.name, fromWh: over.w, toWh: short.w, cases: moveCases,
            conf: 84, tagText: "Rebalance", rank: 250,
          });
        }
      });
    }
    return out.sort((a, b) => a.rank - b.rank);
  }

  function KPIStrip({ wh }) {
    const { PRODUCTS, fn, OPEN_POS, PRICE_CHANGES } = D();
    const below = PRODUCTS.filter((p) => fn.dos(p, wh) <= 10).length;
    const stockouts = PRODUCTS.filter((p) => fn.dos(p, wh) <= 5).length;
    const openPOs = OPEN_POS.filter((po) => wh === "ALL" || po.wh === wh);
    const poVal = openPOs.reduce((a, b) => a + b.value, 0);
    const fbSavings = buildDecisions(wh).filter((d) => d.kind === "forward").reduce((a, b) => a + b.savings, 0);
    const cards = [
      { label: "Below reorder point", val: below, icon: "alert", accent: "var(--warn)", wash: "var(--warn-wash)", meta: <span><span className="kpi-down">{stockouts}</span> at stockout risk</span> },
      { label: "Projected stockouts · 7d", val: stockouts, sub: "SKUs", icon: "clock", accent: "var(--danger)", wash: "var(--danger-wash)", meta: <span className="muted">Across {wh === "ALL" ? D().WAREHOUSES.length + " divisions" : "this DC"}</span> },
      { label: "Open PO value", val: kmoney(poVal), icon: "truck", accent: "var(--accent)", wash: "var(--accent-wash)", meta: <span className="muted">{openPOs.length} POs in flight</span> },
      { label: "Forward-buy savings", val: kmoney(fbSavings), icon: "sparkle", accent: "var(--good)", wash: "var(--good-wash)", meta: <span><span className="kpi-up">{PRICE_CHANGES.length}</span> price changes pending</span> },
      { label: "Avg margin · 30d", val: "24.8%", icon: "chart", accent: "var(--accent)", wash: "var(--accent-wash)", meta: <span><span className="kpi-up">▲ 0.6 pt</span> vs prior</span> },
    ];
    return (
      <div className="kpi-strip">
        {cards.map((c, i) => (
          <div className="kpi" key={i}>
            <div className="kpi-label">
              <span className="kpi-accent" style={{ background: c.wash, color: c.accent }}><Icon name={c.icon} size={15} /></span>
              {c.label}
            </div>
            <div className="kpi-val">{c.val}{c.sub && <small> {c.sub}</small>}</div>
            <div className="kpi-meta">{c.meta}</div>
          </div>
        ))}
      </div>
    );
  }

  // Aggregate each purchasing vendor's product-level needs into ONE suggested PO.
  function buildVendorDecisions(wh) {
    const { fn, VENDORS } = D();
    const out = [];
    Object.values(VENDORS).forEach((v) => {
      const products = fn.productsForVendor(v.id);
      const lines = {};
      let reorderSkus = 0, stockoutSkus = 0, forwardSkus = 0, forwardSavings = 0, riskWeekly = 0;
      // Reorder / stockout needs
      products.forEach((p) => {
        const weekly = fn.whSum(p.dmd, wh);
        if (weekly <= 0) return;
        const dos = fn.dos(p, wh);
        const sugg = fn.suggestedCases(p, wh);
        if (dos <= 10 && sugg > 0) {
          lines[p._id] = sugg;
          reorderSkus++;
          if (dos <= 5) { stockoutSkus++; riskWeekly += weekly * (p.sell - p.curCost); }
        }
      });
      // Forward buys for imminent price increases (merge into the same PO)
      products.forEach((p) => {
        if (!p.futureCost) return;
        const du = daysUntil(p.futureDate);
        if (du < 0 || du > 21) return;
        const weekly = fn.whSum(p.dmd, wh);
        if (weekly <= 0) return;
        const fwd = Math.ceil(weekly * 6 / p.tie) * p.tie;
        const savings = (p.futureCost - p.curCost) * fwd;
        if (savings < 60) return;
        lines[p._id] = Math.max(lines[p._id] || 0, fwd);
        forwardSkus++; forwardSavings += savings;
      });
      const skuCount = Object.keys(lines).length;
      if (skuCount === 0) return;
      let cases = 0, dollar = 0, pallets = 0;
      Object.entries(lines).forEach(([sku, qty]) => {
        const p = products.find((x) => x._id === sku);
        cases += qty; dollar += qty * p.curCost; pallets += qty / fn.casesPerPallet(p);
      });
      pallets = Math.round(pallets * 10) / 10;
      const ms = window.minStatus(v, lines, products);
      const sev = stockoutSkus > 0 ? "crit" : reorderSkus > 0 ? "warn" : "good";
      const conf = stockoutSkus > 0 ? 96 : reorderSkus > 0 ? 90 : 88;
      out.push({
        vendor: v, lines, cases, dollar, pallets, skuCount,
        reorderSkus, stockoutSkus, forwardSkus, forwardSavings, riskWeekly, ms, sev, conf,
        rank: (stockoutSkus > 0 ? 0 : reorderSkus > 0 ? 100 : 200) - dollar / 1e6,
      });
    });
    return out.sort((a, b) => a.rank - b.rank);
  }

  function VendorDecisionCard({ d, onBuild, onDismiss }) {
    const railK = { crit: "rail-crit", warn: "rail-warn", good: "rail-good" }[d.sev];
    const pillK = { crit: "danger", warn: "warn", good: "good" }[d.sev];
    const tag = d.sev === "crit" ? "At risk" : d.sev === "warn" ? "Requires attention" : "Forward-buy opportunity";
    const bits = [];
    if (d.reorderSkus > 0) bits.push(<span key="r"><b>{d.reorderSkus}</b> SKU{d.reorderSkus !== 1 ? "s" : ""} below reorder{d.stockoutSkus > 0 ? <> (<b className="danger-t">{d.stockoutSkus}</b> at stockout risk)</> : null}</span>);
    if (d.forwardSkus > 0) bits.push(<span key="f"><b>{d.forwardSkus}</b> forward-buy{d.forwardSkus !== 1 ? "s" : ""} ahead of a price increase{d.forwardSavings > 0 ? <> · locks <b className="good-t">{money(d.forwardSavings)}</b></> : null}</span>);
    const meta = [
      ["Suggested lines", d.skuCount],
      ["Total cases", d.cases + " cs"],
      [d.vendor.minType === "truckload" ? "Pallets / min" : "PO value / min", d.vendor.minType === "truckload" ? d.ms.haveLabel : d.ms.haveLabel],
      ["PO value", money(d.dollar)],
    ];
    return (
      <div className="qcard fade-in">
        <div className={"rail " + railK} />
        <div className="qbody">
          <div className="qhead">
            <window.Pill kind={pillK} dot>{tag}</window.Pill>
            <window.VendorChip vendor={d.vendor} size={24} />
            <span className="qtitle">{d.vendor.name}</span>
            <span className="muted" style={{ fontSize: 12.5 }}>{d.vendor.lead}-day lead · {d.vendor.terms}</span>
          </div>
          <div className="qreason">
            Suggested purchase order — {bits.reduce((acc, b, i) => acc.length ? [...acc, <span key={"s" + i} className="muted"> · </span>, b] : [b], [])}.
          </div>
          <div className="qmeta">
            {meta.map(([k, v], i) => (
              <div className="m" key={i}><span className="k">{k}</span><span className="v mono">{v}</span></div>
            ))}
          </div>
          <div style={{ marginTop: 10, maxWidth: 460 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 4 }}>
              <span className="muted">{d.vendor.minType === "truckload" ? "Truckload minimum" : "Order minimum"}</span>
              <span className={d.ms.met ? "good-t" : "warn-t"} style={{ fontWeight: 700 }}>{d.ms.met ? "Meets minimum" : "Below minimum"}</span>
            </div>
            <div className="minbar"><i style={{ width: (d.ms.progress * 100) + "%", background: d.ms.met ? "var(--good)" : "var(--warn)" }} /></div>
          </div>
        </div>
        <div className="qactions">
          <button className="btn-ghost btn btn-sm" onClick={() => onDismiss(d.vendor.id)} title="Dismiss" style={{ width: 30, padding: 0 }}><Icon name="x" size={15} /></button>
          <div className="conf" title="Forecast confidence">
            <span className="bar"><i style={{ width: d.conf + "%" }} /></span>{d.conf}%
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => onBuild(d.vendor.id)}>
            <Icon name="cart" size={15} />Build PO
          </button>
        </div>
      </div>
    );
  }

  function EventFeed({ wh }) {
    const events = D().EVENTS.filter((e) => wh === "ALL" || e.wh.includes(wh));
    const iconFor = { "new-store": "store", "trade-show": "calendar", weather: "sun", season: "sun", reset: "refresh" };
    const colorFor = { high: ["var(--danger)", "var(--danger-wash)"], med: ["var(--warn)", "var(--warn-wash)"], low: ["var(--accent)", "var(--accent-wash)"] };
    return (
      <div className="card card-pad">
        <div className="section-head">
          <div>
            <div className="section-title">Demand signals & events</div>
            <div className="section-sub">Flagged impacts on forecast</div>
          </div>
          <div className="spacer" />
          <window.Pill kind="neutral">{events.length}</window.Pill>
        </div>
        <div className="feed">
          {events.map((e, i) => {
            const [c, w] = colorFor[e.sev];
            const du = daysUntil(e.date);
            return (
              <div className="feed-item" key={i}>
                <span className="feed-ico" style={{ background: w, color: c }}><Icon name={iconFor[e.type]} size={17} /></span>
                <div>
                  <div className="feed-title">{e.title}</div>
                  <div className="feed-meta">
                    <span>{du > 0 ? `in ${du} days` : du === 0 ? "today" : `${-du}d ago`} · {fmtDate(e.date)}</span>
                    <span>·</span>
                    <span className="impact" style={{ color: e.impactDir === "up" ? "var(--good)" : e.impactDir === "down" ? "var(--danger)" : "var(--accent)" }}>
                      {e.impact}
                    </span>
                    {e.wh.length <= 2 && e.wh.map((w2) => <span className="tag mono" key={w2}>{D().WAREHOUSES.find((x) => x.id === w2).code}</span>)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function CommandCenter({ wh, onBuildVendor, onOpenTransfer }) {
    const [dismissed, setDismissed] = useState([]);
    window.scopeLabel = wh === "ALL" ? "network-wide" : "at " + D().WAREHOUSES.find((w) => w.id === wh).code;
    const decisions = useMemo(() => buildVendorDecisions(wh).filter((d) => !dismissed.includes(d.vendor.id)), [wh, dismissed]);
    const top = decisions.slice(0, 6);

    return (
      <div className="page">
        <div style={{ marginBottom: "var(--gap)" }}>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-.02em" }}>Good morning, John.</div>
          <div className="muted" style={{ fontSize: 14, marginTop: 3 }}>
            <b style={{ color: "var(--ink)" }}>{decisions.length} vendor{decisions.length !== 1 ? "s" : ""}</b> need a buying decision {wh === "ALL" ? "across the network" : "at " + D().WAREHOUSES.find((w) => w.id === wh).code} today.
          </div>
        </div>

        <KPIStrip wh={wh} />

        <div className="cols-2-1">
          <div>
            <div className="section-head">
              <Icon name="sparkle" size={18} style={{ color: "var(--accent)" }} />
              <div className="section-title">Priority — suggested purchase orders</div>
              <div className="spacer" />
              <span className="muted" style={{ fontSize: 12.5 }}>By purchasing vendor · ranked by urgency</span>
            </div>
            <div className="queue">
              {top.map((d) => <VendorDecisionCard key={d.vendor.id} d={d} onBuild={onBuildVendor} onDismiss={(id) => setDismissed([...dismissed, id])} />)}
              {top.length === 0 && <div className="card card-pad muted" style={{ textAlign: "center" }}>All caught up — no vendor needs a purchase order in this scope.</div>}
            </div>
          </div>
          <EventFeed wh={wh} />
        </div>
      </div>
    );
  }

  window.CommandCenter = CommandCenter;
})();
