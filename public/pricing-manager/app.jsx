// Root — Cust. Price Manager portal. Fetches pricing context + workflows,
// routes between the workflow list and the drag-and-drop builder.
function App() {
  const [ctx, setCtx] = React.useState(null);
  const [workflows, setWorkflows] = React.useState([]);
  const [activeId, setActiveId] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    Promise.all([
      fetch("/api/pricing/context").then(r => r.json()),
      fetch("/api/pricing/workflows").then(r => r.json()),
    ]).then(([c, w]) => { setCtx(c); setWorkflows(Array.isArray(w) ? w : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // A mutation returns the full serialized workflow — merge it into the list.
  const applyWorkflow = (wf) => {
    if (!wf || !wf.id) return;
    setWorkflows(cur => {
      const idx = cur.findIndex(w => w.id === wf.id);
      if (idx < 0) return [...cur, wf];
      const next = cur.slice(); next[idx] = wf; return next;
    });
  };

  const openWorkflow = (id) => {
    fetch("/api/pricing/workflows/" + id).then(r => r.json()).then(wf => { applyWorkflow(wf); setActiveId(id); window.scrollTo(0, 0); });
  };
  const deleteWorkflow = (id) => {
    fetch("/api/pricing/workflows/" + id, { method: "DELETE" }).then(() => setWorkflows(cur => cur.filter(w => w.id !== id)));
  };

  if (loading || !ctx) {
    return <div className="pm-wrap"><div className="pm-empty">Loading pricing builder…</div></div>;
  }

  const active = workflows.find(w => w.id === activeId);

  if (active) {
    return (
      <window.PricingBuilder
        workflow={active}
        ctx={ctx}
        onChange={applyWorkflow}
        onBack={() => setActiveId(null)}
      />
    );
  }

  return (
    <window.WorkflowList
      workflows={workflows}
      ctx={ctx}
      onOpen={openWorkflow}
      onCreated={(wf) => { applyWorkflow(wf); setActiveId(wf.id); }}
      onDelete={deleteWorkflow}
    />
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
