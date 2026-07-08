// === Product Drawer — simplified for serving ===

function ProductDrawer({ product, onClose }) {
  const open = !!product;
  const { PRODUCT_TINTS, SCORECARDS } = window.NCD;
  const [cached, setCached] = React.useState(product);
  React.useEffect(() => { if (product) setCached(product); }, [product]);

  React.useEffect(() => {
    if (!open) return;
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  const p = cached;
  const sc = p ? SCORECARDS[p.mfgKey] : null;
  const tint = p ? (PRODUCT_TINTS[p.tint] || PRODUCT_TINTS.cocoa) : null;
  const unitCost = p ? p.costPerCase / p.caseUnits : 0;
  const margin = p ? (p.srp - unitCost) / p.srp : 0;
  const marginPct = Math.round(margin * 100);
  const marginTone = marginPct < 20 ? "low" : marginPct < 35 ? "mid" : "ok";

  return (
    <React.Fragment>
      <div className={"drawer-backdrop" + (open ? " open" : "")} onClick={onClose} />
      <aside className={"drawer pd-drawer" + (open ? " open" : "")} aria-hidden={!open}>
        {p && (
          <React.Fragment>
            <div className="drawer-header">
              <div className="drawer-header-main">
                <div className="drawer-eyebrow">
                  <span>Product</span>
                  <span style={{ color: "var(--muted-2)" }}>·</span>
                  <span className="mono">{p.id}</span>
                  <span style={{ color: "var(--muted-2)" }}>·</span>
                  <span className="mono">UPC {p.upc}</span>
                </div>
                <h2 className="drawer-title">{p.name}</h2>
                <div className="drawer-meta-row">
                  <span className="pill pill-violet">{p.brand}</span>
                  <span className="pill pill-neutral">{p.size}</span>
                  <span className="pill pill-neutral">{p.categoryLabel} · {p.subcategory}</span>
                  <span className={"pill " + (p.status === "active" ? "pill-green" : "pill-red")}>
                    <span className="dot" />{p.status === "active" ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
              <button className="drawer-close" onClick={onClose} aria-label="Close"><I.Close /></button>
            </div>

            <div className="drawer-body">
              <div className="pd-hero">
                <div className="pd-hero-thumb" style={{ background: tint.bg, color: tint.ink }}>
                  <div className="pd-hero-code">{p.thumbCode}</div>
                  <div className="pd-hero-brand">{p.brand}</div>
                  <div className="pd-hero-size">{p.size}</div>
                </div>
                <div className="pd-hero-meta">
                  <div className="pd-hero-row">
                    <div className="pd-hero-lbl">Manufacturer of record</div>
                    <div className="pd-hero-val">{sc ? sc.name : "—"}</div>
                  </div>
                  {sc && (
                    <React.Fragment>
                      <div className="pd-hero-row">
                        <div className="pd-hero-lbl">Vendor role</div>
                        <div className="pd-hero-val">{sc.role}</div>
                      </div>
                      <div className="pd-hero-row">
                        <div className="pd-hero-lbl">Broker</div>
                        <div className="pd-hero-val">{sc.broker || "—"}</div>
                      </div>
                      <div className="pd-hero-row">
                        <div className="pd-hero-lbl">Category Manager</div>
                        <div className="pd-hero-val">{sc.cm}</div>
                      </div>
                    </React.Fragment>
                  )}
                  <div className="pd-hero-row">
                    <div className="pd-hero-lbl">Last received</div>
                    <div className="pd-hero-val">{p.lastReceived}</div>
                  </div>
                </div>
              </div>

              <div className="drawer-section">
                <div className="drawer-section-label">Pricing</div>
                <div className="pd-price-grid">
                  <div className="pd-price-tile">
                    <div className="lbl">Case cost</div>
                    <div className="val">${p.costPerCase.toFixed(2)}</div>
                    <div className="sub">per case of {p.caseUnits}</div>
                  </div>
                  <div className="pd-price-tile">
                    <div className="lbl">Unit cost</div>
                    <div className="val">${unitCost.toFixed(3)}</div>
                  </div>
                  <div className="pd-price-tile">
                    <div className="lbl">Suggested retail</div>
                    <div className="val">${p.srp.toFixed(2)}</div>
                  </div>
                  <div className="pd-price-tile">
                    <div className="lbl">Gross margin</div>
                    <div className="val"><span className={"prod-margin prod-margin-" + marginTone}>{marginPct}%</span></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="drawer-footer">
              <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>Source: PIM · cost feed · DC inventory</span>
              <div className="spacer" />
              <button className="btn" onClick={onClose}>Close</button>
              <button className="btn btn-primary">Cut PO</button>
            </div>
          </React.Fragment>
        )}
      </aside>
    </React.Fragment>
  );
}

window.ProductDrawer = ProductDrawer;
