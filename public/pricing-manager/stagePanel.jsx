// StagePanel — right drawer to edit a stage (step function): its metadata,
// source, tag/time-bounds, and its rules (one per customer/product scope).
// Every mutation persists to the backend and returns the full workflow.
function StagePanel({ stage, workflow, ctx, onChange, onClose, onDeleteStage }) {
  const [busy, setBusy] = React.useState(false);
  const api = (url, opts) => { setBusy(true); return fetch(url, opts).then(r => r.json()).then(wf => { setBusy(false); onChange(wf); return wf; }).catch(() => setBusy(false)); };

  const patchStage = (patch) => api("/api/pricing/stages/" + stage.id, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
  const addRule = () => api("/api/pricing/stages/" + stage.id + "/rules", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scope_type: "all", op: stage.type === "tax" ? "tax_ref" : stage.type === "discount" ? "pct_sub" : stage.type === "override" ? "amt_add" : "pct_add", value: 0 }) });
  const patchRule = (id, patch) => api("/api/pricing/rules/" + id, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
  const delRule = (id) => api("/api/pricing/rules/" + id, { method: "DELETE" });

  const OPS = [
    { v: "pct_add", label: "Markup +%" },
    { v: "pct_sub", label: "Discount −%" },
    { v: "amt_add", label: "Add $/unit" },
    { v: "set", label: "Set price =$" },
    { v: "tax_ref", label: "Tax (from tax table)" },
  ];
  const SCOPES = [
    { v: "all", label: "All customers" },
    { v: "tier", label: "Customer tier" },
    { v: "account", label: "Specific account" },
    { v: "product_type", label: "Product type" },
    { v: "product", label: "Specific product" },
  ];
  const categoryItems = (ctx.itemsByCategory && ctx.itemsByCategory[workflow.category]) || [];
  const inp = { border: "1px solid var(--border)", borderRadius: 7, padding: "7px 9px", fontSize: 12.5, fontFamily: "inherit", background: "var(--surface)", width: "100%" };
  const isStructural = stage.type === "start" || stage.type === "final";

  function scopeValueField(r) {
    if (r.scope_type === "all") return <span style={{ fontSize: 12, color: "var(--text-4)" }}>—</span>;
    if (r.scope_type === "tier") return (
      <select style={inp} value={r.scope_value || ""} onChange={e => patchRule(r.id, { scope_value: e.target.value })}>
        <option value="">Tier…</option>{(ctx.tiers || []).map(t => <option key={t} value={t}>Tier {t}</option>)}
      </select>);
    if (r.scope_type === "account") return (
      <select style={inp} value={r.scope_value || ""} onChange={e => patchRule(r.id, { scope_value: e.target.value })}>
        <option value="">Account…</option>{(ctx.customers || []).map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
      </select>);
    if (r.scope_type === "product_type") return (
      <select style={inp} value={r.scope_value || ""} onChange={e => patchRule(r.id, { scope_value: e.target.value })}>
        <option value="">Type…</option>{(ctx.productTypes || []).map(t => <option key={t} value={t}>{window.PricingEngine.cap(t)}</option>)}
      </select>);
    if (r.scope_type === "product") return (
      <select style={inp} value={r.scope_value || ""} onChange={e => patchRule(r.id, { scope_value: e.target.value })}>
        <option value="">Product…</option>{categoryItems.map(i => <option key={i.id} value={i.name}>{i.name}</option>)}
      </select>);
    return null;
  }

  return (
    <>
      <div className="drawer-scrim open" onClick={onClose} />
      <div className="drawer open">
        <div className="drawer-header">
          <button className="icon-btn" onClick={onClose}><I.X size={16} /></button>
          <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{stage.title}</div>
            <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>{window.PricingEngine.cap(stage.type)} step function</div>
          </div>
          <div style={{ flex: 1 }} />
          {!isStructural && <button className="btn btn-sm btn-danger" onClick={() => onDeleteStage(stage)} title="Remove stage"><I.Trash size={13} /></button>}
        </div>

        <div className="drawer-body" style={{ padding: 16 }}>
          <div style={{ marginBottom: 12 }}>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Stage name</div>
            <input style={inp} defaultValue={stage.title} onBlur={e => e.target.value !== stage.title && patchStage({ title: e.target.value })} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Description</div>
            <textarea style={{ ...inp, minHeight: 54, resize: "vertical" }} defaultValue={stage.subtitle || ""} onBlur={e => e.target.value !== stage.subtitle && patchStage({ subtitle: e.target.value })} />
          </div>

          {stage.type === "start" && (
            <div style={{ marginBottom: 12 }}>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Cost source</div>
              <select style={inp} value={stage.source || "PO Cost"} onChange={e => patchStage({ source: e.target.value })}>
                <option>PO Cost</option><option>True Cost</option><option>Tax table</option>
              </select>
            </div>
          )}

          {!isStructural && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 6 }}>Tag (optional)</div>
                  <select style={inp} value={stage.tag || ""} onChange={e => patchStage({ tag: e.target.value || null })}>
                    <option value="">None</option><option value="promo">Promo (eligible only)</option><option value="trade-show">Trade show</option><option value="prebook">Prebook</option>
                  </select>
                </div>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 6 }}>Source</div>
                  <select style={inp} value={stage.source || ""} onChange={e => patchStage({ source: e.target.value || null })}>
                    <option value="">—</option><option>PO Cost</option><option>True Cost</option><option>Tax table</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 6 }}>Time bound — start</div>
                  <input type="date" style={inp} defaultValue={stage.time_start || ""} onBlur={e => patchStage({ time_start: e.target.value || null })} />
                </div>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 6 }}>Time bound — end</div>
                  <input type="date" style={inp} defaultValue={stage.time_end || ""} onBlur={e => patchStage({ time_end: e.target.value || null })} />
                </div>
              </div>

              <div className="subhead" style={{ padding: 0, border: "none", marginBottom: 8, display: "flex", alignItems: "center" }}>
                <span style={{ fontWeight: 600, fontSize: 13 }}>Rules</span>
                <span className="count" style={{ marginLeft: 6 }}>· one per customer/product scope</span>
                <div style={{ flex: 1 }} />
                <button className="btn btn-sm" onClick={addRule} disabled={busy}><I.Plus size={12} /> Add rule</button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {(stage.rules || []).map(r => (
                  <div key={r.id} style={{ border: "1px solid var(--border-soft)", borderRadius: 9, padding: 10 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                      <div>
                        <div className="eyebrow" style={{ marginBottom: 4 }}>Applies to</div>
                        <select style={inp} value={r.scope_type} onChange={e => patchRule(r.id, { scope_type: e.target.value, scope_value: null })}>
                          {SCOPES.map(s => <option key={s.v} value={s.v}>{s.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <div className="eyebrow" style={{ marginBottom: 4 }}>Which</div>
                        {scopeValueField(r)}
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: r.op === "tax_ref" ? "1fr auto" : "1fr 110px auto", gap: 8, alignItems: "end" }}>
                      <div>
                        <div className="eyebrow" style={{ marginBottom: 4 }}>Operation</div>
                        <select style={inp} value={r.op} onChange={e => patchRule(r.id, { op: e.target.value })}>
                          {OPS.map(o => <option key={o.v} value={o.v}>{o.label}</option>)}
                        </select>
                      </div>
                      {r.op !== "tax_ref" && (
                        <div>
                          <div className="eyebrow" style={{ marginBottom: 4 }}>Value</div>
                          <input type="number" step="0.01" style={{ ...inp, textAlign: "right" }} defaultValue={r.value} onBlur={e => Number(e.target.value) !== r.value && patchRule(r.id, { value: e.target.value })} />
                        </div>
                      )}
                      <button className="btn btn-sm btn-danger" style={{ height: 32 }} onClick={() => delRule(r.id)}><I.X size={13} /></button>
                    </div>
                  </div>
                ))}
                {(stage.rules || []).length === 0 && <div style={{ fontSize: 12, color: "var(--text-4)", fontStyle: "italic", padding: "6px 0" }}>No rules — this stage passes price through unchanged.</div>}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
window.StagePanel = StagePanel;
