// CM Vendor Review — the hero screen
const { useState: useStateVR } = React;

function StageStepper({ step }) {
  const stages = [
    { key: 1, label: "AP intake" },
    { key: 2, label: "CM review" },
    { key: 3, label: "AP activation" },
    { key: 4, label: "Vendor uploads" },
    { key: 5, label: "Buyer slot" }
  ];
  return (
    <div style={{display: "flex", alignItems: "center", gap: 0, fontSize: 11.5}}>
      {stages.map((s, i) => {
        const state = s.key < step ? "done" : s.key === step ? "active" : "todo";
        return (
          <React.Fragment key={s.key}>
            <div style={{display: "flex", alignItems: "center", gap: 6, color: state === "todo" ? "var(--text-4)" : "var(--text-2)"}}>
              <div style={{
                width: 18, height: 18, borderRadius: 999,
                display: "grid", placeItems: "center",
                background: state === "done" ? "var(--green-500)" : state === "active" ? "#fff" : "#fff",
                border: state === "active" ? "1.5px solid var(--green-500)" : "1.5px solid " + (state === "done" ? "var(--green-500)" : "var(--border-strong)"),
                color: state === "done" ? "#fff" : state === "active" ? "var(--green-600)" : "var(--text-4)",
                fontSize: 10, fontWeight: 700, fontVariantNumeric: "tabular-nums"
              }}>
                {state === "done" ? <I.Check size={10} stroke={3}/> : s.key}
              </div>
              <span style={{fontWeight: state === "active" ? 600 : 500, color: state === "active" ? "var(--text)" : undefined}}>{s.label}</span>
            </div>
            {i < stages.length - 1 && (
              <div style={{width: 24, height: 1, background: state === "done" ? "var(--green-500)" : "var(--border)", margin: "0 8px"}}/>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function VendorReview({ vendor, onBack, onApprove, buyers }) {
  // Local editable state
  const [terms, setTerms] = useStateVR(vendor.terms);
  const [swellGuaranteed, setSwellGuaranteed] = useStateVR(vendor.swell.guaranteed);
  const [swellAllowance, setSwellAllowance] = useStateVR(vendor.swell.allowance);
  const [broker, setBroker] = useStateVR(vendor.broker || "");
  const [hasBroker, setHasBroker] = useStateVR(!!vendor.broker);
  const [divisions, setDivisions] = useStateVR(new Set(vendor.divisions));
  const [editing, setEditing] = useStateVR(null);

  const toggleDiv = (d) => {
    const next = new Set(divisions);
    if (next.has(d)) next.delete(d); else next.add(d);
    setDivisions(next);
  };

  const allDivisions = ["Polep", "HLA", "Century", "Colonial", "Allen"];

  const allValid = (hasBroker ? broker.length > 0 : true);

  return (
    <div className="page">
      <div className="crumbs">
        <a onClick={onBack}>Dashboard</a>
        <span className="sep">/</span>
        <a onClick={onBack}>Vendor reviews</a>
        <span className="sep">/</span>
        <span className="current">{vendor.vendor}</span>
      </div>

      <div className="page-header">
        <button className="btn" onClick={onBack}><I.Back size={13}/> Back</button>
        <div>
          <div className="page-title" style={{display: "flex", alignItems: "center", gap: 10}}>
            {vendor.vendor}
            <span className="pill gray"><span className="dot"/>{vendor.id}</span>
          </div>
          <div className="page-subtitle">
            {vendor.category} · HQ {vendor.hq} · submitted {vendor.submitted} by {vendor.submittedBy.split('·')[1]?.trim()}
          </div>
        </div>
        <div className="page-header-spacer"/>
        <div className="page-header-actions">
          <span className={"pill " + vendor.sla.level}><I.Clock size={10}/> {vendor.sla.label}</span>
          <button className="btn"><I.Comment size={13}/> Add comment</button>
          <button className="btn"><I.More size={13}/></button>
        </div>
      </div>

      <div className="card" style={{padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 16}}>
        <StageStepper step={vendor.stageStep}/>
        <div style={{flex: 1}}/>
        <div style={{fontSize: 11.5, color: "var(--text-3)"}}>
          After your approval, this vendor routes to AP for activation. Vendor cannot upload items until activated.
        </div>
      </div>

      <div className="grid-2" style={{alignItems: "flex-start"}}>
        {/* LEFT — review surface */}
        <div style={{display: "flex", flexDirection: "column", gap: 20}}>

          {/* Negotiated terms */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Negotiated terms</div>
                <div className="card-subtitle">Confirm these match the countersigned master terms document</div>
              </div>
              <div className="card-actions">
                <button className="btn btn-sm"><I.External size={12}/> Open terms doc</button>
              </div>
            </div>
            <div className="card-body" style={{padding: 16}}>
              <div className="field-grid">
                {[
                  ["Payment terms", "payment"],
                  ["Freight terms", "freight"],
                  ["Dating", "dating"],
                  ["Early-pay discount", "earlyPay"]
                ].map(([label, key]) => (
                  <div className="field" key={key}>
                    <div className="field-label">{label}</div>
                    {editing === key ? (
                      <input
                        className="input"
                        autoFocus
                        defaultValue={terms[key]}
                        onBlur={(e) => { setTerms({...terms, [key]: e.target.value}); setEditing(null); }}
                        onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }}
                      />
                    ) : (
                      <div className="field-value">
                        {terms[key]}
                        <button className="icon-btn edit" onClick={() => setEditing(key)} aria-label="edit">
                          <I.Pencil size={12}/>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Swell guarantee */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Swell allowance</div>
                <div className="card-subtitle">Verify guaranteed-vs-not-guaranteed matches the negotiation</div>
              </div>
            </div>
            <div className="card-body" style={{padding: 0}}>
              <div className="toggle-row">
                <div className={"switch " + (swellGuaranteed ? "on" : "")} onClick={() => setSwellGuaranteed(!swellGuaranteed)}/>
                <div>
                  <div className="label">Swell is guaranteed</div>
                  <div className="help">Vendor accepts full credit on damaged / expired product on a published schedule</div>
                </div>
                <div className="meta">
                  <span className={"pill " + (swellGuaranteed ? "green" : "amber")}>
                    <span className="dot"/>{swellGuaranteed ? "Guaranteed" : "Not guaranteed"}
                  </span>
                </div>
              </div>
              <div style={{padding: "12px 14px", display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 14, alignItems: "center"}}>
                <div className="field-label" style={{padding: 0}}>Allowance</div>
                <input className="input"
                  style={{maxWidth: 260}}
                  value={swellAllowance}
                  onChange={e => setSwellAllowance(e.target.value)}/>
                <div style={{fontSize: 11.5, color: "var(--text-3)"}}>
                  AP-recorded: <span style={{color: "var(--text)"}}>{vendor.swell.allowance}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Broker of record */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Broker of record</div>
                <div className="card-subtitle">Required for brokered relationships; commissions flow to this broker</div>
              </div>
            </div>
            <div className="card-body" style={{padding: 0}}>
              <div className="toggle-row">
                <div className={"switch " + (hasBroker ? "on" : "")} onClick={() => setHasBroker(!hasBroker)}/>
                <div>
                  <div className="label">This vendor has a broker</div>
                  <div className="help">Disable for direct-to-distributor relationships</div>
                </div>
              </div>
              {hasBroker && (
                <div style={{padding: "12px 14px", display: "grid", gridTemplateColumns: "auto 1fr", gap: 14, alignItems: "center"}}>
                  <div className="field-label" style={{padding: 0}}>Broker</div>
                  <select className="select" value={broker} onChange={e => setBroker(e.target.value)}>
                    <option value="">— Select broker —</option>
                    <option>Northbridge Sales Group</option>
                    <option>Heritage Bakery Brokers</option>
                    <option>Coldline Reps</option>
                    <option>Pacific Crest Brokerage</option>
                    <option>Atlas National Brokers</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Divisions */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Divisions this vendor supplies</div>
                <div className="card-subtitle">Item approvals will route to the buyer for each checked division</div>
              </div>
            </div>
            <div className="card-body">
              <div className="chk-group">
                {allDivisions.map(d => {
                  const buyer = buyers.find(b => (b.divisions || []).includes(d));
                  const on = divisions.has(d);
                  return (
                    <label key={d} className={"chk-pill" + (on ? " on" : "")}>
                      <input type="checkbox" className="cbx" checked={on} onChange={() => toggleDiv(d)}/>
                      <span style={{fontWeight: 600}}>{d}</span>
                      <span style={{color: "var(--text-3)", fontSize: 11.5}}>→ {buyer ? buyer.name.split(" ")[0] : "—"}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Reviewer notes</div>
                <div className="card-subtitle">Visible to AP and the buyer team</div>
              </div>
            </div>
            <div className="card-body">
              <textarea className="input" placeholder="Add notes for AP or yourself…" defaultValue={vendor.notes}/>
            </div>
          </div>
        </div>

        {/* RIGHT — context rail */}
        <div style={{display: "flex", flexDirection: "column", gap: 20}}>

          {/* Documents */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Documents from AP</div>
                <div className="card-subtitle">{vendor.docs.length} files</div>
              </div>
              <div className="card-actions">
                <button className="btn btn-sm"><I.Upload size={12}/> Attach</button>
              </div>
            </div>
            <div>
              {vendor.docs.map((d, i) => (
                <div className="file-row" key={i}>
                  <div className={"file-icon " + (d.type === "pdf" ? "pdf" : d.type === "xls" ? "xls" : "img")}>
                    {d.type.toUpperCase()}
                  </div>
                  <div className="file-meta">
                    <div className="file-name">{d.name}</div>
                    <div className="file-sub">{d.size}{d.warn ? " · ⚠ needs initials" : ""}</div>
                  </div>
                  <div className="file-actions">
                    <button className="icon-btn"><I.External size={13}/></button>
                    <button className="icon-btn"><I.Download size={13}/></button>
                  </div>
                </div>
              ))}
              {vendor.docs.length === 0 && (
                <div style={{padding: "20px 14px", textAlign: "center", color: "var(--text-3)", fontSize: 12.5}}>
                  No documents attached.
                </div>
              )}
            </div>
          </div>

          {/* Vendor at a glance */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Vendor at a glance</div>
            </div>
            <div style={{padding: 0}}>
              {[
                ["Legal name", vendor.vendor + ", LLC"],
                ["DBA", vendor.vendor],
                ["Headquarters", vendor.hq],
                ["Estimated SKUs", vendor.assumedItems + " items"],
                ["Vendor portal", "Pending activation"],
                ["AP code", "—"]
              ].map(([k, v]) => (
                <div key={k} style={{
                  display: "flex", justifyContent: "space-between",
                  padding: "9px 16px",
                  borderBottom: "1px solid var(--border-soft)",
                  fontSize: 12.5
                }}>
                  <span style={{color: "var(--text-3)"}}>{k}</span>
                  <span style={{fontWeight: 500}}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Activity */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Audit trail</div>
            </div>
            <div style={{padding: "12px 16px"}}>
              <div className="timeline">
                <div className="tl-item">
                  <div className="tl-dot amber"><I.Send size={10}/></div>
                  <div className="tl-content">
                    <span className="who">Lauren Cho</span><span className="when">{vendor.submitted}</span>
                    <div className="what">Submitted vendor packet for CM review.</div>
                    <div className="quote">"Reviewed terms with vendor; swell at 1.5% is on the new master agreement, p.7."</div>
                  </div>
                </div>
                <div className="tl-item">
                  <div className="tl-dot blue"><I.Doc size={10}/></div>
                  <div className="tl-content">
                    <span className="who">System</span><span className="when">May 30 · 11:14 AM</span>
                    <div className="what">Master terms countersigned — uploaded to AP intake.</div>
                  </div>
                </div>
                <div className="tl-item">
                  <div className="tl-dot"><I.Building size={10}/></div>
                  <div className="tl-content">
                    <span className="who">Lauren Cho</span><span className="when">May 28 · 4:02 PM</span>
                    <div className="what">Created vendor profile — first contact via Northbridge Sales.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Sticky action bar */}
      <div className="action-bar">
        <div className="summary">
          <div className="item">
            <div className="l">Terms</div>
            <div className="v">{terms.payment} · {terms.freight}</div>
          </div>
          <div className="sep"/>
          <div className="item">
            <div className="l">Swell</div>
            <div className="v">{swellGuaranteed ? "Guaranteed " : "Not gtd · "}{swellAllowance}</div>
          </div>
          <div className="sep"/>
          <div className="item">
            <div className="l">Broker</div>
            <div className="v">{hasBroker ? (broker || "— select —") : "Direct"}</div>
          </div>
          <div className="sep"/>
          <div className="item">
            <div className="l">Divisions</div>
            <div className="v">{divisions.size} selected</div>
          </div>
        </div>
        <div className="spacer"/>
        <button className="btn btn-danger"><I.X size={13}/> Reject — send back to AP</button>
        <button className="btn">Save draft</button>
        <button
          className="btn btn-primary btn-lg"
          disabled={!allValid}
          onClick={onApprove}>
          Approve & route to AP <I.ArrowRight size={14}/>
        </button>
      </div>
    </div>
  );
}

window.VendorReview = VendorReview;
