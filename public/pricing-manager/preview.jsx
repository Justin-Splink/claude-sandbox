// PricingPreview — live compute of the waterfall for every sample item across
// every customer bracket, mirroring the branching (promo-eligible vs not).
// Click any final price to expand its full step-by-step waterfall.
function PricingPreview({ workflow, ctx }) {
  const [detail, setDetail] = React.useState(null); // {itemId, custId}
  const E = window.PricingEngine;
  const items = (ctx.itemsByCategory && ctx.itemsByCategory[workflow.category]) || [];
  const customers = ctx.customers || [];

  if (items.length === 0) {
    return (
      <div className="pm-preview-wrap">
        <div className="section-head" style={{ marginBottom: 8 }}><div className="section-title" style={{ fontWeight: 700 }}>Live price preview</div></div>
        <div className="card pm-empty">No sample items for “{workflow.category || "—"}”. Set the workflow's category to a product line with items.</div>
      </div>
    );
  }

  const detailItem = detail && items.find(i => i.id === detail.itemId);
  const detailCust = detail && customers.find(c => c.id === detail.custId);
  const detailRun = detailItem && detailCust ? E.computeWaterfall(detailItem, detailCust, workflow, ctx) : null;

  return (
    <div className="pm-preview-wrap">
      <div className="section-head" style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 9 }}>
        <div className="section-title" style={{ fontWeight: 700, fontSize: 15 }}>Live price preview</div>
        <span className="pill green" style={{ fontSize: 10 }}><span className="dot" /> auto-computed</span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12, color: "var(--text-3)" }}>Sample {workflow.category} items → each customer bracket → final price</span>
      </div>

      <div className="card">
        <div className="pm-preview-grid">
          <table className="pm-preview-table">
            <thead>
              <tr>
                <th>Item <span style={{ color: "var(--text-4)", fontWeight: 500 }}>· PO cost</span></th>
                {customers.map(c => (
                  <th key={c.id} className="pm-cust-col">
                    {c.name}
                    <div style={{ marginTop: 3, display: "flex", gap: 4, justifyContent: "flex-end" }}>
                      <span className="pill gray pm-badge-tier">Tier {c.tier}</span>
                      {c.promo ? <span className="pill green pm-badge-tier">promo</span> : <span className="pill gray pm-badge-tier">no promo</span>}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id}>
                  <td>
                    <div className="row-name">{it.name}</div>
                    <div className="row-meta">{it.productType ? window.PricingEngine.cap(it.productType) + " · " : ""}{E.money(it.poCost)}</div>
                  </td>
                  {customers.map(c => {
                    const run = E.computeWaterfall(it, c, workflow, ctx);
                    const open = detail && detail.itemId === it.id && detail.custId === c.id;
                    return (
                      <td key={c.id} className="pm-cust-col">
                        <span className="pm-final" style={{ color: open ? "var(--green-600)" : undefined }}
                          onClick={() => setDetail(open ? null : { itemId: it.id, custId: c.id })}>
                          {E.money(run.final)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {detailRun && (
          <div style={{ padding: "4px 14px 14px" }}>
            <div style={{ fontSize: 12, color: "var(--text-3)", margin: "6px 0 2px" }}>
              Waterfall — <b style={{ color: "var(--text)" }}>{detailItem.name}</b> for <b style={{ color: "var(--text)" }}>{detailCust.name}</b> (Tier {detailCust.tier}{detailCust.promo ? " · promo-eligible" : " · no promo"})
            </div>
            <div className="pm-flow">
              {detailRun.steps.map((s, i) => (
                <React.Fragment key={s.stageId}>
                  {i > 0 && <I.ChevronRight size={13} style={{ color: "var(--text-4)" }} />}
                  <div className="pm-flow-step">
                    <span className="lab">{s.title}</span>
                    <span className="val">{E.money(s.value)}</span>
                    <span className="note">{s.note}{s.delta ? " (" + (s.delta > 0 ? "+" : "") + E.money(s.delta) + ")" : ""}</span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
window.PricingPreview = PricingPreview;
