function Pricing() {
  const [priceChanges, setPriceChanges] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [products, setProducts] = React.useState([]);
  const [filter, setFilter] = React.useState("all");
  const [showSubmit, setShowSubmit] = React.useState(false);
  const [successMsg, setSuccessMsg] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);

  const [formProductId, setFormProductId] = React.useState("");
  const [formNewCost, setFormNewCost] = React.useState("");
  const [formEffective, setFormEffective] = React.useState("");
  const [formReason, setFormReason] = React.useState("Annual price adjustment");
  const [formNotes, setFormNotes] = React.useState("");

  const [validating, setValidating] = React.useState(false);
  const [review, setReview] = React.useState(null);
  const [aiEnabled, setAiEnabled] = React.useState(true);

  // --- Price-file upload state (mirrors the Products importer) ---
  const [showUpload, setShowUpload] = React.useState(false);
  const [allProducts, setAllProducts] = React.useState([]); // for UPC → current cost lookup
  const [importRows, setImportRows] = React.useState(null);
  const [importFileName, setImportFileName] = React.useState("");
  const [importing, setImporting] = React.useState(false);
  const [dragOver, setDragOver] = React.useState(false);
  const [importError, setImportError] = React.useState("");
  const [batchReview, setBatchReview] = React.useState(null);
  const [batchReviewing, setBatchReviewing] = React.useState(false);
  const [editedCells, setEditedCells] = React.useState(() => new Set());
  const fileInputRef = React.useRef(null);

  const PRICE_COLS = [
    { key: "upc", label: "UPC", mono: true },
    { key: "description", label: "Item", readOnly: true },
    { key: "currentCost", label: "Current", mono: true, readOnly: true },
    { key: "newCost", label: "New Cost", mono: true },
    { key: "effectiveDate", label: "Effective", mono: true },
    { key: "reason", label: "Reason" },
  ];

  const loadData = React.useCallback(() => {
    Promise.all([
      fetch("/api/price-changes").then(r => r.json()),
      fetch("/api/products?status=active").then(r => r.json()),
      fetch("/api/products").then(r => r.json()),
    ]).then(([pc, prods, all]) => {
      setPriceChanges(pc);
      setProducts(prods);
      setAllProducts(all);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  React.useEffect(() => { loadData(); }, [loadData]);

  React.useEffect(() => {
    fetch("/api/validate/status")
      .then(r => r.json())
      .then(d => setAiEnabled(d.configured))
      .catch(() => setAiEnabled(false));
  }, []);

  const filtered = filter === "all" ? priceChanges
    : priceChanges.filter(pc => pc.status === filter);

  const counts = {
    all: priceChanges.length,
    pending: priceChanges.filter(pc => pc.status === "pending").length,
    approved: priceChanges.filter(pc => pc.status === "approved").length,
    effective: priceChanges.filter(pc => pc.status === "effective").length,
  };

  const statusPill = (s) => {
    if (s === "pending") return <span className="pill pill-warm"><span className="dot" /> Pending Review</span>;
    if (s === "approved") return <span className="pill pill-green"><span className="dot" /> Approved</span>;
    if (s === "effective") return <span className="pill pill-cold">Effective</span>;
    if (s === "rejected") return <span className="pill pill-red">Rejected</span>;
    return <span className="pill">{s}</span>;
  };

  const resetForm = () => {
    setFormProductId(""); setFormNewCost(""); setFormEffective("");
    setFormReason("Annual price adjustment"); setFormNotes("");
    setReview(null);
  };

  const resetUpload = () => {
    setImportRows(null); setImportFileName(""); setImportError("");
    setBatchReview(null); setEditedCells(new Set());
  };

  // --- Price-file import: parse, enrich with current cost, review, submit ---
  const nrm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
  const PRICE_MAP = {
    upc: ["upc", "unitupc", "gtin", "upccode", "barcode", "itemupc"],
    newCost: ["newcost", "newunitcost", "proposedcost", "cost", "price", "newcasecost", "newprice"],
    effectiveDate: ["effectivedate", "effective", "date", "effdate", "startdate"],
    reason: ["reason", "justification", "note", "notes", "comment"],
    description: ["description", "skudescription", "desc", "item", "productname"],
    currentCost: ["currentcost", "oldcost", "existingcost"],
  };
  const enrichPriceRow = (row) => {
    const keys = Object.keys(row);
    const find = (al) => { const k = keys.find(kk => al.includes(nrm(kk))); return k != null ? row[k] : ""; };
    const upc = String(find(PRICE_MAP.upc)).replace(/[^0-9]/g, "");
    const match = allProducts.find(p => String(p.upc).replace(/[^0-9]/g, "") === upc);
    return {
      upc,
      description: String(find(PRICE_MAP.description)).trim() || (match ? match.description : ""),
      currentCost: (find(PRICE_MAP.currentCost) !== "" ? String(find(PRICE_MAP.currentCost)).replace(/[^0-9.\-]/g, "") : (match ? String(match.unit_cost) : "")),
      newCost: String(find(PRICE_MAP.newCost)).replace(/[^0-9.\-]/g, ""),
      effectiveDate: String(find(PRICE_MAP.effectiveDate)).trim(),
      reason: String(find(PRICE_MAP.reason)).trim(),
    };
  };

  const handleFile = (file) => {
    if (!file) return;
    setImportError("");
    if (typeof XLSX === "undefined") { setImportError("Spreadsheet parser failed to load. Reopen this dialog."); return; }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const raw = XLSX.utils.sheet_to_json(ws, { defval: "" });
        const rows = raw.map(enrichPriceRow).filter(r => r.upc || r.newCost);
        if (!rows.length) { setImportError("No rows found. Expected columns like UPC, New Cost, Effective Date, Reason."); setImportRows(null); return; }
        setImportRows(rows); setImportFileName(file.name); setBatchReview(null);
      } catch (err) { setImportError("Could not read this file: " + err.message); setImportRows(null); }
    };
    reader.readAsArrayBuffer(file);
  };

  const onDrop = (e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files && e.dataTransfer.files[0]); };

  const updateRow = (i, field, value) => {
    setImportRows(rows => rows.map((r, idx) => idx === i ? { ...r, [field]: value } : r));
    setEditedCells(prev => { const n = new Set(prev); n.add(i + ":" + field); return n; });
  };

  const cellFlag = (i, field) => {
    if (!batchReview || !batchReview.items) return null;
    if (editedCells.has(i + ":" + field)) return null;
    const row = batchReview.items.find(it => it.index === i);
    if (!row) return null;
    const match = (row.findings || []).filter(f => nrm(f.field) === nrm(field));
    if (!match.length) return null;
    const severity = match.some(f => f.severity === "error") ? "error" : match.some(f => f.severity === "warning") ? "warning" : "info";
    return { severity, text: match.map(f => f.issue + " → " + f.suggestion).join("\n") };
  };

  const rowExtraFindings = (i) => {
    if (!batchReview || !batchReview.items) return [];
    const row = batchReview.items.find(it => it.index === i);
    if (!row) return [];
    const cols = PRICE_COLS.map(c => nrm(c.key));
    return (row.findings || []).filter(f => !cols.includes(nrm(f.field)));
  };

  const reviewAndImport = () => {
    if (!importRows || !importRows.length) return;
    setBatchReviewing(true); setBatchReview(null);
    fetch("/api/validate/price-changes-batch", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: importRows }),
    })
      .then(async r => { if (r.status === 503) { setAiEnabled(false); return null; } return r.json(); })
      .then(result => {
        setBatchReviewing(false);
        if (!result || result.error) { doImport(); return; }
        setEditedCells(new Set());
        setBatchReview(result);
        if (result.overall === "clean") doImport();
      })
      .catch(() => { setBatchReviewing(false); doImport(); });
  };

  const doImport = () => {
    if (!importRows || !importRows.length) return;
    setImporting(true);
    fetch("/api/price-changes/bulk", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: importRows }),
    })
      .then(r => r.json())
      .then(result => {
        setImporting(false); setShowUpload(false); resetUpload(); loadData();
        const skipped = result.skipped ? " (" + result.skipped + " blank rows skipped)" : "";
        setSuccessMsg("Imported " + result.createdCount + " price change" + (result.createdCount === 1 ? "" : "s") + skipped + ", routed to the Category Manager's review queue.");
        setTimeout(() => setSuccessMsg(null), 9000);
      })
      .catch(() => { setImporting(false); setImportError("Import failed. Please try again."); });
  };

  const downloadTemplate = () => {
    const header = "UPC,New Cost,Effective Date,Reason\n";
    const example = "009800120000,4.52,2026-09-01,Raw material cost increase\n";
    const blob = new Blob([header + example], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "price_change_template.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const currentChange = () => {
    const product = products.find(p => String(p.id) === String(formProductId));
    if (!product) return null;
    return {
      upc: product.upc,
      description: product.description,
      currentCost: product.unit_cost,
      newCost: formNewCost,
      effectiveDate: formEffective,
      reason: formReason,
      notes: formNotes,
    };
  };

  // Step 1: AI data-quality review of the price change.
  const handleReview = () => {
    const change = currentChange();
    if (!change || !formNewCost) return;
    setValidating(true);
    setReview(null);
    fetch("/api/validate/price-change", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(change),
    })
      .then(async r => {
        if (r.status === 503) { setAiEnabled(false); return null; }
        return r.json();
      })
      .then(result => {
        setValidating(false);
        if (!result || result.error) { submitChange(); return; }
        setReview(result);
        if (result.overall === "clean") submitChange();
      })
      .catch(() => { setValidating(false); submitChange(); });
  };

  // Step 2: persist the price change.
  const submitChange = () => {
    const change = currentChange();
    if (!change) return;
    setSubmitting(true);
    fetch("/api/price-changes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(change),
    })
      .then(r => r.json())
      .then(() => {
        setSubmitting(false);
        setShowSubmit(false);
        resetForm();
        loadData();
        setSuccessMsg("Price change submitted and routed to the Category Manager's review queue.");
        setTimeout(() => setSuccessMsg(null), 8000);
      })
      .catch(() => { setSubmitting(false); setSuccessMsg("Something went wrong submitting the change."); });
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Price Changes</h1>
          <div className="page-sub">
            Submit cost changes for review. Changes are routed to the Category Manager for approval before taking effect.
          </div>
        </div>
        <div className="page-actions">
          <button className="btn" onClick={() => { resetUpload(); setShowUpload(true); }}><I.Upload /> Upload Price File</button>
          <button className="btn btn-primary" onClick={() => { resetForm(); setShowSubmit(true); }}><I.Plus /> New Price Change</button>
        </div>
      </div>

      <div className="flow-banner">
        <I.Link />
        <div>
          <strong>Connected to distributor review.</strong> Price changes you submit are saved and routed to the Category Manager's approval queue. Approved changes are reflected here automatically.
        </div>
      </div>

      {successMsg && (
        <div className="banner banner-info">
          <I.Check className="banner-icon" />
          <div>{successMsg}</div>
        </div>
      )}

      <div className="table-toolbar">
        <button className={"filter-chip" + (filter === "all" ? " active" : "")} onClick={() => setFilter("all")}>
          All <span className="num">{counts.all}</span>
        </button>
        <button className={"filter-chip" + (filter === "pending" ? " active" : "")} onClick={() => setFilter("pending")}>
          Pending <span className="num">{counts.pending}</span>
        </button>
        <button className={"filter-chip" + (filter === "approved" ? " active" : "")} onClick={() => setFilter("approved")}>
          Approved <span className="num">{counts.approved}</span>
        </button>
        <button className={"filter-chip" + (filter === "effective" ? " active" : "")} onClick={() => setFilter("effective")}>
          Effective <span className="num">{counts.effective}</span>
        </button>
      </div>
      <div className="table-wrap with-toolbar">
        <table className="table">
          <thead>
            <tr>
              <th>UPC</th>
              <th>Description</th>
              <th className="col-num">Current Cost</th>
              <th className="col-num">New Cost</th>
              <th className="col-num">Change</th>
              <th>Effective</th>
              <th>Status</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={8} style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>Loading…</td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={8} style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>No price changes match this filter.</td></tr>
            )}
            {!loading && filtered.map(pc => (
              <tr key={pc.id}>
                <td className="col-mono">{pc.upc}</td>
                <td className="cell-primary">{pc.description}</td>
                <td className="col-num col-mono">${Number(pc.current_cost).toFixed(2)}</td>
                <td className="col-num col-mono" style={{ fontWeight: 500 }}>${Number(pc.new_cost).toFixed(2)}</td>
                <td className="col-num">
                  <span style={{ color: pc.change_percent > 0 ? "var(--rust-ink)" : "var(--emerald-ink)", fontFamily: "var(--mono)", fontSize: 11.5, fontWeight: 500 }}>
                    {pc.change_percent > 0 ? "+" : ""}{pc.change_percent}%
                  </span>
                </td>
                <td className="col-mono" style={{ fontSize: 11 }}>{pc.effective_date}</td>
                <td>{statusPill(pc.status)}</td>
                <td style={{ color: "var(--ink-2)", fontSize: 12 }}>{pc.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {counts.pending > 0 && (
        <div className="banner banner-warn" style={{ marginTop: 16 }}>
          <I.Clock className="banner-icon" />
          <div>
            <strong>{counts.pending} price change{counts.pending > 1 ? "s" : ""} pending review.</strong> The Category Manager typically reviews within 3-5 business days. The status updates here once a decision is made.
          </div>
        </div>
      )}

      {showSubmit && (
        <div className="modal-backdrop" onClick={() => setShowSubmit(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Submit Price Change</div>
              <button className="modal-close" onClick={() => setShowSubmit(false)}><I.Close /></button>
            </div>
            <div className="modal-body">
              <div className="flow-banner" style={{ marginBottom: 18 }}>
                <I.Arrow />
                <div>
                  {aiEnabled
                    ? <span>This change is screened by an <strong>AI data-quality check</strong>, then routed to <strong>Micah Stein (Category Manager)</strong> for approval.</span>
                    : <span>This change will be routed to <strong>Micah Stein (Category Manager)</strong> for approval.</span>}
                </div>
              </div>

              {review && <ValidationFindings review={review} />}

              <div className="form-group">
                <label className="form-label">Select Item</label>
                <select className="form-input" value={formProductId} onChange={e => setFormProductId(e.target.value)}>
                  <option value="">Choose an item...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.upc} — {p.description} (${Number(p.unit_cost).toFixed(2)})</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">New Unit Cost</label>
                  <input className="form-input" type="number" step="0.01" placeholder="0.00" value={formNewCost} onChange={e => setFormNewCost(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Effective Date</label>
                  <input className="form-input" type="date" value={formEffective} onChange={e => setFormEffective(e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Reason for Change</label>
                <select className="form-input" value={formReason} onChange={e => setFormReason(e.target.value)}>
                  <option>Annual price adjustment</option>
                  <option>Raw material cost increase</option>
                  <option>Promotional cost reduction</option>
                  <option>Input cost increase</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-input" placeholder="Additional context for the reviewer..." value={formNotes} onChange={e => setFormNotes(e.target.value)}></textarea>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowSubmit(false)}>Cancel</button>
              {review && review.overall === "issues" && (
                <button className="btn" disabled={submitting} onClick={submitChange} title="Submit without fixing the flagged issues">
                  Submit anyway
                </button>
              )}
              <button className="btn btn-primary" disabled={validating || submitting || !formProductId || !formNewCost} onClick={handleReview}>
                {validating ? "Checking data…" : submitting ? "Submitting…" : (review ? "Re-check & Submit" : "Check & Submit")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showUpload && (
        <div className="modal-backdrop" onClick={() => setShowUpload(false)}>
          <div className={"modal" + (importRows ? " modal-wide" : "")} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{importRows ? "Review & Import Price Changes" : "Upload Price File"}</div>
              <button className="modal-close" onClick={() => setShowUpload(false)}><I.Close /></button>
            </div>
            <div className="modal-body">
              <div className="flow-banner" style={{ marginBottom: 18 }}>
                <I.Arrow />
                <div>
                  {aiEnabled
                    ? <span>Uploaded price changes are screened by an <strong>AI data-quality check</strong> (implausible jumps, past dates, unmatched UPCs), then routed to <strong>Micah Stein (Category Manager)</strong>.</span>
                    : <span>Uploaded price changes are routed to <strong>Micah Stein (Category Manager)</strong> for approval.</span>}
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                style={{ display: "none" }}
                onChange={e => handleFile(e.target.files && e.target.files[0])}
              />
              <div
                className={"upload-area" + (dragOver ? " dragover" : "")}
                style={{ marginBottom: 10 }}
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
              >
                <div className="upload-icon"><I.Upload size={24} /></div>
                <div className="upload-label">{importFileName || "Drop CSV or Excel file here"}</div>
                <div className="upload-hint">{importFileName ? "Click to choose a different file" : "or click to browse (.csv, .xlsx, .xls)"}</div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: "var(--muted)", marginBottom: 14 }}>
                <span>Columns: UPC, New Cost, Effective Date, Reason (current cost is filled from the catalog)</span>
                <a onClick={downloadTemplate} style={{ color: "var(--emerald-ink)", cursor: "pointer", fontWeight: 500 }}>Download template</a>
              </div>

              {importError && (
                <div className="banner banner-warn" style={{ marginBottom: 14 }}>
                  <I.Alert className="banner-icon" /><div>{importError}</div>
                </div>
              )}

              {batchReview && (
                <div className={"banner " + (batchReview.overall === "clean" ? "banner-info" : "banner-warn")} style={{ display: "block", marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {batchReview.overall === "clean" ? <I.Check className="banner-icon" /> : <I.Alert className="banner-icon" />}
                    <strong>{batchReview.overall === "clean" ? "Data check passed" : "Data check found issues — highlighted cells below need attention"}</strong>
                  </div>
                  <div style={{ fontSize: 12, marginTop: 6 }}>{batchReview.summary}</div>
                  {batchReview.overall === "issues" && (
                    <div style={{ fontSize: 11.5, marginTop: 6, color: "var(--muted)" }}>
                      Edit the red/amber cells directly (hover for the reason), then Submit. Fixed cells clear their flag.
                    </div>
                  )}
                </div>
              )}

              {importRows && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <strong style={{ fontSize: 13 }}>{importRows.length} price change{importRows.length === 1 ? "" : "s"} from {importFileName}</strong>
                    <span style={{ fontSize: 11, color: "var(--muted)" }}>Item &amp; current cost auto-filled from the catalog by UPC.</span>
                  </div>
                  <div className="grid-wrap">
                    <table className="grid-table">
                      <thead>
                        <tr>
                          <th className="grid-rownum">#</th>
                          {PRICE_COLS.map(c => <th key={c.key}>{c.label}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {importRows.map((r, i) => (
                          <tr key={i}>
                            <td className="grid-rownum">{i + 1}</td>
                            {PRICE_COLS.map(c => {
                              const flag = cellFlag(i, c.key);
                              return (
                                <td key={c.key} className={"grid-cell" + (c.mono ? " grid-mono" : "") + (flag ? " flag-" + flag.severity : "")}>
                                  <input
                                    className="grid-cell-input"
                                    value={r[c.key] || ""}
                                    title={flag ? flag.text : undefined}
                                    placeholder={c.readOnly ? "--" : ""}
                                    readOnly={c.readOnly}
                                    style={c.readOnly ? { color: "var(--muted)", cursor: "default" } : null}
                                    onChange={c.readOnly ? undefined : (e => updateRow(i, c.key, e.target.value))}
                                  />
                                  {flag && <span className={"grid-flag-badge " + flag.severity} />}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {batchReview && importRows.some((_, i) => rowExtraFindings(i).length > 0) && (
                    <div style={{ marginTop: 10, fontSize: 11.5 }}>
                      <div style={{ color: "var(--muted)", marginBottom: 4 }}>Other flags:</div>
                      {importRows.map((_, i) => rowExtraFindings(i).map((f, fi) => (
                        <div key={i + "-" + fi} style={{ marginBottom: 2 }}>
                          <span style={{ fontFamily: "var(--mono)", color: "var(--muted)" }}>row {i + 1}</span>
                          {" "}<span style={{ fontWeight: 600, textTransform: "uppercase", color: f.severity === "error" ? "var(--rust-ink)" : "var(--warm-ink)" }}>{f.severity}</span>
                          {" "}{f.field} — {f.issue}<span style={{ color: "var(--emerald-ink)" }}> → {f.suggestion}</span>
                        </div>
                      )))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowUpload(false)}>Cancel</button>
              {importRows && (
                <>
                  <button className="btn" disabled={importing || batchReviewing} onClick={resetUpload}>Clear file</button>
                  {batchReview ? (
                    <>
                      <button className="btn" disabled={importing || batchReviewing} onClick={reviewAndImport}>{batchReviewing ? "Reviewing…" : "Re-run check"}</button>
                      <button className="btn btn-primary" disabled={importing || batchReviewing} onClick={doImport}>{importing ? "Importing…" : "Submit " + importRows.length + " change" + (importRows.length === 1 ? "" : "s")}</button>
                    </>
                  ) : (
                    <button className="btn btn-primary" disabled={importing || batchReviewing} onClick={reviewAndImport}>
                      {batchReviewing ? "Reviewing…" : importing ? "Importing…" : (aiEnabled ? "Review & Import " : "Import ") + importRows.length + " change" + (importRows.length === 1 ? "" : "s")}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

window.Pricing = Pricing;
