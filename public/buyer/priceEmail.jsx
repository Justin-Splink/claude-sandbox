/* Email Sync — ConnectEmailModal + EmailReviewSection
   → window.ConnectEmailModal, window.EmailReviewSection
*/
(function () {
  const { useState, useMemo, useEffect } = React;
  const Icon = window.Icon;
  const { money, money2, pct, fmtDate } = window.fmt;
  const D = () => window.DATA;

  /* ============================ MODAL ============================ */

  const PROVIDERS = [
    { id: "gmail",   name: "Gmail",                desc: "Google Workspace · OAuth 2.0",  color: "#EA4335" },
    { id: "msft",    name: "Microsoft 365",        desc: "Outlook / Exchange · OAuth 2.0", color: "#0078D4" },
    { id: "imap",    name: "IMAP / Other",         desc: "Connect any mailbox via IMAP",   color: "#5B6470" },
  ];

  function Step({ n, label, active, done }) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{
          width: 22, height: 22, borderRadius: "50%",
          background: done ? "var(--good)" : active ? "var(--accent)" : "var(--line-2)",
          color: done || active ? "#fff" : "var(--muted)",
          fontSize: 11, fontWeight: 700, display: "grid", placeItems: "center",
          transition: "all .15s"
        }}>{done ? <Icon name="check" size={12} /> : n}</span>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: active || done ? "var(--ink)" : "var(--muted)" }}>{label}</span>
      </div>
    );
  }

  function ProviderTile({ p, active, onClick }) {
    return (
      <div className="card clickable" onClick={onClick} role="button"
        style={{ padding: 18, border: active ? "2px solid var(--accent)" : "1px solid var(--line)", background: active ? "var(--accent-wash)" : "var(--surface)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span className="logo-chip" style={{ background: p.color, width: 44, height: 44, fontSize: 17 }}>
            {p.id === "gmail" ? "G" : p.id === "msft" ? "O" : <Icon name="mail" size={20} />}
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14.5, fontWeight: 700 }}>{p.name}</div>
            <div className="cell-sub" style={{ fontSize: 12.5, marginTop: 2 }}>{p.desc}</div>
          </div>
          <span className={"chk" + (active ? " on" : "")} style={{ borderRadius: "50%" }}>{active && <Icon name="check" size={11} />}</span>
        </div>
      </div>
    );
  }

  function ConnectEmailModal({ initialConnection, onConnected, onClose }) {
    const [step, setStep] = useState(initialConnection ? 4 : 1);
    const [provider, setProvider] = useState(initialConnection?.providerId || "gmail");
    const [email, setEmail] = useState(initialConnection?.email || "john.smith@palletfoods.com");
    const [domains, setDomains] = useState(initialConnection?.domains || [
      "redbull.com", "fritolay.com", "hersheys.com", "monsterenergy.com",
      "altria.com", "conagra.com", "mars.com", "keurigdrpepper.com",
    ]);
    const [keywords, setKeywords] = useState(initialConnection?.keywords || [
      "price change", "list cost", "price update", "cost adjustment", "PFCC", "effective"
    ]);
    const [authing, setAuthing] = useState(false);
    const [addDomain, setAddDomain] = useState("");

    const next = () => setStep((s) => Math.min(4, s + 1));
    const back = () => setStep((s) => Math.max(1, s - 1));
    const proceedAuth = () => {
      setAuthing(true);
      setTimeout(() => { setAuthing(false); next(); }, 950);
    };
    const finish = () => {
      onConnected({ providerId: provider, providerName: PROVIDERS.find((p) => p.id === provider).name, email, domains, keywords, connectedAt: "2026-05-30" });
      onClose();
    };

    const p = PROVIDERS.find((x) => x.id === provider);

    return (
      <div className="modal-wrap">
        <div className="scrim show" onClick={onClose} style={{ position: "absolute" }} />
        <div className="modal show" style={{ position: "relative", width: 640 }}>
          <div className="modal-head" style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span className="kpi-accent" style={{ background: "var(--accent-wash)", color: "var(--accent)", width: 36, height: 36 }}><Icon name="mail" size={18} /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{initialConnection ? "Email sync settings" : "Connect email for price-change monitoring"}</div>
              <div className="cell-sub" style={{ fontSize: 12.5 }}>Auto-detect vendor cost changes — buyer approves before they flow in.</div>
            </div>
            <button className="icon-btn" onClick={onClose}><Icon name="x" size={18} /></button>
          </div>

          {/* stepper */}
          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 24px", borderBottom: "1px solid var(--line)", background: "var(--surface-2)" }}>
            <Step n={1} label="Provider"    active={step === 1} done={step > 1} />
            <span style={{ flex: 1, height: 1, background: "var(--line)" }} />
            <Step n={2} label="Permissions" active={step === 2} done={step > 2} />
            <span style={{ flex: 1, height: 1, background: "var(--line)" }} />
            <Step n={3} label="Monitoring rules" active={step === 3} done={step > 3} />
            <span style={{ flex: 1, height: 1, background: "var(--line)" }} />
            <Step n={4} label="Done" active={step === 4} done={step === 4 && initialConnection} />
          </div>

          <div className="modal-body" style={{ minHeight: 320 }}>
            {step === 1 && (
              <>
                <div style={{ fontSize: 13.5, color: "var(--ink-2)", marginBottom: 16 }}>Choose your email provider. Read-only, scoped to senders matching your vendor list.</div>
                <div style={{ display: "grid", gap: 10 }}>
                  {PROVIDERS.map((pp) => <ProviderTile key={pp.id} p={pp} active={provider === pp.id} onClick={() => setProvider(pp.id)} />)}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                {authing ? (
                  <div style={{ display: "grid", placeItems: "center", padding: "60px 0", gap: 14 }}>
                    <div style={{ width: 44, height: 44, border: "3px solid var(--line)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                    <div style={{ fontWeight: 600 }}>Opening {p.name} authorization…</div>
                    <div className="muted" style={{ fontSize: 12.5 }}>Granting read-only access to your inbox</div>
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                  </div>
                ) : (
                  <>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 22, padding: 14, border: "1px solid var(--line)", borderRadius: 10, background: "var(--surface-2)" }}>
                      <span className="logo-chip" style={{ background: p.color, width: 38, height: 38 }}>{provider === "gmail" ? "G" : provider === "msft" ? "O" : <Icon name="mail" size={16} />}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>Sign in with {p.name}</div>
                        <div className="cell-sub" style={{ fontSize: 12 }}>{email}</div>
                      </div>
                      <input value={email} onChange={(e) => setEmail(e.target.value)} style={{ border: "1px solid var(--line)", borderRadius: 7, padding: "7px 10px", fontSize: 12.5, width: 240, fontFamily: "inherit" }} />
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)", marginBottom: 10 }}>Pallet will request access to:</div>
                    {[
                      ["eye",    "Read messages and attachments", "Scoped to senders on your vendor domain list."],
                      ["shield", "View sender, subject, body, headers", "Used to parse vendor name, effective date, and affected SKUs."],
                    ].map(([ic, t, d]) => (
                      <div key={t} style={{ display: "flex", gap: 12, padding: "10px 0", alignItems: "flex-start" }}>
                        <span className="kpi-accent" style={{ background: "var(--good-wash)", color: "var(--good)", width: 28, height: 28, flex: "none" }}><Icon name={ic} size={14} /></span>
                        <div><div style={{ fontWeight: 600, fontSize: 13 }}>{t}</div><div className="cell-sub" style={{ fontSize: 12 }}>{d}</div></div>
                      </div>
                    ))}
                    <div className="divider" style={{ margin: "12px 0" }} />
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)", marginBottom: 10 }}>Pallet will never:</div>
                    {[
                      ["Send email on your behalf", "We are read-only."],
                      ["Move, modify or delete messages", "Your inbox is untouched."],
                      ["Access messages outside your vendor list", "Anything outside scope is ignored at ingest."],
                    ].map(([t, d]) => (
                      <div key={t} style={{ display: "flex", gap: 12, padding: "9px 0", alignItems: "flex-start" }}>
                        <span className="kpi-accent" style={{ background: "var(--line-2)", color: "var(--muted)", width: 28, height: 28, flex: "none" }}><Icon name="x" size={14} /></span>
                        <div><div style={{ fontWeight: 600, fontSize: 13 }}>{t}</div><div className="cell-sub" style={{ fontSize: 12 }}>{d}</div></div>
                      </div>
                    ))}
                  </>
                )}
              </>
            )}

            {step === 3 && (
              <>
                <div style={{ fontSize: 13.5, color: "var(--ink-2)", marginBottom: 18 }}>Tune what we watch for. You can edit these any time from settings.</div>
                <div className="eyebrow" style={{ marginBottom: 8 }}>Monitored sender domains</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                  {domains.map((d) => (
                    <span key={d} className="tag" style={{ paddingRight: 4, gap: 6 }}>
                      {d}
                      <button className="btn-ghost btn" style={{ width: 18, height: 18, padding: 0, color: "var(--faint)" }} onClick={() => setDomains(domains.filter((x) => x !== d))}><Icon name="x" size={11} /></button>
                    </span>
                  ))}
                </div>
                <form onSubmit={(e) => { e.preventDefault(); if (addDomain.trim()) { setDomains([...domains, addDomain.trim()]); setAddDomain(""); } }}>
                  <input value={addDomain} onChange={(e) => setAddDomain(e.target.value)} placeholder="Add domain (e.g. nestle.com)" style={{ border: "1px solid var(--line)", borderRadius: 7, padding: "7px 10px", fontSize: 12.5, width: "100%", maxWidth: 360, fontFamily: "inherit" }} />
                </form>

                <div className="eyebrow" style={{ marginTop: 22, marginBottom: 8 }}>Subject / body keywords</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {keywords.map((k) => (
                    <span key={k} className="tag" style={{ paddingRight: 4, gap: 6 }}>
                      {k}
                      <button className="btn-ghost btn" style={{ width: 18, height: 18, padding: 0, color: "var(--faint)" }} onClick={() => setKeywords(keywords.filter((x) => x !== k))}><Icon name="x" size={11} /></button>
                    </span>
                  ))}
                </div>

                <div style={{ marginTop: 22, padding: 12, background: "var(--accent-wash)", borderRadius: 9, fontSize: 12.5, display: "flex", gap: 10 }}>
                  <Icon name="info" size={16} style={{ color: "var(--accent)", flex: "none", marginTop: 1 }} />
                  <div>Detected price changes are <b>always queued for buyer review</b>. Nothing flows into your live price-change list until you approve it.</div>
                </div>
              </>
            )}

            {step === 4 && (
              <div style={{ textAlign: "center", padding: "30px 20px" }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--good-wash)", color: "var(--good)", display: "grid", placeItems: "center", margin: "0 auto 18px" }}>
                  <Icon name="check" size={32} />
                </div>
                <div style={{ fontSize: 19, fontWeight: 700 }}>Connected</div>
                <div className="muted" style={{ marginTop: 6, fontSize: 13.5 }}>
                  Watching <b style={{ color: "var(--ink)" }}>{email}</b> for cost updates from {domains.length} vendor domain{domains.length !== 1 ? "s" : ""}.
                </div>
                <div className="card" style={{ display: "inline-block", padding: 14, marginTop: 20, textAlign: "left", minWidth: 320 }}>
                  <div className="kv" style={{ padding: "4px 0" }}><span className="k">Provider</span><span className="v">{p.name}</span></div>
                  <div className="kv" style={{ padding: "4px 0" }}><span className="k">Account</span><span className="v mono" style={{ fontSize: 12 }}>{email}</span></div>
                  <div className="kv" style={{ padding: "4px 0" }}><span className="k">Mailboxes</span><span className="v">Inbox · Vendor folders</span></div>
                  <div className="kv" style={{ padding: "4px 0" }}><span className="k">Backfill</span><span className="v">Last 30 days</span></div>
                </div>
                <div className="muted" style={{ marginTop: 18, fontSize: 12.5 }}>4 price changes from the past week have been queued for review.</div>
              </div>
            )}
          </div>

          <div className="modal-foot">
            <div className="muted" style={{ fontSize: 12.5, flex: 1 }}>
              {step === 1 && "Step 1 of 4 · Choose a provider."}
              {step === 2 && (authing ? "Authorizing…" : "Step 2 of 4 · Review what we'll access.")}
              {step === 3 && "Step 3 of 4 · Tell us what to watch."}
              {step === 4 && "All set."}
            </div>
            {step > 1 && step < 4 && !authing && <button className="btn" onClick={back}><Icon name="chevLeft" size={14} />Back</button>}
            <button className="btn" onClick={onClose}>{step === 4 ? "Close" : "Cancel"}</button>
            {step === 1 && <button className="btn btn-primary" onClick={next}>Continue<Icon name="arrowRight" size={14} /></button>}
            {step === 2 && !authing && <button className="btn btn-primary" onClick={proceedAuth}>Authorize with {p.name}<Icon name="arrowRight" size={14} /></button>}
            {step === 3 && <button className="btn btn-primary" onClick={next}>Save & start monitoring<Icon name="arrowRight" size={14} /></button>}
            {step === 4 && <button className="btn btn-primary" onClick={finish}><Icon name="check" size={14} />Done</button>}
          </div>
        </div>
      </div>
    );
  }

  /* ============================ REVIEW LIST ============================ */

  function relTime(iso) {
    const t = new Date(iso), now = new Date("2026-05-30T11:00:00");
    const m = Math.round((now - t) / 60000);
    if (m < 60) return m + "m ago";
    const h = Math.round(m / 60);
    if (h < 24) return h + "h ago";
    return Math.round(h / 24) + "d ago";
  }

  function PendingCard({ p, vendor, expanded, onToggle, onApprove, onReject, onEdit }) {
    const fromPortal = p.source === "portal";
    const isRec      = p.source === "recommendation";
    const SourceBadge = () => (
      isRec
        ? <span className="pill pill-good" title="Splink pricing intelligence"><Icon name="sparkle" size={11} />Splink recommendation</span>
        : fromPortal
          ? <span className="pill pill-info" title={p.portalName}><Icon name="shield" size={11} />Vendor portal</span>
          : <span className="pill pill-neutral" title={p.fromEmail}><Icon name="mail" size={11} />Email</span>
    );
    return (
      <div className="card" style={{ overflow: "hidden", borderColor: isRec ? "var(--accent-line)" : undefined, boxShadow: isRec ? "0 0 0 1px var(--accent-line)" : undefined }}>
        <div className="card-pad clickable" style={{ paddingBottom: 16, display: "flex", alignItems: "flex-start", gap: 14 }} onClick={onToggle}>
          <window.VendorChip vendor={vendor} size={42} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <SourceBadge />
              {p.needsReview && <span className="pill pill-danger" title="Clarification required"><Icon name="alert" size={11} />Needs review</span>}
              <span style={{ fontWeight: 700, fontSize: 14.5 }}>{p.subject}</span>
              {p.items.length > 0 && <window.Pill kind={isRec ? "good" : "warn"}>{pct(p.pct)}</window.Pill>}
              <window.Pill kind="neutral">{p.items.length} SKU{p.items.length !== 1 ? "s" : ""}</window.Pill>
              <window.Pill kind="info">{p.effDate ? "Eff. " + fmtDate(p.effDate) : "No date"}</window.Pill>
            </div>
            <div className="cell-sub" style={{ fontSize: 12.5, marginTop: 4, display: "flex", gap: 10, flexWrap: "wrap" }}>
              {isRec
                ? <span><Icon name="sparkle" size={12} style={{ verticalAlign: -2, marginRight: 4 }} />{p.fromName}</span>
                : fromPortal
                  ? <span><Icon name="shield" size={12} style={{ verticalAlign: -2, marginRight: 4 }} />{p.portalName} · <span className="mono" style={{ fontSize: 11.5 }}>{p.portalRef}</span></span>
                  : <span><Icon name="mail" size={12} style={{ verticalAlign: -2, marginRight: 4 }} />{p.fromName} · <span className="mono" style={{ fontSize: 11.5 }}>{p.fromEmail}</span></span>}
              <span>·</span>
              <span>{relTime(p.received)}</span>
              {p.attachments.length > 0 && <><span>·</span><span><Icon name="paperclip" size={12} style={{ verticalAlign: -2, marginRight: 4 }} />{p.attachments[0]}</span></>}
            </div>
          </div>
          <div style={{ textAlign: "center", flexShrink: 0, padding: "0 6px" }}>
            <div className="eyebrow">Confidence</div>
            <div className="mono" style={{ fontWeight: 700, marginTop: 4, color: p.confidence >= 90 ? "var(--good)" : p.confidence >= 80 ? "var(--ink-2)" : "var(--warn)" }}>{p.confidence}%</div>
          </div>
          <Icon name={expanded ? "chevDown" : "chevRight"} size={18} style={{ color: "var(--faint)", flexShrink: 0, marginTop: 6 }} />
        </div>

        {expanded && (
          <div style={{ borderTop: "1px solid var(--line)" }}>
            <div style={{ padding: "14px 22px", background: isRec ? "var(--accent-wash)" : "var(--surface-2)", fontSize: 12.5, fontStyle: isRec ? "normal" : "italic", color: "var(--ink-2)", borderBottom: "1px solid var(--line-2)" }}>
              <Icon name={isRec ? "sparkle" : fromPortal ? "shield" : "mail"} size={13} style={{ verticalAlign: -2, marginRight: 6, color: isRec ? "var(--good)" : "var(--muted)" }} />
              {isRec ? <b>Why we're recommending this: </b> : null}
              “{p.snippet}”
            </div>
            {p.needsReview && Array.isArray(p.missing) && p.missing.length > 0 && (
              <div style={{ padding: "12px 22px", background: "var(--danger-wash)", borderBottom: "1px solid var(--line-2)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, fontWeight: 700, fontSize: 13, color: "var(--danger)" }}>
                  <Icon name="alert" size={14} />Email received — clarification required
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--ink-2)", lineHeight: 1.7 }}>
                  {p.missing.map((m, i) => <li key={i}>{m}</li>)}
                </ul>
                <div className="cell-sub" style={{ marginTop: 8, fontSize: 12 }}>Reply to the vendor for the missing detail, or click Edit details to complete it manually before approving.</div>
              </div>
            )}
            {isRec && Array.isArray(p.reasoning) && (
              <div style={{ padding: "12px 22px", background: "var(--surface-2)", borderBottom: "1px solid var(--line-2)" }}>
                <div className="eyebrow" style={{ marginBottom: 8 }}>Signals</div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--ink-2)", lineHeight: 1.7 }}>
                  {p.reasoning.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            )}
            <table className="tbl">
              <thead><tr><th>Affected SKU</th><th className="num">UPC</th><th className="num">{isRec ? "Current price" : "Current"}</th><th className="num">{isRec ? "New price" : "New"}</th><th className="num">Δ</th><th className="num">%</th></tr></thead>
              <tbody>
                {p.items.map((it) => {
                  const d = it.toCost - it.fromCost;
                  return (
                    <tr key={it.upc}>
                      <td><div className="cell-strong">{it.skuName}</div></td>
                      <td className="num mono" style={{ fontSize: 12 }}>{it.upc}</td>
                      <td className="num mono">{money2(it.fromCost)}</td>
                      <td className={"num mono " + (isRec ? "good-t" : "warn-t")}>{money2(it.toCost)}</td>
                      <td className="num mono">+{money2(d)}</td>
                      <td className="num mono cell-strong">{pct((d / it.fromCost) * 100)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div style={{ padding: "14px 22px", display: "flex", gap: 10, alignItems: "center", borderTop: "1px solid var(--line-2)" }}>
              <span className="muted" style={{ fontSize: 12, flex: 1 }}>
                {isRec
                  ? "Splink-generated recommendation · approve to push to customer pricing for the affected SKUs."
                  : fromPortal
                    ? "Posted via vendor portal · approve to flow into the active price-change list and forward-buy logic."
                    : "Parsed from email · approve to flow into the active price-change list and forward-buy logic."}
              </span>
              <button className="btn btn-sm btn-ghost btn-danger" onClick={onReject}><Icon name="x" size={13} />{isRec ? "Dismiss" : "Reject"}</button>
              <button className="btn btn-sm" onClick={onEdit}>Edit details</button>
              <button className="btn btn-sm btn-primary" onClick={onApprove}><Icon name="check" size={13} />{isRec ? "Apply recommendation" : "Approve"}</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  function EmailReviewSection({ connection, pending, onApprove, onReject, onSync, onSettings, onConnect }) {
    const [expanded, setExpanded] = useState(pending[0]?.id);

    return (
      <div style={{ marginBottom: "var(--gap)" }}>
        {!connection && (
          <div className="card card-pad" style={{ marginBottom: "var(--gap)", display: "flex", alignItems: "center", gap: 18, background: "linear-gradient(135deg, var(--accent-wash), var(--surface))", border: "1px solid var(--accent-line)" }}>
            <span className="kpi-accent" style={{ background: "var(--accent)", color: "#fff", width: 44, height: 44, borderRadius: 11, flex: "none" }}><Icon name="mail" size={20} /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Catch price changes in your inbox automatically</div>
              <div className="cell-sub" style={{ fontSize: 12.5, marginTop: 4, lineHeight: 1.5, maxWidth: 620 }}>Connect your email — Pallet scans vendor notices, parses the new costs and effective dates, and queues them right here for your approval before anything flows through.</div>
            </div>
            <button className="btn btn-primary" onClick={onConnect}><Icon name="mail" size={15} />Sync from email</button>
          </div>
        )}

        <div className="section-head">
          <div>
            <div className="section-title" style={{ display: "flex", alignItems: "center", gap: 9 }}>
              Pending review
              {pending.length > 0 && <window.Pill kind="warn" dot>{pending.length} from email</window.Pill>}
            </div>
            <div className="section-sub">Parsed from vendor emails · approve to apply to the active price-change list.</div>
          </div>
          <div className="spacer" />
          {connection && (
            <>
              <span className="muted" style={{ fontSize: 12.5, display: "flex", alignItems: "center", gap: 6 }}>
                <span className="wh-dot" style={{ background: "var(--good)" }} />
                Synced · {connection.email}
              </span>
              <button className="btn btn-sm" onClick={onSync}><Icon name="refresh" size={13} />Re-sync</button>
              <button className="btn btn-sm btn-ghost" onClick={onSettings} title="Manage email sync"><Icon name="settings" size={14} /></button>
            </>
          )}
        </div>

        {pending.length === 0 ? (
          <div className="card card-pad muted" style={{ textAlign: "center" }}>Inbox is clear — no new price changes from vendors right now.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {pending.map((p) => (
              <PendingCard key={p.id} p={p} vendor={D().VENDORS[p.vendor]}
                expanded={expanded === p.id}
                onToggle={() => setExpanded(expanded === p.id ? null : p.id)}
                onApprove={() => onApprove(p)}
                onReject={() => onReject(p)}
                onEdit={() => onApprove(p)}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ===================== EDIT / REVIEW A PENDING CHANGE ===================== */
  function gapsFor(items, effDate, vendorName) {
    const missing = [];
    if (!items.length) missing.push("Add at least one item (code + new price).");
    else items.forEach((it, i) => {
      const label = it.skuName || ("item " + (i + 1));
      if (!it.upc) missing.push('Missing item code (UPC) for "' + label + '".');
      if (!(Number(it.toCost) > 0)) missing.push('Missing new price for "' + label + '".');
    });
    if (!effDate) missing.push("Set an effective date.");
    if (!vendorName) missing.push("Set the vendor.");
    return missing;
  }

  function EditPendingModal({ p, onClose, onSubmit }) {
    const initVendor = (p._vendorObj && p._vendorObj.name) || (window.DATA.VENDORS[p.vendor] && window.DATA.VENDORS[p.vendor].name) || "";
    const [vendorName, setVendorName] = useState(initVendor);
    const [effDate, setEffDate] = useState(p.effDate || "");
    const [items, setItems] = useState((p.items || []).map((it) => ({ skuName: it.skuName || "", upc: it.upc || "", fromCost: it.fromCost || 0, toCost: it.toCost || 0 })));
    const [saving, setSaving] = useState(false);

    const setItem = (i, k, v) => setItems((cur) => cur.map((it, idx) => idx === i ? { ...it, [k]: v } : it));
    const addItem = () => setItems((cur) => [...cur, { skuName: "", upc: "", fromCost: 0, toCost: 0 }]);
    const removeItem = (i) => setItems((cur) => cur.filter((_, idx) => idx !== i));

    const clean = items.map((it) => ({ skuName: it.skuName.trim(), upc: String(it.upc).trim(), fromCost: Number(it.fromCost) || 0, toCost: Number(it.toCost) || 0 }))
      .filter((it) => it.skuName || it.upc || it.toCost);
    const missing = gapsFor(clean, effDate, vendorName);
    const complete = missing.length === 0;

    const submit = (approve) => {
      setSaving(true);
      onSubmit({ items: clean, effDate, vendorName }, approve);
    };

    const inp = { border: "1px solid var(--line)", borderRadius: 7, padding: "7px 9px", fontSize: 12.5, fontFamily: "inherit", width: "100%", background: "var(--surface)" };

    return (
      <div className="modal-wrap">
        <div className="scrim show" onClick={onClose} style={{ position: "absolute" }} />
        <div className="modal show" style={{ position: "relative", width: 720 }}>
          <div className="modal-head" style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span className="kpi-accent" style={{ background: "var(--accent-wash)", color: "var(--accent)", width: 36, height: 36 }}><Icon name="tag" size={18} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 16 }}>Review price change</div>
              <div className="cell-sub" style={{ fontSize: 12.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {p.subject}{p.fromEmail ? " · " + p.fromEmail : ""}
              </div>
            </div>
            <button className="icon-btn" onClick={onClose}><Icon name="x" size={18} /></button>
          </div>

          <div className="modal-body">
            {p.needsReview && (
              <div style={{ marginBottom: 16, padding: 12, background: "var(--danger-wash)", borderRadius: 9, fontSize: 12.5, display: "flex", gap: 10 }}>
                <Icon name="alert" size={16} style={{ color: "var(--danger)", flex: "none", marginTop: 1 }} />
                <div>Clarification required — fill in the missing detail below before approving. The parser flagged: {(p.missing || []).join(" ")}</div>
              </div>
            )}
            {p.snippet && (
              <div style={{ marginBottom: 16, padding: "10px 12px", background: "var(--surface-2)", borderRadius: 8, fontSize: 12.5, fontStyle: "italic", color: "var(--ink-2)" }}>
                <Icon name="mail" size={13} style={{ verticalAlign: -2, marginRight: 6, color: "var(--muted)" }} />“{p.snippet}”
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 220px", gap: 14, marginBottom: 16 }}>
              <div>
                <div className="eyebrow" style={{ marginBottom: 6 }}>Vendor</div>
                <input style={inp} value={vendorName} onChange={(e) => setVendorName(e.target.value)} placeholder="Vendor name" />
              </div>
              <div>
                <div className="eyebrow" style={{ marginBottom: 6 }}>Effective date</div>
                <input style={inp} type="date" value={effDate} onChange={(e) => setEffDate(e.target.value)} />
              </div>
            </div>

            <div className="eyebrow" style={{ marginBottom: 6 }}>Affected items</div>
            <div className="tbl-wrap" style={{ border: "1px solid var(--line)", borderRadius: 8 }}>
              <table className="tbl">
                <thead><tr><th>Product</th><th>Item code (UPC)</th><th className="num">Current</th><th className="num">New price</th><th style={{ width: 34 }}></th></tr></thead>
                <tbody>
                  {items.map((it, i) => (
                    <tr key={i}>
                      <td><input style={inp} value={it.skuName} onChange={(e) => setItem(i, "skuName", e.target.value)} placeholder="Product name" /></td>
                      <td><input style={{ ...inp, fontFamily: "var(--mono, monospace)" }} value={it.upc} onChange={(e) => setItem(i, "upc", e.target.value.replace(/[^0-9]/g, ""))} placeholder="UPC" /></td>
                      <td className="num"><input style={{ ...inp, textAlign: "right" }} type="number" step="0.01" value={it.fromCost || ""} onChange={(e) => setItem(i, "fromCost", e.target.value)} placeholder="0.00" /></td>
                      <td className="num"><input style={{ ...inp, textAlign: "right" }} type="number" step="0.01" value={it.toCost || ""} onChange={(e) => setItem(i, "toCost", e.target.value)} placeholder="0.00" /></td>
                      <td><button className="btn btn-sm btn-ghost" style={{ width: 26, height: 26, padding: 0, color: "var(--danger)" }} onClick={() => removeItem(i)}><Icon name="x" size={14} /></button></td>
                    </tr>
                  ))}
                  {items.length === 0 && <tr><td colSpan={5} className="muted" style={{ textAlign: "center", padding: 18 }}>No items — add the SKUs from the email.</td></tr>}
                </tbody>
              </table>
            </div>
            <button className="btn btn-sm" style={{ marginTop: 10 }} onClick={addItem}><Icon name="plus" size={14} />Add item</button>

            {!complete && (
              <div className="cell-sub" style={{ marginTop: 12, fontSize: 12, color: "var(--warn-t, var(--muted))" }}>
                Still needed before approval: {missing.join(" ")}
              </div>
            )}
          </div>

          <div className="modal-foot">
            <div className="muted" style={{ fontSize: 12.5, flex: 1 }}>Approving applies these values to the active price-change list.</div>
            <button className="btn" onClick={onClose}>Cancel</button>
            <button className="btn" disabled={saving} onClick={() => submit(false)}>Save for later</button>
            <button className="btn btn-primary" disabled={saving || !complete} onClick={() => submit(true)} title={complete ? "Approve" : "Fill in the missing detail first"}>
              <Icon name="check" size={14} />Approve
            </button>
          </div>
        </div>
      </div>
    );
  }

  Object.assign(window, { ConnectEmailModal, EmailReviewSection, PendingCard, EditPendingModal });
})();
