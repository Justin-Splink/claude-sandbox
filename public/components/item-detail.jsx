// Item Detail — drawer with ~100 fields organized
const { useState: useStateID } = React;

function ItemDetail({ item, onClose, onApprove, onReject, fieldGroups }) {
  if (!item) return null;
  const [comment, setComment] = useStateID("");
  const [comments, setComments] = useStateID([]);
  const [activeField, setActiveField] = useStateID(null);

  const addComment = (field) => {
    if (!comment.trim()) return;
    setComments([...comments, { field, text: comment, when: "just now", who: "RH" }]);
    setComment("");
    setActiveField(null);
  };

  const fieldHasComment = (k) => comments.some(c => c.field === k);

  return (
    <>
      <div className={"drawer-scrim " + (item ? "open" : "")} onClick={onClose}/>
      <div className={"drawer " + (item ? "open" : "")}>
        <div className="drawer-header">
          <button className="icon-btn" onClick={onClose}><I.X size={16}/></button>
          <div style={{display: "flex", flexDirection: "column", gap: 1}}>
            <div style={{fontWeight: 600, fontSize: 14}}>{item.desc}</div>
            <div style={{fontSize: 11.5, color: "var(--text-3)"}}>
              <span className="row-id">{item.id}</span> · {item.vendorSku} · {item.brand}
            </div>
          </div>
          <div style={{flex: 1}}/>
          <ValidationBar score={item.validation.score} level={item.validation.level}/>
          {item.validation.level !== "green" && (
            <span className="pill amber">
              <I.Warn size={10}/> {item.validation.missing} missing · {item.validation.flagged} flagged
            </span>
          )}
          <button className="icon-btn"><I.More size={16}/></button>
        </div>

        <div className="drawer-body">
          <div className="grid-2" style={{alignItems: "flex-start"}}>
            {/* LEFT — fields */}
            <div style={{display: "flex", flexDirection: "column", gap: 16}}>
              {fieldGroups.map(group => (
                <div className="card" key={group.group}>
                  <div className="subhead">
                    {group.group}
                    <span className="count">· {group.fields.length} fields</span>
                    <div className="spacer"/>
                    {group.fields.some(f => f.warn || f.req && !f.v) && (
                      <span className="pill amber"><I.Warn size={10}/> attention</span>
                    )}
                  </div>
                  <div className="field-grid" style={{borderRadius: 0, border: 0, borderTop: "none"}}>
                    {group.fields.map(f => {
                      const hasWarn = !!f.warn;
                      const hasComment = fieldHasComment(f.k);
                      const empty = !f.v || f.v === "—";
                      const fieldClass =
                        hasWarn ? "field warn" :
                        (empty && f.req) ? "field error" :
                        "field";
                      return (
                        <div key={f.k} className={fieldClass}>
                          <div className="field-label" style={{display: "flex", alignItems: "center", gap: 6}}>
                            {f.k}
                            {f.req && <span style={{color: "var(--rose-500)"}}>*</span>}
                            <div style={{flex: 1}}/>
                            <button
                              className="icon-btn"
                              style={{width: 20, height: 20, color: hasComment ? "var(--blue-600)" : "var(--text-4)"}}
                              onClick={() => setActiveField(activeField === f.k ? null : f.k)}
                              title="Comment on this field"
                            >
                              <I.Comment size={11}/>
                            </button>
                          </div>
                          <div className="field-value">
                            <span style={{color: empty ? "var(--text-4)" : undefined}}>{f.v || "—"}</span>
                          </div>
                          {f.warn && <div className="field-note">⚠ {f.warn}</div>}
                          {activeField === f.k && (
                            <div style={{marginTop: 8, display: "flex", gap: 6}}>
                              <input
                                className="input"
                                autoFocus
                                placeholder={`Comment on "${f.k}"…`}
                                value={comment}
                                onChange={e => setComment(e.target.value)}
                                onKeyDown={e => { if (e.key === "Enter") addComment(f.k); }}
                              />
                              <button className="btn btn-sm btn-primary" onClick={() => addComment(f.k)}>
                                <I.Send size={12}/>
                              </button>
                            </div>
                          )}
                          {comments.filter(c => c.field === f.k).map((c, i) => (
                            <div key={i} style={{
                              marginTop: 8, padding: "6px 8px",
                              background: "var(--blue-50)", borderRadius: 6,
                              fontSize: 11.5, color: "var(--text-2)",
                              display: "flex", gap: 6
                            }}>
                              <div className="av-mini" style={{background: "#FEE2E2", color: "var(--rose-600)"}}>{c.who}</div>
                              <div>
                                <div>{c.text}</div>
                                <div style={{fontSize: 10.5, color: "var(--text-3)"}}>{c.when} · will send to vendor</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* RIGHT — assets + history */}
            <div style={{display: "flex", flexDirection: "column", gap: 16}}>

              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Spec sheet</div>
                    <div className="card-subtitle">{item.hasSpec ? "Provided" : "Not provided"}</div>
                  </div>
                </div>
                <div className="card-body">
                  {item.hasSpec ? (
                    <div className="file-row" style={{padding: 0, border: 0}}>
                      <div className="file-icon pdf">PDF</div>
                      <div className="file-meta">
                        <div className="file-name">{item.vendorSku}-spec.pdf</div>
                        <div className="file-sub">4 pages · 312 KB · checksum verified</div>
                      </div>
                      <div className="file-actions">
                        <button className="btn btn-sm"><I.External size={12}/> Open</button>
                      </div>
                    </div>
                  ) : (
                    <div className="pill amber"><I.Warn size={10}/> Spec sheet missing — required</div>
                  )}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Product photos</div>
                    <div className="card-subtitle">{item.hasPhotos} provided · front, back, nutrition required</div>
                  </div>
                </div>
                <div className="card-body">
                  <div className="photo-strip">
                    {Array.from({length: item.hasPhotos}).map((_, i) => (
                      <div className="thumb" key={i}/>
                    ))}
                    {Array.from({length: Math.max(0, 3 - item.hasPhotos)}).map((_, i) => (
                      <div key={"e"+i} className="thumb" style={{background: "#FEF2F2", borderColor: "#FECACA"}}>
                        <div style={{position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "var(--rose-500)"}}>
                          <I.Plus size={16}/>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-title">Routing</div>
                </div>
                <div className="card-body">
                  <div style={{display: "flex", flexDirection: "column", gap: 10}}>
                    <div style={{fontSize: 12, color: "var(--text-3)"}}>On approval, this item will route to:</div>
                    {item.division.map(d => (
                      <div key={d} style={{
                        display: "flex", alignItems: "center", gap: 10,
                        padding: "8px 10px", border: "1px solid var(--border)",
                        borderRadius: 8
                      }}>
                        <div className="av-mini" style={{background: "var(--green-50)", color: "var(--green-600)"}}>
                          {d.slice(0, 2).toUpperCase()}
                        </div>
                        <div style={{fontWeight: 500, fontSize: 12.5}}>{d}</div>
                        <div style={{flex: 1}}/>
                        <div style={{fontSize: 11.5, color: "var(--text-3)"}}>buyer queue</div>
                        <I.ArrowRight size={12}/>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-title">History</div>
                </div>
                <div style={{padding: "12px 16px"}}>
                  <div className="timeline">
                    <div className="tl-item">
                      <div className="tl-dot blue"><I.Refresh size={10}/></div>
                      <div className="tl-content">
                        <span className="who">System</span><span className="when">1h ago</span>
                        <div className="what">Validated — {item.validation.score}/100 score.</div>
                      </div>
                    </div>
                    <div className="tl-item">
                      <div className="tl-dot amber"><I.Upload size={10}/></div>
                      <div className="tl-content">
                        <span className="who">Annika Wells (Halcyon)</span><span className="when">1h ago</span>
                        <div className="what">Uploaded item from portal — bulk template row 3.</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        <div className="drawer-footer">
          <span className="pill gray">
            <I.Tag size={10}/> Batch B-8821 · pos 3 of 12
          </span>
          <div style={{flex: 1}}/>
          <button className="btn">← Prev</button>
          <button className="btn">Next →</button>
          <div style={{width: 8}}/>
          <button className="btn btn-danger" onClick={() => onReject(item.id)}>
            <I.X size={13}/> Reject — send back
          </button>
          <button className="btn btn-primary" onClick={() => onApprove(item.id)}>
            <I.Check size={13}/> Approve item
          </button>
        </div>
      </div>
    </>
  );
}

window.ItemDetail = ItemDetail;
