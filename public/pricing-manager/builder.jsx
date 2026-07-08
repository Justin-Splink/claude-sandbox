// PricingBuilder — the drag-and-drop waterfall canvas for one workflow.
// Stage cards reorder via native HTML5 DnD; a palette drops new stages in;
// clicking a stage opens the StagePanel editor. A live preview sits below.
const STAGE_META = {
  start:    { label: "Starting Cost", head: "pm-head-start",    sw: "#64748b" },
  markup:   { label: "Markup",        head: "pm-head-markup",   sw: "#16a34a" },
  discount: { label: "Discount",      head: "pm-head-discount", sw: "#e11d48" },
  tax:      { label: "Taxes",         head: "pm-head-tax",      sw: "#b91c1c" },
  override: { label: "Override",      head: "pm-head-override", sw: "#2563eb" },
  final:    { label: "Final Price",   head: "pm-head-final",    sw: "#334155" },
};
const PALETTE = ["start", "markup", "discount", "tax", "override", "final"];

function ruleLabel(r) {
  const cap = window.PricingEngine.cap;
  const scope = r.scope_type === "all" ? "All customers"
    : r.scope_type === "tier" ? "Tier " + r.scope_value
    : r.scope_type === "product_type" ? cap(r.scope_value || "")
    : (r.scope_value || "—");
  const v = Number(r.value) || 0;
  const eff = r.op === "pct_add" ? "+" + v + "%"
    : r.op === "pct_sub" ? "−" + v + "%"
    : r.op === "amt_add" ? "+$" + v.toFixed(2)
    : r.op === "set" ? "=$" + v.toFixed(2)
    : r.op === "tax_ref" ? "+ tax" : "";
  return { scope, eff, neg: r.op === "pct_sub" };
}

