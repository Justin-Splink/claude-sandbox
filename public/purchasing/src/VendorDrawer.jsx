// === Vendor Review Drawer (simplified) ===

function VendorDrawer({ vendor, onClose, onApprove, onReject }) {
  const open = !!vendor;
  const { CATEGORY_MANAGERS } = window.NCD;
  const v = vendor || {};
  const [cm, setCm] = React.useState(v.invitedBy || "");
  const [note, setNote] = React.useState("");

  React.useEffect(() => {
    if (vendor) { setCm(vendor.invitedBy || ""); setNote(""); }
  }, [vendor]);

  React.useEffect(() => {
    if (!open) return;
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  const isPending = vendor && vendor.source;

  if (!vendor) return null;

  const lb = v.legalBusiness || {};
  const bi = v.businessInfo || {};
  const cd = v.complianceDocs || {};
  const rel = v.relationship || {};
  const pop = v.productOrderingPayment || {};

  return (
    <>
      <div className={"drawer-backdrop" + (open ? " open" : "")} onClick={onClose} />
      <aside className={"drawer" + (open ? " open" : "")} aria-hidden={!open}>
        <div className="drawer-header">
          <div className="drawer-header-main">
            <div className="drawer-eyebrow">
              <span>Vendor record</span>
              <span style={{ color: "var(--muted-2)" }}>·</span>
              <span className="mono">{v.id}</span>
            </div>
            <h2 className="drawer-title">{v.dba || v.legalName}</h2>
            {v.dba && <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>{v.legalName}</div>}
            <div className="drawer-meta-row">
              {isPending && v.source === "warm_invite" && <span className="pill pill-warm"><span className="dot" />Warm invite via {v.invitedByName}</span>}
              {isPending && v.source === "cold_web" && <span className="pill pill-cold"><span className="dot" />Cold web</span>}
              {!isPending && <span className="pill pill-green"><span className="dot" />Active</span>}
              <span className={"pill " + (v.type === "expense" ? "pill-neutral" : "pill-violet")}>
                {v.type === "expense" ? "Expense vendor" : "Inventory vendor"}
              </span>
            </div>
          </div>
          <button className="drawer-close" onClick={onClose} aria-label="Close"><I.Close /></button>
        </div>

        <div className="drawer-body">
          {isPending ? (
            <>
              {v.invitedNote && (
                <div className="drawer-section">
                  <div className="drawer-section-label">Note from {v.invitedByName}</div>
                  <div className="long-text">{v.invitedNote}</div>
                </div>
              )}

              <div className="drawer-section">
                <div className="drawer-section-label">Legal business information</div>
                <dl className="field-grid">
                  <dt>Legal name</dt><dd>{lb.legalName || "—"}</dd>
                  <dt>D/B/A</dt><dd>{lb.dba || "—"}</dd>
                  <dt>Sales contact</dt><dd>{lb.salesContact?.firstName ? `${lb.salesContact.firstName} ${lb.salesContact.lastName}` : "—"}</dd>
                  <dt>Email</dt><dd className="mono">{lb.salesContact?.email || "—"}</dd>
                </dl>
              </div>

              {bi.businessType && (
                <div className="drawer-section">
                  <div className="drawer-section-label">Business info</div>
                  <dl className="field-grid">
                    <dt>Type</dt><dd>{bi.businessType}</dd>
                    <dt>Years in business</dt><dd>{bi.yearsInBusiness} years</dd>
                    <dt>Tax ID</dt><dd className="mono">{bi.taxId}</dd>
                    <dt>Website</dt><dd>{bi.website}</dd>
                  </dl>
                </div>
              )}

              <div className="drawer-section">
                <div className="drawer-section-label">Compliance</div>
                <div className="doc-list">
                  <div className={"doc-row" + (cd.w9?.onFile ? "" : " missing")}>
                    {cd.w9?.onFile ? <I.Doc /> : <I.Alert />}
                    <div className="doc-name">W-9</div>
                    <div className="doc-meta">{cd.w9?.onFile ? "on file" : "missing"}</div>
                  </div>
                  <div className={"doc-row" + (cd.coi?.onFile ? "" : " missing")}>
                    {cd.coi?.onFile ? <I.Doc /> : <I.Alert />}
                    <div className="doc-name">Certificate of Insurance</div>
                    <div className="doc-meta">{cd.coi?.expired ? "expired" : cd.coi?.onFile ? "on file" : "missing"}</div>
                  </div>
                </div>
              </div>

              <div className="drawer-section">
                <div className="drawer-section-label">Relationship</div>
                <dl className="field-grid">
                  <dt>Category</dt><dd>{rel.category || "—"}</dd>
                  <dt>Product hint</dt><dd>{rel.productHint || "—"}</dd>
                  <dt>Broker</dt><dd>{rel.brokerRelationship || "—"}</dd>
                </dl>
              </div>

              {pop.netTerms && (
                <div className="drawer-section">
                  <div className="drawer-section-label">Terms</div>
                  <dl className="field-grid">
                    <dt>Net terms</dt><dd>{pop.netTerms}</dd>
                    <dt>Lead time</dt><dd>{pop.leadTimeDays} days</dd>
                    <dt>Min order</dt><dd>{pop.minimumOrder} {pop.orderUnitType}s</dd>
                  </dl>
                </div>
              )}

              {v.type === "inventory" && (
                <div className="drawer-section">
                  <div className="drawer-section-label">On approve — assign category manager</div>
                  <div className="assign-cm">
                    <span className="assign-cm-label">CM</span>
                    <select value={cm} onChange={e => setCm(e.target.value)}>
                      <option value="">— select —</option>
                      {CATEGORY_MANAGERS.map(c => <option key={c.id} value={c.id}>{c.name} · {c.category}</option>)}
                    </select>
                  </div>
                </div>
              )}

              <div className="drawer-section">
                <div className="drawer-section-label">Internal note (optional)</div>
                <textarea
                  placeholder="Visible to assigned CM and AP. Won't be shared with the vendor."
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  rows={3}
                  style={{ width: "100%", border: "1px solid var(--border)", borderRadius: "var(--rad)", padding: "8px 10px", fontSize: 12.5, resize: "vertical", background: "var(--surface)" }}
                />
              </div>
            </>
          ) : (
            <div className="drawer-section">
              <div className="drawer-section-label">Summary</div>
              <dl className="field-grid">
                <dt>Vendor ID</dt><dd className="mono">{v.id}</dd>
                <dt>Role</dt><dd>{v.role}</dd>
                <dt>Category</dt><dd>{v.categoryHint}</dd>
                <dt>Broker</dt><dd>{v.broker}</dd>
                <dt>Divisions</dt><dd>{v.divisions && v.divisions.length ? v.divisions.join(", ") : "—"}</dd>
                <dt>Active items</dt><dd>{v.activeItems}</dd>
                <dt>Last PO</dt><dd>{v.lastPO}</dd>
              </dl>
              {v.note && (
                <div style={{ marginTop: 14, padding: "10px 12px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--rad)", fontSize: 12.5, color: "var(--ink-2)" }}>
                  {v.note}
                </div>
              )}
              <div style={{ marginTop: 16 }}>
                <button className="btn btn-primary" onClick={() => { onClose(); window.dispatchEvent(new CustomEvent("ncd-open-detail")); }}>
                  Open full vendor record <I.Chevron />
                </button>
              </div>
            </div>
          )}
        </div>

        {isPending && (
          <div className="drawer-footer">
            <button className="btn btn-danger" onClick={() => onReject(v)}><I.X /> Reject</button>
            <div className="spacer" />
            <button
              className="btn btn-success btn-lg"
              disabled={v.type === "inventory" && !cm}
              onClick={() => onApprove(v, cm)}
            >
              <I.Check /> Approve
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

window.VendorDrawer = VendorDrawer;
window.IntakeAtoms = {
  Section: ({ children }) => <div className="drawer-section">{children}</div>,
  KV: ({ label, val }) => <div className="kv-row"><dt>{label}</dt><dd>{val || "—"}</dd></div>,
  Tile: ({ label, val }) => <div className="terms-tile"><div className="lbl">{label}</div><div className="val">{val || "—"}</div></div>,
  DocRow: ({ label, doc }) => (
    <div className={"doc-row" + (doc?.onFile ? "" : " missing")}>
      <I.Doc /><div className="doc-name">{label}</div>
      <div className="doc-meta">{doc?.onFile ? "on file" : "missing"}</div>
    </div>
  ),
};
