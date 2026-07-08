// === Reports → Talk to data ===
const { useState, useRef, useEffect } = React;

const SUGGESTIONS = [
  { lbl: "Vendor scorecard",  q: "Pull me the vendor scorecard for Hershey" },
  { lbl: "Compliance",        q: "Show COI expirations in the next 120 days" },
  { lbl: "Lifecycle",         q: "Which in-flight vendors are stalled past SLA?" },
  { lbl: "Comparison",        q: "Compare Mars Wrigley and Ferrero on commercial terms" },
  { lbl: "Backlog",           q: "Cold submissions older than 5 days" },
  { lbl: "Roll-up",           q: "Active confection vendors by division" },
];

function normalize(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }

function resolveVendors(text, scorecards) {
  const n = " " + normalize(text) + " ";
  const hits = [];
  for (const key of Object.keys(scorecards)) {
    const sc = scorecards[key];
    const candidates = [key, sc.name, sc.dba].filter(Boolean).map(normalize);
    if (candidates.some(c => c && n.includes(" " + c + " ") || n.includes(c))) hits.push(key);
  }
  return hits;
}

function routeQuery(q, data) {
  const n = normalize(q);
  const vendors = resolveVendors(q, data.SCORECARDS);
  if (/compare|\bvs\b|versus|side[- ]?by[- ]?side/.test(n) && vendors.length >= 2) return { kind: "compare", keys: vendors.slice(0, 2) };
  if (/coi|expir|insurance|certificat/.test(n)) return { kind: "coi" };
  if (/stall|sla|in.?flight|stuck|past due|past sla/.test(n)) return { kind: "stalled" };
  if (/cold|aged|old.*(submission|vendor|days)|backlog/.test(n)) return { kind: "cold" };
  if (/(category|confection|tobacco|hbc|snacks|beverage).*(division|by)|by division|roll.?up/.test(n)) return { kind: "category", n };
  if (vendors.length >= 1) return { kind: "scorecard", key: vendors[0] };
  return { kind: "unsure", q };
}

function Turn({ q, response }) {
  return (
    <div className="tt-turn">
      <div className="tt-user">
        <div className="tt-user-avatar">VP</div>
        <div className="tt-user-text">{q}</div>
      </div>
      <div>
        <div className="tt-asst-eyebrow">
          <span className="dot"></span>
          PURCHASING DATA · {response.source || "live"}
        </div>
        <div style={{ marginTop: 10 }}>{response.body}</div>
      </div>
    </div>
  );
}