function PricingBuilder({ workflow, ctx, onChange, onBack }) {
  const [selected, setSelected] = React.useState(null);
  const [drag, setDrag] = React.useState(null);   // { kind:"move"|"new", id?, type? }
  const [overId, setOverId] = React.useState(null);
  const [canvasOver, setCanvasOver] = React.useState(false);

  const stages = [...(workflow.stages || [])].sort((a, b) => a.position - b.position);
  const selStage = stages.find(s => s.id === selected);

  const putWf = (patch) => fetch("/api/pricing/workflows/" + workflow.id, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) }).then(r => r.json()).then(onChange);

  const reorder = (draggedId, targetId) => {
    const ids = stages.map(s => s.id);
    const from = ids.indexOf(draggedId);
    if (from < 0) return;
    ids.splice(from, 1);
    let to = targetId == null ? ids.length : ids.indexOf(targetId);
    if (to < 0) to = ids.length;
    ids.splice(to, 0, draggedId);
    fetch("/api/pricing/stages/reorder", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) }).then(r => r.json()).then(onChange);
  };

  // Add a stage, then reorder it just before `beforeId` (or before Final).
  const addStage = (type, beforeId) => {
    return fetch("/api/pricing/workflows/" + workflow.id + "/stages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, title: STAGE_META[type].label }) })
      .then(r => r.json()).then(wf => {
        const ss = [...wf.stages].sort((a, b) => a.position - b.position);
        const newStage = wf.stages.reduce((m, s) => (s.id > m.id ? s : m), wf.stages[0]);
        const rest = ss.filter(s => s.id !== newStage.id);
        const ids = rest.map(s => s.id);
        let at = beforeId ? ids.indexOf(beforeId) : rest.findIndex(s => s.type === "final");
        if (at < 0) at = ids.length;
        ids.splice(at, 0, newStage.id);
        return fetch("/api/pricing/stages/reorder", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) }).then(r => r.json()).then(onChange);
      });
  };

  const deleteStage = (stage) => {
    fetch("/api/pricing/stages/" + stage.id, { method: "DELETE" }).then(r => r.json()).then(wf => { setSelected(null); onChange(wf); });
  };

  const onStageDrop = (e, target) => {
    e.preventDefault(); e.stopPropagation();
    if (drag && drag.kind === "move") reorder(drag.id, target.id);
    else if (drag && drag.kind === "new") addStage(drag.type, target.id);
    setDrag(null); setOverId(null); setCanvasOver(false);
  };
  const onCanvasDrop = (e) => {
    e.preventDefault();
    if (drag && drag.kind === "new") addStage(drag.type); // append before Final
    setDrag(null); setOverId(null); setCanvasOver(false);
  };

  const inp = { border: "1px solid var(--border)", borderRadius: 7, padding: "6px 9px", fontSize: 12.5, fontFamily: "inherit", background: "var(--surface)" };

  return (
    <div className="pm-wrap">
      <div className="crumbs">
        <a onClick={onBack}>Pricing Workflows</a>
        <span className="sep">/</span>
        <span className="current">{workflow.name}</span>
      </div>

      {/* Workflow header */}
      <div className="page-header" style={{ alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <input style={{ ...inp, fontSize: 20, fontWeight: 700, border: "1px solid transparent", background: "transparent", padding: "2px 4px", width: "min(520px, 100%)" }}
            defaultValue={workflow.name} onBlur={e => e.target.value !== workflow.name && putWf({ name: e.target.value })} />
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 8, alignItems: "center" }}>
            <label style={{ fontSize: 11.5, color: "var(--text-3)" }}>Category&nbsp;
              <select style={inp} value={workflow.category || ""} onChange={e => putWf({ category: e.target.value })}>
                <option value="">—</option>{(ctx.categories || []).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label style={{ fontSize: 11.5, color: "var(--text-3)" }}>Effective&nbsp;
              <input type="date" style={inp} defaultValue={workflow.effective_start || ""} onBlur={e => putWf({ effective_start: e.target.value })} />
              &nbsp;→&nbsp;
              <input type="date" style={inp} defaultValue={workflow.effective_end || ""} onBlur={e => putWf({ effective_end: e.target.value })} />
            </label>
            <label style={{ fontSize: 11.5, color: "var(--text-3)" }}>Status&nbsp;
              <select style={inp} value={workflow.status || "draft"} onChange={e => putWf({ status: e.target.value })}>
                <option value="draft">Draft</option><option value="active">Active</option><option value="archived">Archived</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Palette */}
      <div className="card" style={{ padding: "12px 16px", marginBottom: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <span className="eyebrow">Drag a step onto the waterfall</span>
          <div className="pm-palette">
            {PALETTE.map(t => (
              <div key={t} className="pm-chip" draggable
                onDragStart={e => { setDrag({ kind: "new", type: t }); e.dataTransfer.setData("text/plain", t); e.dataTransfer.effectAllowed = "copy"; }}
                onDragEnd={() => { setDrag(null); setOverId(null); setCanvasOver(false); }}>
                <span className="sw" style={{ background: STAGE_META[t].sw }} />{STAGE_META[t].label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Waterfall canvas */}
      <div className={"pm-canvas" + (canvasOver ? " drop-active" : "")}
        onDragOver={e => { if (drag) { e.preventDefault(); setCanvasOver(true); } }}
        onDragLeave={e => { if (e.currentTarget === e.target) setCanvasOver(false); }}
        onDrop={onCanvasDrop}>
        {stages.map((s, i) => {
          const meta = STAGE_META[s.type] || STAGE_META.markup;
          return (
            <React.Fragment key={s.id}>
              {i > 0 && <div className="pm-arrow"><I.ArrowRight size={18} /></div>}
              <div
                className={"pm-stage" + (selected === s.id ? " selected" : "") + (drag && drag.kind === "move" && drag.id === s.id ? " dragging" : "") + (overId === s.id ? " drop-target" : "")}
                draggable
                onDragStart={e => { setDrag({ kind: "move", id: s.id }); e.dataTransfer.setData("text/plain", String(s.id)); e.dataTransfer.effectAllowed = "move"; }}
                onDragEnd={() => { setDrag(null); setOverId(null); setCanvasOver(false); }}
                onDragOver={e => { if (drag) { e.preventDefault(); setOverId(s.id); } }}
                onDragLeave={() => setOverId(o => (o === s.id ? null : o))}
                onDrop={e => onStageDrop(e, s)}
                onClick={() => setSelected(s.id)}>
                <div className={"pm-stage-head " + meta.head}>
                  {meta.label}
                  <I.More size={13} className="grip" />
                </div>
                <div className="pm-stage-body">
                  <div className="pm-stage-title">{s.title}</div>
                  {s.subtitle && <div className="pm-stage-sub">{s.subtitle}</div>}
                  <div className="pm-stage-meta">
                    {s.source && <span className="pill gray" style={{ fontSize: 9.5 }}>{s.source}</span>}
                    {s.tag && <span className="pill amber" style={{ fontSize: 9.5 }}>{s.tag}</span>}
                    {s.time_start && <span className="pill blue" style={{ fontSize: 9.5 }}><I.Clock size={9} /> time-bound</span>}
                  </div>
                  {s.type !== "start" && s.type !== "final" && (
                    <div className="pm-rules">
                      {(s.rules || []).map(r => { const rl = ruleLabel(r); return (
                        <div className="pm-rule" key={r.id}>
                          <span className="scope">{rl.scope}</span>
                          <span className={"eff " + (rl.neg ? "neg" : "pos")}>{rl.eff}</span>
                        </div>
                      ); })}
                      {(s.rules || []).length === 0 && <div className="pm-rule-empty">No rules — click to add</div>}
                    </div>
                  )}
                </div>
              </div>
            </React.Fragment>
          );
        })}
        <div className="pm-add-tail" onClick={() => addStage("markup")}>
          <div><I.Plus size={18} /><div>Add step</div></div>
        </div>
      </div>

      {/* Live preview */}
      <window.PricingPreview workflow={workflow} ctx={ctx} />

      {selStage && (
        <window.StagePanel stage={selStage} workflow={workflow} ctx={ctx}
          onChange={onChange} onClose={() => setSelected(null)} onDeleteStage={deleteStage} />
      )}
    </div>
  );
}
window.PricingBuilder = PricingBuilder;
