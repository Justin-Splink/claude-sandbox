/* Price Changes + Transfers screens → window.PriceChanges, window.Transfers */
(function () {
  const { useState, useMemo, useEffect } = React;
  const Icon = window.Icon;
  const { money, money2, kmoney, pct, fmtDate, daysUntil } = window.fmt;
  const D = () => window.DATA;

  // Map a backend-captured email (from /api/email/pending) into the shape the
  // PendingCard expects. Vendors captured from email won't match a buyer vendor
  // id, so synthesize a chip from the sender.
  function synthVendor(row) {
    const name = row.vendor_name || row.vendor_domain || "Vendor";
    const short = (name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2) || "V").toUpperCase();
    return { id: "live-" + row.id, name, short, color: "#0E7C66" };
  }
  function mapApiPending(row) {
    const items = row.items || [];
    const avgPct = items.length
      ? items.reduce((a, it) => a + (it.fromCost > 0 ? ((it.toCost - it.fromCost) / it.fromCost) * 100 : 0), 0) / items.length
      : 0;
    return {
      id: "live-" + row.id, dbId: row.id, source: "email",
      _vendorObj: synthVendor(row),
      subject: row.subject || "(no subject)",
      pct: avgPct, items,
      effDate: row.effective_date || "",
      confidence: row.confidence || 0,
      fromName: row.from_name || "", fromEmail: row.from_email || "",
      snippet: row.snippet || "", received: row.received_at || new Date().toISOString(),
      attachments: [],
      needsReview: !!row.needs_review, missing: row.missing || [],
    };
  }

  /* ============================ PRICE CHANGES ============================ */
  function PriceChanges({ wh, onForwardBuy }) {
    const [open, setOpen] = useState(D().PRICE_CHANGES[0] ? D().PRICE_CHANGES[0].vendor : null);
    const [emailModal, setEmailModal] = useState(false);
    const [connection, setConnection] = useState(null);
    const [livePending, setLivePending] = useState([]);
    const [mockPending, setMockPending] = useState(D().PENDING_PRICE_CHANGES || []);
    const [expandedPending, setExpandedPending] = useState(null);
    const [tab, setTab] = useState("pending"); // 'pending' | 'active'
    const [syncing, setSyncing] = useState(false);
    const [syncNote, setSyncNote] = useState("");
    const [editing, setEditing] = useState(null); // pending item being edited

    // Pull captured emails + connection status from the backend.
    const loadEmail = () => {
      fetch("/api/email/status").then((r) => r.json()).then((s) => {
        setConnection(s.mailboxConnected ? { email: s.account, domains: s.domains, keywords: s.keywords } : null);
      }).catch(() => {});
      fetch("/api/email/pending").then((r) => r.json()).then((rows) => setLivePending(rows.map(mapApiPending))).catch(() => {});
    };
    // Trigger a live mailbox pull → extract → queue, then reload.
    const doSync = () => {
      setSyncing(true); setSyncNote("");
      fetch("/api/email/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sinceDays: 30 }) })
        .then((r) => r.json())
        .then((res) => {
          setSyncing(false);
          if (res.error) { setSyncNote(res.message || "Sync unavailable"); return; }
          setSyncNote("Scanned " + res.scanned + " · " + res.inserted + " new");
          loadEmail();
        })
        .catch(() => { setSyncing(false); setSyncNote("Sync failed"); });
    };
    useEffect(() => {
      loadEmail();
      doSync();
      const id = setInterval(() => { loadEmail(); doSync(); }, 60000); // auto-pull every minute
      return () => clearInterval(id);
    }, []);

    const pending = [...livePending, ...mockPending];

    const removeLocal = (p) => {
      if (p.dbId) setLivePending((cur) => cur.filter((x) => x.id !== p.id));
      else setMockPending((cur) => cur.filter((x) => x.id !== p.id));
    };
    const handleApprove = (p) => {
      if (p.dbId) fetch("/api/email/pending/" + p.dbId, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "approved" }) }).catch(() => {});
      removeLocal(p);
    };
    const handleReject = (p) => {
      if (p.dbId) fetch("/api/email/pending/" + p.dbId, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "rejected" }) }).catch(() => {});
      removeLocal(p);
    };
    const handleSync = doSync;

    // Save edits from the review modal (optionally approving).
    const handleEditSubmit = (p, edited, approve) => {
      const patch = { items: edited.items, effective_date: edited.effDate, vendor_name: edited.vendorName };
      if (approve) patch.status = "approved";
      if (p.dbId) {
        fetch("/api/email/pending/" + p.dbId, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) })
          .then(() => { setEditing(null); if (approve) setLivePending((cur) => cur.filter((x) => x.id !== p.id)); else loadEmail(); })
          .catch(() => setEditing(null));
      } else {
        // mock/demo item — apply locally
        setEditing(null);
        if (approve) setMockPending((cur) => cur.filter((x) => x.id !== p.id));
        else setMockPending((cur) => cur.map((x) => x.id === p.id
          ? { ...x, items: edited.items, effDate: edited.effDate, needsReview: false, _vendorObj: x._vendorObj ? { ...x._vendorObj, name: edited.vendorName } : x._vendorObj }
          : x));
      }
    };

    const recommendedCount = pending.filter((p) => p.source === "recommendation").length;
    const pendingForTab = tab === "recommended"
      ? pending.filter((p) => p.source === "recommendation")
      : pending;

    const changes = D().PRICE_CHANGES.map((c) => {
      const v = D().VENDORS[c.vendor];
      const items = D().PRODUCTS.filter((p) => p.vendor === c.vendor && p.futureCost);
      const savings = items.reduce((a, p) => {
        const fwd = Math.ceil(D().fn.whSum(p.dmd, wh) * 6 / p.tie) * p.tie;
        return a + (p.futureCost - p.curCost) * fwd;
      }, 0);
      const exposure = items.reduce((a, p) => a + (p.futureCost - p.curCost) * D().fn.whSum(p.dmd, wh) * 52, 0);
      return { ...c, v, items, savings, exposure, du: daysUntil(c.effDate) };
    }).sort((a, b) => a.du - b.du);

    const totalExposure = changes.reduce((a, c) => a + c.exposure, 0);
    const totalSavings = changes.reduce((a, c) => a + c.savings, 0);
    const pendingSkuCount = pending.reduce((a, p) => a + p.items.length, 0);

    const KpiTile = ({ active, onClick, ico, color, wash, label, val, sub }) => (
      <div className={"kpi" + (onClick ? " clickable" : "")} onClick={onClick}
        style={{ cursor: onClick ? "pointer" : "default",
                 borderColor: active ? "var(--accent)" : "var(--line)",
                 boxShadow: active ? "0 0 0 3px var(--accent-wash), var(--shadow-sm)" : "var(--shadow-sm)",
                 transition: "box-shadow .15s, border-color .15s" }}>
        <div className="kpi-label">
          <span className="kpi-accent" style={{ background: wash, color }}><Icon name={ico} size={15} /></span>
          {label}
        </div>
        <div className="kpi-val">{val}</div>
        <div className="kpi-meta muted">{sub}</div>
      </div>
    );

    return (
      <div className="page">
        <div style={{ display: "flex", alignItems: "flex-end", gap: 14, marginBottom: "var(--gap)" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-.02em", marginBottom: 4 }}>Notice of price change</div>
            <div className="muted" style={{ fontSize: 14 }}>Announced vendor cost increases not yet purchased through. Buy ahead to lock current cost.</div>
          </div>
          {connection && (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="pill pill-good" title={"Synced from " + connection.email}>
                <span className="pdot" style={{ background: "currentColor" }} />Email sync on
              </span>
              <button className="btn btn-sm" onClick={() => setEmailModal(true)}><Icon name="settings" size={14} />Manage sync</button>
            </div>
          )}
        </div>

        {/* Banner — only when not connected */}
        {!connection && (
          <div className="card card-pad" style={{ marginBottom: "var(--gap)", display: "flex", alignItems: "center", gap: 18, background: "linear-gradient(135deg, var(--accent-wash), var(--surface))", border: "1px solid var(--accent-line)" }}>
            <span className="kpi-accent" style={{ background: "var(--accent)", color: "#fff", width: 44, height: 44, borderRadius: 11, flex: "none" }}><Icon name="mail" size={20} /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Catch price changes in your inbox automatically</div>
              <div className="cell-sub" style={{ fontSize: 12.5, marginTop: 4, lineHeight: 1.5, maxWidth: 620 }}>Connect your email — Pallet scans vendor notices, parses the new costs and effective dates, and queues them right here for your approval before anything flows through.</div>
            </div>
            <button className="btn btn-primary" onClick={() => setEmailModal(true)}><Icon name="mail" size={15} />Sync from email</button>
          </div>
        )}

        {/* KPI tiles — tiles 1–3 are tabs */}
        <div className="kpi-strip" style={{ gridTemplateColumns: "repeat(5,1fr)" }}>
          <KpiTile active={tab === "pending"} onClick={() => setTab("pending")}
            ico="tag" color="var(--accent)" wash="var(--accent-wash)"
            label="Pending price changes" val={pending.length}
            sub={pendingSkuCount + " SKUs · email + portal"} />
          <KpiTile active={tab === "recommended"} onClick={() => setTab("recommended")}
            ico="sparkle" color="var(--good)" wash="var(--good-wash)"
            label="Recommended price changes" val={recommendedCount}
            sub={recommendedCount > 0 ? "Splink suggests raising customer price" : "None right now"} />
          <KpiTile active={tab === "active"} onClick={() => setTab("active")}
            ico="clock" color="var(--danger)" wash="var(--danger-wash)"
            label="Next effective"
            val={<>{changes[0] ? changes[0].du : "—"}<small> days</small></>}
            sub={changes[0] && (fmtDate(changes[0].effDate) + " · " + changes[0].v.short)} />
          <KpiTile ico="chart" color="var(--accent)" wash="var(--accent-wash)"
            label="Annual cost exposure" val={kmoney(totalExposure)} sub="at current run-rate" />
          <KpiTile ico="sparkle" color="var(--good)" wash="var(--good-wash)"
            label="Forward-buy savings" val={kmoney(totalSavings)} sub="buying 6 wks ahead" />
        </div>

        {/* Tab content */}
        {tab === "pending" || tab === "recommended" ? (
          <div>
            <div className="section-head">
              <div>
                <div className="section-title" style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  {tab === "recommended" ? "Recommended price changes" : "Pending review"}
                  {pendingForTab.length > 0 && (
                    <window.Pill kind={tab === "recommended" ? "good" : "warn"} dot>
                      {pendingForTab.length} {tab === "recommended" ? "recommended" : "pending"}
                    </window.Pill>
                  )}
                </div>
                <div className="section-sub">
                  {tab === "recommended"
                    ? "Splink-generated pricing suggestions for SKUs trailing the category · approve to push to customer price."
                    : "From vendor portals, email sync, and Splink recommendations · approve to apply to the active price-change list."}
                </div>
              </div>
              <div className="spacer" />
              {connection && (
                <>
                  <span className="muted" style={{ fontSize: 12.5, display: "flex", alignItems: "center", gap: 6 }}>
                    <span className="wh-dot" style={{ background: "var(--good)" }} />
                    Synced · {connection.email}{syncNote ? " · " + syncNote : ""}
                  </span>
                  <button className="btn btn-sm" onClick={handleSync} disabled={syncing}><Icon name="refresh" size={13} />{syncing ? "Syncing…" : "Re-sync"}</button>
                  <button className="btn btn-sm btn-ghost" onClick={() => setEmailModal(true)} title="Manage email sync"><Icon name="settings" size={14} /></button>
                </>
              )}
            </div>
            {pendingForTab.length === 0 ? (
              <div className="card card-pad muted" style={{ textAlign: "center" }}>
                {tab === "recommended" ? "No pricing recommendations right now — your prices are tracking the category." : "Inbox is clear — no new price changes from vendors right now."}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {pendingForTab.map((p) => (
                  <window.PendingCard key={p.id} p={p} vendor={p._vendorObj || D().VENDORS[p.vendor]}
                    expanded={expandedPending === p.id}
                    onToggle={() => setExpandedPending(expandedPending === p.id ? null : p.id)}
                    onApprove={() => handleApprove(p)}
                    onReject={() => handleReject(p)}
                    onEdit={() => setEditing(p)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="section-head">
              <div>
                <div className="section-title">Upcoming price changes</div>
                <div className="section-sub">Confirmed vendor cost increases · ordered by effective date.</div>
              </div>
              <div className="spacer" />
              <window.Pill kind="warn" dot>{changes.length} active</window.Pill>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {changes.map((c) => {
                const isOpen = open === c.vendor;
                const soon = c.du <= 7;
                return (
                  <div className="card" key={c.vendor}>
                    <div className="card-pad clickable" style={{ display: "flex", alignItems: "center", gap: 16, paddingBottom: 16 }} onClick={() => setOpen(isOpen ? null : c.vendor)}>
                      <window.VendorChip vendor={c.v} size={42} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                          <span style={{ fontWeight: 700, fontSize: 15 }}>{c.v.name}</span>
                          <window.Pill kind="warn">{pct(c.pct)}</window.Pill>
                          {soon && <window.Pill kind="danger" dot>Effective in {c.du}d</window.Pill>}
                        </div>
                        <div className="cell-sub" style={{ fontSize: 12.5, marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.note}</div>
                      </div>
                      <div style={{ textAlign: "center", flexShrink: 0 }}><div className="eyebrow">Effective</div><div className="mono" style={{ fontWeight: 700, marginTop: 2 }}>{fmtDate(c.effDate)}</div></div>
                      <div style={{ textAlign: "center", flexShrink: 0 }}><div className="eyebrow">SKUs</div><div className="mono" style={{ fontWeight: 700, marginTop: 2 }}>{c.items.length}</div></div>
                      <div style={{ textAlign: "center", flexShrink: 0 }}><div className="eyebrow">Buy-ahead saves</div><div className="mono good-t" style={{ fontWeight: 700, marginTop: 2 }}>{money(c.savings)}</div></div>
                      <button className="btn btn-primary btn-sm" style={{ flexShrink: 0 }} onClick={(e) => { e.stopPropagation(); onForwardBuy(c.vendor); }}><Icon name="cart" size={14} />Buy ahead</button>
                      <Icon name={isOpen ? "chevDown" : "chevRight"} size={18} style={{ color: "var(--faint)", flexShrink: 0 }} />
                    </div>
                    {isOpen && (
                      <div className="tbl-wrap" style={{ borderTop: "1px solid var(--line)" }}>
                        <table className="tbl">
                          <thead><tr><th>Product</th><th className="num">On-hand</th><th className="num">Weekly</th><th className="num">Current cost</th><th className="num">New cost</th><th className="num">Δ / case</th><th className="num">6-wk buy</th><th className="num">Locks</th></tr></thead>
                          <tbody>
                            {c.items.map((p) => {
                              const fwd = Math.ceil(D().fn.whSum(p.dmd, wh) * 6 / p.tie) * p.tie;
                              const lock = (p.futureCost - p.curCost) * fwd;
                              return (
                                <tr key={p._id}>
                                  <td><div className="cell-strong">{p.name}</div><div className="cell-sub">{p.desc}</div></td>
                                  <td className="num mono">{D().fn.whSum(p.on, wh)}</td>
                                  <td className="num mono">{D().fn.whSum(p.dmd, wh)}</td>
                                  <td className="num mono">{money2(p.curCost)}</td>
                                  <td className="num mono warn-t">{money2(p.futureCost)}</td>
                                  <td className="num mono">+{money2(p.futureCost - p.curCost)}</td>
                                  <td className="num mono cell-strong">{fwd} cs</td>
                                  <td className="num mono good-t cell-strong">{money(lock)}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {emailModal && (
          <window.ConnectEmailModal
            initialConnection={connection}
            onConnected={(c) => setConnection(c)}
            onClose={() => setEmailModal(false)}
          />
        )}

        {editing && (
          <window.EditPendingModal
            p={editing}
            onClose={() => setEditing(null)}
            onSubmit={(edited, approve) => handleEditSubmit(editing, edited, approve)}
          />
        )}
      </div>
    );
  }

  /* ============================ TRANSFERS ============================ */
  function buildTransfers() {
    const { PRODUCTS, fn, WAREHOUSES, VENDORS } = D();
    const out = [];
    PRODUCTS.forEach((p) => {
      const per = WAREHOUSES.map((w) => ({ w, d: fn.dos(p, w.id), on: fn.whSum(p.on, w.id), wk: fn.whSum(p.dmd, w.id) }));
      const short = per.filter((x) => x.d <= 8).sort((a, b) => a.d - b.d)[0];
      const over = per.slice().sort((a, b) => b.d - a.d)[0];
      if (short && over && over.d >= 45 && over.w.id !== short.w.id) {
        // move enough to bring short division to ~16 days, capped by over surplus down to 30d
        const need = Math.max(short.wk * 16 / 7 - short.on, short.wk);
        const surplus = Math.max(over.on - over.wk * 30 / 7, 0);
        const moveCases = Math.min(Math.ceil(need / p.tie) * p.tie, Math.floor(surplus / p.tie) * p.tie);
        if (moveCases >= p.tie) out.push({ p, from: over, to: short, cases: moveCases, vendor: VENDORS[p.vendor] });
      }
    });
    return out;
  }

  function Transfers({ wh, preset }) {
    const suggestions = useMemo(buildTransfers, []);
    const [approved, setApproved] = useState([]);
    const toggle = (id) => setApproved((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
    const approvedItems = suggestions.filter((s) => approved.includes(s.p._id));
    const totalCases = approvedItems.reduce((a, s) => a + s.cases, 0);
    const totalValue = approvedItems.reduce((a, s) => a + s.cases * s.p.curCost, 0);

    return (
      <div className="page">
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-.02em", marginBottom: 4 }}>Inventory transfers</div>
        <div className="muted" style={{ fontSize: 14, marginBottom: "var(--gap)" }}>Rebalance overstock into short divisions to avoid emergency buys. {suggestions.length} opportunities detected network-wide.</div>

        <div className="cols-2-1">
          <div className="card">
            <div className="card-pad" style={{ paddingBottom: 6 }}>
              <div className="section-head" style={{ marginBottom: 0 }}>
                <div><div className="section-title">Suggested transfers</div><div className="section-sub">Overstock → short, by urgency</div></div>
                <div className="spacer" />
                <window.Pill kind="warn" dot>{suggestions.length} found</window.Pill>
              </div>
            </div>
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th style={{ width: 28 }}></th><th>Product</th><th>From</th><th></th><th>To</th><th className="num">Move</th><th className="num">Value</th></tr></thead>
                <tbody>
                  {suggestions.map((s) => {
                    const isOn = approved.includes(s.p._id);
                    return (
                      <tr key={s.p._id} className={isOn ? "selected" : ""}>
                        <td className="clickable" onClick={() => toggle(s.p._id)}><window.Chk on={isOn} /></td>
                        <td><div className="cell-strong">{s.p.name}</div><div className="cell-sub">{s.vendor.name}</div></td>
                        <td><span className="tag mono">{s.from.w.code}</span><div className="cell-sub">{s.from.d}d · {s.from.on} cs</div></td>
                        <td><Icon name="arrowRight" size={16} style={{ color: "var(--faint)" }} /></td>
                        <td><span className="tag mono">{s.to.w.code}</span><div className="cell-sub danger-t">{s.to.d}d · {s.to.on} cs</div></td>
                        <td className="num mono cell-strong">{s.cases} cs<div className="cell-sub">{(s.cases / D().fn.casesPerPallet(s.p)).toFixed(1)} plt</div></td>
                        <td className="num mono">{money(s.cases * s.p.curCost)}</td>
                      </tr>
                    );
                  })}
                  {suggestions.length === 0 && <tr><td colSpan={7} className="muted" style={{ textAlign: "center", padding: 28 }}>No imbalances detected — inventory is well-distributed.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card card-pad">
            <div className="section-title" style={{ marginBottom: 12 }}>Why transfer?</div>
            <div className="feed">
              {[["truck", "var(--accent)", "Avoid rush freight", "Moving existing stock beats expedited vendor POs at premium cost."],
                ["clock", "var(--warn)", "Beat the lead time", "Internal transfers arrive in 1–2 days vs 5–8 day vendor lead."],
                ["dollar", "var(--good)", "Free up working capital", "Sell-through stranded overstock instead of writing it down."]].map(([ic, c, t, d], i) => (
                <div className="feed-item" key={i}>
                  <span className="feed-ico" style={{ background: "var(--surface-2)", color: c, boxShadow: "inset 0 0 0 1px var(--line)" }}><Icon name={ic} size={17} /></span>
                  <div><div className="feed-title">{t}</div><div className="cell-sub" style={{ marginTop: 2 }}>{d}</div></div>
                </div>
              ))}
            </div>
            <div className="divider" />
            <div className="kv"><span className="k">Selected transfers</span><span className="v">{approvedItems.length}</span></div>
            <div className="kv"><span className="k">Total cases</span><span className="v mono">{totalCases}</span></div>
            <div className="kv"><span className="k">Inventory value moved</span><span className="v mono">{money(totalValue)}</span></div>
          </div>
        </div>

        {approved.length > 0 && (
          <div className="sticky-bar">
            <div className="sticky-bar-inner">
              <div style={{ flex: 1 }}><b>{approvedItems.length} transfers</b> · {totalCases} cases · {money(totalValue)} moved</div>
              <button className="btn" onClick={() => setApproved([])}>Clear</button>
              <button className="btn btn-primary"><Icon name="check" size={16} />Create transfer orders</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  window.PriceChanges = PriceChanges;
  window.Transfers = Transfers;
})();