function Scorecard({ sc }) {
  const maxDiv = Math.max(...sc.divisions.map(d => d.items));
  return (
    <div className="sc-card">
      <div className="sc-head">
        <div className="sc-head-main">
          <div className="sc-eyebrow">VENDOR SCORECARD · {sc.id}</div>
          <div className="sc-title">{sc.name}</div>
          <div className="sc-sub">
            <span className="pill pill-green"><span className="dot"></span>{sc.status}</span>
            <span>{sc.type === "inventory" ? "Inventory" : "Expense"}</span>
            <span>·</span><span>{sc.role}</span>
            {sc.broker && <><span>·</span><span>Broker: {sc.broker}</span></>}
            <span>·</span><span>{sc.headquarters}</span>
          </div>
        </div>
        <div className="sc-head-side">
          <div className="sc-eyebrow">CM</div>
          <div className="sc-cm-name">{sc.cm}</div>
          <div className="sc-cm-cat">{sc.cmCategory}</div>
        </div>
      </div>
      <div className="sc-kpis">
        {sc.kpis.map((k, i) => (
          <div key={i} className="sc-kpi">
            <div className="sc-kpi-lbl">{k.label}</div>
            <div className="sc-kpi-val">{k.value}</div>
            <div className="sc-kpi-sub">{k.sub}</div>
          </div>
        ))}
      </div>
      <div className="sc-2col">
        <div className="sc-section">
          <div className="sc-section-h">Commercial terms</div>
          <dl className="sc-dl">
            {sc.terms.map(([k, v], i) => (
              <React.Fragment key={i}><dt>{k}</dt><dd>{v}</dd></React.Fragment>
            ))}
          </dl>
        </div>
        <div className="sc-section">
          <div className="sc-section-h">Compliance & financial</div>
          <div className="sc-comp-list">
            {sc.compliance.map((c, i) => (
              <div key={i} className={"sc-comp-pill " + (c.state === "warn" ? "warn" : c.state === "risk" ? "risk" : "ok")}>
                <span className="dot"></span>
                <div>
                  <div className="sc-comp-label">{c.label}</div>
                  <div className="sc-comp-meta">{c.meta}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="sc-section">
        <div className="sc-section-h">Items by division</div>
        <div className="sc-bars">
          {sc.divisions.map((d, i) => (
            <div key={i} className="sc-bar-row">
              <div className="sc-bar-name">{d.name}</div>
              <div className="sc-bar"><div style={{ width: `${(d.items / maxDiv) * 100}%` }}></div></div>
              <div className="sc-bar-num">{d.items}</div>
            </div>
          ))}
        </div>
      </div>
      {sc.flags && sc.flags.length > 0 && (
        <div className="sc-section">
          <div className="sc-section-h">Flags <span className="sc-section-count">{sc.flags.length}</span></div>
          <div className="sc-flags">
            {sc.flags.map((f, i) => (
              <div key={i} className={"sc-flag " + (f.kind === "risk" ? "risk" : "warn")}>
                <I.Flag size={12} /><div>{f.text}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="sc-section">
        <div className="sc-section-h">Recent history</div>
        <div className="sc-history">
          {sc.recentHistory.map((h, i) => (
            <div key={i} className="sc-history-row">
              <div className="sc-history-date">{h.date}</div>
              <div className="sc-history-body">
                <div className="sc-history-change">{h.change}</div>
                <div className="sc-history-note">{h.note}</div>
              </div>
              <div className="sc-history-actor">{h.actor}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="sc-footer">
        <div className="sc-footer-meta">Onboarded {sc.onboardedAt} · {sc.tenure} tenure</div>
        <button className="btn btn-sm">Open vendor record <I.Arrow size={12} /></button>
      </div>
    </div>
  );
}

function COITable({ rows }) {
  return (
    <div className="sc-card">
      <div className="sc-head">
        <div className="sc-head-main">
          <div className="sc-eyebrow">COMPLIANCE</div>
          <div className="sc-title">COI expirations</div>
          <div className="sc-sub">{rows.length} vendors with COI dated through end of 2026 — sorted by urgency</div>
        </div>
      </div>
      <table className="sc-table">
        <thead><tr><th>Vendor</th><th>COI expiry</th><th className="col-num">Days</th><th>Status</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td>
                <div className="cell-primary">{r.vendor}</div>
                {r.dba && <div className="cell-sub">{r.dba}</div>}
              </td>
              <td className="col-mono">{r.expiry}</td>
              <td className="col-num col-mono">{r.days > 0 ? r.days : `${Math.abs(r.days)} overdue`}</td>
              <td>
                <span className={"pill " + (r.status === "expired" ? "pill-red" : r.status === "warn" ? "pill-warm" : "pill-green")}>
                  <span className="dot"></span>{r.status === "expired" ? "Expired" : r.status === "warn" ? "Renew soon" : "OK"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StalledList({ data }) {
  const stalled = data.IN_FLIGHT.filter(v => v.daysInStage >= 3).sort((a, b) => b.daysInStage - a.daysInStage);
  return (
    <div className="sc-card">
      <div className="sc-head">
        <div className="sc-head-main">
          <div className="sc-eyebrow">LIFECYCLE</div>
          <div className="sc-title">In-flight past SLA</div>
          <div className="sc-sub">SLA = 3 days in any single stage. {stalled.length} vendor{stalled.length === 1 ? "" : "s"} currently flagged.</div>
        </div>
      </div>
      <table className="sc-table">
        <thead><tr><th>Vendor</th><th>Stage</th><th>Owner</th><th className="col-num">Days in stage</th></tr></thead>
        <tbody>
          {stalled.length === 0 && <tr><td colSpan="4" className="empty">Nothing stalled. SLA clean.</td></tr>}
          {stalled.map((v, i) => {
            const cm = data.CATEGORY_MANAGERS.find(c => c.id === v.assignedCM);
            return (
              <tr key={i}>
                <td><div className="cell-primary">{v.dba || v.legalName}</div></td>
                <td>{v.stageLabel}</td>
                <td>{cm ? cm.name : "AP queue · Amanda Cho"}</td>
                <td className="col-num col-mono"><span style={{ color: "var(--rust-ink)" }}>{v.daysInStage}d ⚑</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Unsure({ q, onPick }) {
  return (
    <div className="sc-card">
      <div className="sc-head">
        <div className="sc-head-main">
          <div className="sc-eyebrow">CLARIFY</div>
          <div className="sc-title">I'm not sure how to answer that yet</div>
          <div className="sc-sub">"{q}" doesn't match any vendor or known roll-up. Try one of these instead:</div>
        </div>
      </div>
      <div className="sc-section">
        <div className="tt-suggest-grid">
          {SUGGESTIONS.map((s, i) => (
            <button key={i} className="tt-suggest" onClick={() => onPick(s.q)}>
              <div className="lbl">{s.lbl}</div>
              <div className="q">{s.q}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Reports() {
  const data = window.NCD;
  const [turns, setTurns] = useState([]);
  const [input, setInput] = useState("");
  const threadRef = useRef(null);
  const inputRef = useRef(null);

  const submit = (text) => {
    const q = (text == null ? input : text).trim();
    if (!q) return;
    const route = routeQuery(q, data);
    let body, source = "live · vendor master";
    if (route.kind === "scorecard") {
      body = <Scorecard sc={data.SCORECARDS[route.key]} />;
      source = "scorecard";
    } else if (route.kind === "coi") {
      body = <COITable rows={data.COI_EXPIRATIONS} />;
    } else if (route.kind === "stalled") {
      body = <StalledList data={data} />;
    } else {
      body = <Unsure q={q} onPick={(p) => submit(p)} />;
      source = "no match";
    }
    setTurns(t => [...t, { id: Date.now() + Math.random(), q, response: { body, source } }]);
    setInput("");
    requestAnimationFrame(() => { if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight; });
  };

  const onKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } };

  useEffect(() => { inputRef.current?.focus(); }, []);

  return (
    <div className="tt-page" data-screen-label="Talk to data">
      <div className="tt-page-header">
        <div>
          <div className="tt-eyebrow">REPORTS · NATURAL LANGUAGE</div>
          <h1 className="page-title">Talk to data</h1>
          <div className="page-sub">Ask anything about vendor master, onboarding lifecycle, compliance, or commercial terms.</div>
        </div>
      </div>

      <div className="tt-thread" ref={threadRef}>
        <div className="tt-thread-inner">
          {turns.length === 0 && (
            <div className="tt-empty">
              <div className="tt-empty-h"><I.Sparkle size={14} />Try one of these</div>
              <div className="tt-suggest-grid">
                {SUGGESTIONS.map((s, i) => (
                  <button key={i} className="tt-suggest" onClick={() => submit(s.q)}>
                    <div className="lbl">{s.lbl}</div>
                    <div className="q">{s.q}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
          {turns.map(t => <Turn key={t.id} q={t.q} response={t.response} />)}
        </div>
      </div>

      <div className="tt-composer-wrap">
        <div className="tt-composer-inner">
          <div className="tt-composer">
            <I.Sparkle size={14} />
            <textarea ref={inputRef} rows={1} placeholder="Ask about a vendor, a roll-up, or a flag…" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} />
            <button className="tt-send" onClick={() => submit()} disabled={!input.trim()} title="Send (Enter)"><I.Send size={14} /></button>
          </div>
          <div className="tt-composer-foot">Enter to send · Shift+Enter for newline</div>
        </div>
      </div>
    </div>
  );
}

window.Reports = Reports;
