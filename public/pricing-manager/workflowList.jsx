// WorkflowList — landing screen: all category-scoped pricing workflows + create.
function CreateWorkflowModal({ ctx, onClose, onCreated }) {
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState((ctx.categories || [])[0] || "");
  const [busy, setBusy] = React.useState(false);
  const create = () => {
    setBusy(true);
    fetch("/api/pricing/workflows", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name.trim() || (category + " Pricing"), category, status: "draft" }) })
      .then(r => r.json()).then(wf => onCreated(wf)).catch(() => setBusy(false));
  };
  const inp = { border: "1px solid var(--border)", borderRadius: 7, padding: "8px 10px", fontSize: 13, fontFamily: "inherit", width: "100%", background: "var(--surface)" };
  return (
    <>
      <div className="drawer-scrim open" onClick={onClose} />
      <div className="modal-shell">
        <div className="modal-card" style={{ maxWidth: 460 }}>
          <div className="modal-header">
            <div><div className="card-title" style={{ fontSize: 16 }}>New pricing workflow</div><div className="card-subtitle">Scoped to a product category. Seeds a default waterfall you can edit.</div></div>
            <button className="icon-btn" onClick={onClose} style={{ marginLeft: "auto" }}><I.X size={16} /></button>
          </div>
          <div className="modal-body" style={{ padding: 16 }}>
            <div style={{ marginBottom: 12 }}>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Workflow name</div>
              <input style={inp} value={name} onChange={e => setName(e.target.value)} placeholder={category ? category + " Pricing" : "e.g. Confection Pricing"} autoFocus />
            </div>
            <div>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Product category</div>
              <select style={inp} value={category} onChange={e => setCategory(e.target.value)}>
                {(ctx.categories || []).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <div style={{ flex: 1 }} />
            <button className="btn" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" disabled={busy} onClick={create}><I.Plus size={13} /> Create workflow</button>
          </div>
        </div>
      </div>
    </>
  );
}

function WorkflowList({ workflows, ctx, onOpen, onCreated, onDelete }) {
  const [creating, setCreating] = React.useState(false);
  const statusPill = (s) => {
    const map = { active: ["green", "Active"], draft: ["amber", "Draft"], archived: ["gray", "Archived"] };
    const [cls, label] = map[s] || ["gray", s];
    return <span className={"pill " + cls}><span className="dot" />{label}</span>;
  };
  return (
    <div className="pm-wrap">
      <div className="page-header">
        <div>
          <div className="page-title">Pricing Workflows</div>
          <div className="page-subtitle">Build customer pricing as a drag-and-drop waterfall — scoped per product category. Each stage is a step function of rules at the customer/product level.</div>
        </div>
        <div className="page-header-spacer" />
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setCreating(true)}><I.Plus size={13} /> Create workflow</button>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Workflow</th><th>Category</th><th>Stages</th><th>Effective window</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {workflows.length === 0 && <tr><td colSpan={6} className="pm-empty">No workflows yet — create one to get started.</td></tr>}
              {workflows.map(w => (
                <tr key={w.id} className="clickable" onClick={() => onOpen(w.id)}>
                  <td><div className="row-name">{w.name}</div><div className="row-meta">#{w.id}</div></td>
                  <td>{w.category || "—"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                      {[...(w.stages || [])].sort((a, b) => a.position - b.position).map(s => (
                        <span key={s.id} className="pill gray" style={{ fontSize: 9.5 }}>{s.title}</span>
                      ))}
                    </div>
                  </td>
                  <td style={{ fontSize: 12 }}>{w.effective_start} → {w.effective_end}</td>
                  <td>{statusPill(w.status)}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn btn-sm btn-primary" onClick={() => onOpen(w.id)}>Open <I.ChevronRight size={12} /></button>
                      <button className="btn btn-sm btn-danger" title="Delete" onClick={() => { if (confirm("Delete “" + w.name + "”?")) onDelete(w.id); }}><I.Trash size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {creating && <CreateWorkflowModal ctx={ctx} onClose={() => setCreating(false)} onCreated={(wf) => { setCreating(false); onCreated(wf); }} />}
    </div>
  );
}
window.WorkflowList = WorkflowList;
