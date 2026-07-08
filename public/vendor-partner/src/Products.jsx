function Products() {
  const [products, setProducts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState("all");
  const [showUpload, setShowUpload] = React.useState(false);
  const [successMsg, setSuccessMsg] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);

  const [formUpc, setFormUpc] = React.useState("");
  const [formDesc, setFormDesc] = React.useState("");
  const [formBrand, setFormBrand] = React.useState("");
  const [formPack, setFormPack] = React.useState("");
  const [formCost, setFormCost] = React.useState("");
  const [formRetail, setFormRetail] = React.useState("");
  const [formCategory, setFormCategory] = React.useState("Confection");
  const [formNotes, setFormNotes] = React.useState("");

  const [validating, setValidating] = React.useState(false);
  const [review, setReview] = React.useState(null); // { overall, summary, findings }
  const [aiEnabled, setAiEnabled] = React.useState(true);

  const [importRows, setImportRows] = React.useState(null); // parsed spreadsheet rows
  const [importFileName, setImportFileName] = React.useState("");
  const [importing, setImporting] = React.useState(false);
  const [dragOver, setDragOver] = React.useState(false);
  const [importError, setImportError] = React.useState("");
  const [batchReview, setBatchReview] = React.useState(null); // { overall, summary, items:[{index,label,findings}] }
  const [batchReviewing, setBatchReviewing] = React.useState(false);
  const [editedCells, setEditedCells] = React.useState(() => new Set()); // "row:field" cells edited since last review
  const fileInputRef = React.useRef(null);

  const GRID_COLS = [
    { key: "upc", label: "UPC", mono: true },
    { key: "description", label: "Description" },
    { key: "brand", label: "Brand" },
    { key: "pack", label: "Pack", mono: true },
    { key: "unitCost", label: "Unit Cost", mono: true },
    { key: "suggestedRetail", label: "Sugg. Retail", mono: true },
    { key: "category", label: "Category" },
  ];

  const updateRow = (i, field, value) => {
    setImportRows(rows => rows.map((r, idx) => idx === i ? { ...r, [field]: value } : r));
    setEditedCells(prev => { const n = new Set(prev); n.add(i + ":" + field); return n; });
  };

  // Look up a finding for a specific cell, unless the vendor already edited it.
  const cellFlag = (i, field) => {
    if (!batchReview || !batchReview.items) return null;
    if (editedCells.has(i + ":" + field)) return null;
    const row = batchReview.items.find(it => it.index === i);
    if (!row) return null;
    const nf = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
    const match = (row.findings || []).filter(f => nf(f.field) === nf(field));
    if (!match.length) return null;
    const severity = match.some(f => f.severity === "error") ? "error"
      : match.some(f => f.severity === "warning") ? "warning" : "info";
    const text = match.map(f => f.issue + " → " + f.suggestion).join("\n");
    return { severity, text };
  };

  // Row-level findings that don't map to a visible column (e.g. "caseUpc").
  const rowExtraFindings = (i) => {
    if (!batchReview || !batchReview.items) return [];
    const row = batchReview.items.find(it => it.index === i);
    if (!row) return [];
    const cols = GRID_COLS.map(c => c.key.toLowerCase().replace(/[^a-z0-9]/g, ""));
    return (row.findings || []).filter(f => !cols.includes(String(f.field).toLowerCase().replace(/[^a-z0-9]/g, "")));
  };

  const loadProducts = React.useCallback(() => {
    fetch("/api/products")
      .then(r => r.json())
      .then(data => { setProducts(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  React.useEffect(() => { loadProducts(); }, [loadProducts]);

  React.useEffect(() => {
    fetch("/api/validate/status")
      .then(r => r.json())
      .then(d => setAiEnabled(d.configured))
      .catch(() => setAiEnabled(false));
  }, []);

  // Remediation requests from the Category Manager (items flagged to fix & resubmit).
  const [remediations, setRemediations] = React.useState([]);
  const [issuesModal, setIssuesModal] = React.useState(null); // { product, rem }
  const loadRemediations = React.useCallback(() => {
    fetch("/api/remediations?status=open&vendor_id=v-0167")
      .then(r => r.json()).then(setRemediations).catch(() => {});
  }, []);
  React.useEffect(() => {
    loadRemediations();
    const id = setInterval(loadRemediations, 5000);
    return () => clearInterval(id);
  }, [loadRemediations]);
  const remByProduct = {};
  remediations.forEach(r => { remByProduct[r.product_id] = r; });

  const resubmit = (p) => {
    fetch("/api/products/" + p.id + "/resubmit", { method: "POST" })
      .then(r => r.json())
      .then(() => {
        setIssuesModal(null);
        loadProducts(); loadRemediations();
        setSuccessMsg('"' + p.description + '" resubmitted for review.');
        setTimeout(() => setSuccessMsg(null), 6000);
      });
  };

  const resetForm = () => {
    setFormUpc(""); setFormDesc(""); setFormBrand(""); setFormPack("");
    setFormCost(""); setFormRetail(""); setFormCategory("Confection"); setFormNotes("");
    setReview(null);
    setImportRows(null); setImportFileName(""); setImportError(""); setBatchReview(null);
  };

  // --- Spreadsheet import ---
  // Flexible header matching: normalize to lowercase alphanumerics, then map the
  // distributor's expected fields to whatever the vendor's columns are named.
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
  const HEADER_MAP = {
    upc: ["upc", "unitupc", "gtin", "upccode", "barcode", "itemupc", "12digitupc"],
    description: ["description", "skudescription", "skudesc", "desc", "productname", "product", "name", "itemdescription", "item", "newitemskudescription"],
    brand: ["brand"],
    manufacturer: ["manufacturer", "mfg"],
    pack: ["pack", "packsize", "size", "itemsizeinounces", "itemsize", "casesizeintoretail", "packcount", "casepack"],
    unitCost: ["unitcost", "casecostintodistributor", "casecost", "cost", "price", "wholesale"],
    suggestedRetail: ["suggestedretail", "retail", "srp", "msrp", "suggestedprice", "retailprice"],
    category: ["category", "cat", "class", "segment"],
  };

  const mapRow = (row) => {
    const keys = Object.keys(row);
    const find = (aliases) => {
      const k = keys.find(kk => aliases.includes(norm(kk)));
      return k != null ? row[k] : "";
    };
    // UPC often arrives dashed (e.g. "8-53894-00700-2") — the distributor wants digits only.
    const upc = String(find(HEADER_MAP.upc)).replace(/[^0-9]/g, "");
    return {
      upc,
      description: String(find(HEADER_MAP.description)).trim(),
      // Prefer an explicit Brand column; fall back to Manufacturer when Brand is absent.
      brand: String(find(HEADER_MAP.brand) || find(HEADER_MAP.manufacturer)).trim(),
      pack: String(find(HEADER_MAP.pack)).trim(),
      unitCost: String(find(HEADER_MAP.unitCost)).replace(/[^0-9.\-]/g, ""),
      suggestedRetail: String(find(HEADER_MAP.suggestedRetail)).replace(/[^0-9.\-]/g, ""),
      category: String(find(HEADER_MAP.category)).trim(),
    };
  };

  // Parse a "transposed" new-item form (one item per column, fields as row pairs:
  // a label row like "12 Digit UPC" followed by the value row). This is the shape
  // of the vendor's fill-in form tab.
  const TRANSPOSED_FIELDS = {
    description: ["newitemskudescription", "skudescription", "description"],
    upc: ["12digitupc", "unitupc", "upc", "gtin"],
    manufacturer: ["manufacturer"],
    brand: ["brand"],
    category: ["category"],
    pack: ["itemsizeounces", "itemsizeinounces", "itemsize", "size", "pack"],
    unitCost: ["casecostintodistributor", "casecost", "unitcost", "cost"],
    suggestedRetail: ["suggestedretail", "retail", "srp"],
  };
  const parseTransposed = (ws) => {
    const grid = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
    const valueRowFor = (aliases) => {
      for (let r = 0; r < grid.length; r++) {
        if (aliases.includes(norm(grid[r][0] || ""))) return r + 1; // value sits one row below the label
      }
      return -1;
    };
    const rowIdx = {};
    for (const k in TRANSPOSED_FIELDS) rowIdx[k] = valueRowFor(TRANSPOSED_FIELDS[k]);
    if (rowIdx.description < 1 && rowIdx.upc < 1) return [];
    // Item columns = non-empty cells in the description (or UPC) label row.
    const labelRow = (rowIdx.description > 0 ? rowIdx.description : rowIdx.upc) - 1;
    const header = grid[labelRow] || [];
    const itemCols = [];
    for (let c = 0; c < header.length; c++) if (String(header[c]).trim() !== "") itemCols.push(c);
    const getVal = (k, c) => { const r = rowIdx[k]; return r > 0 && grid[r] ? String(grid[r][c] || "").trim() : ""; };
    const items = [];
    for (const c of itemCols) {
      const description = getVal("description", c);
      const upcRaw = getVal("upc", c);
      if (!description && !upcRaw) continue;
      items.push({
        upc: upcRaw.replace(/[^0-9]/g, ""),
        description,
        brand: getVal("brand", c) || getVal("manufacturer", c),
        pack: getVal("pack", c),
        unitCost: getVal("unitCost", c).replace(/[^0-9.\-]/g, ""),
        suggestedRetail: getVal("suggestedRetail", c).replace(/[^0-9.\-]/g, ""),
        category: getVal("category", c),
      });
    }
    return items;
  };

  // Try every sheet, both as a normal table and as a transposed form; keep the
  // parse that recognizes the most items (by rows with a description).
  const parseWorkbook = (wb) => {
    let best = [];
    const withDesc = (rows) => rows.filter(r => r.description).length;
    for (const name of wb.SheetNames) {
      const ws = wb.Sheets[name];
      const raw = XLSX.utils.sheet_to_json(ws, { defval: "" });
      const tab = raw.map(mapRow).filter(r => r.upc || r.description);
      if (withDesc(tab) > withDesc(best)) best = tab;
      const trans = parseTransposed(ws);
      if (withDesc(trans) > withDesc(best)) best = trans;
    }
    return best;
  };

  const handleFile = (file) => {
    if (!file) return;
    setImportError("");
    if (typeof XLSX === "undefined") {
      setImportError("Spreadsheet parser failed to load. Check your connection and reopen this dialog.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: "array" });
        const rows = parseWorkbook(wb);
        if (!rows.length) {
          setImportError("No rows found. Expected either a table with columns like UPC, Description, Brand, Pack, Unit Cost — or a new-item form with fields like '12 Digit UPC' and 'New Item Sku Description'.");
          setImportRows(null);
          return;
        }
        setImportRows(rows);
        setImportFileName(file.name);
        setBatchReview(null);
      } catch (err) {
        setImportError("Could not read this file: " + err.message);
        setImportRows(null);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files && e.dataTransfer.files[0]);
  };

  // Step 1: AI batch review of the whole upload. Clean → import; issues → show
  // per-row findings and let the vendor remediate or import anyway.
  const reviewAndImport = () => {
    if (!importRows || !importRows.length) return;
    setBatchReviewing(true);
    setBatchReview(null);
    fetch("/api/validate/products-batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: importRows }),
    })
      .then(async r => {
        if (r.status === 503) { setAiEnabled(false); return null; }
        return r.json();
      })
      .then(result => {
        setBatchReviewing(false);
        if (!result || result.error) { doImport(); return; }  // AI off / errored → import
        setEditedCells(new Set());                             // fresh review → show all flags
        setBatchReview(result);
        if (result.overall === "clean") doImport();            // clean → straight through
      })
      .catch(() => { setBatchReviewing(false); doImport(); });
  };

  // Step 2: persist the batch.
  const doImport = () => {
    if (!importRows || !importRows.length) return;
    setImporting(true);
    fetch("/api/products/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: importRows }),
    })
      .then(r => r.json())
      .then(result => {
        setImporting(false);
        setShowUpload(false);
        resetForm();
        loadProducts();
        const skipped = result.skipped ? " (" + result.skipped + " blank rows skipped)" : "";
        setSuccessMsg("Imported " + result.createdCount + " item" + (result.createdCount === 1 ? "" : "s") + " as Pending Review" + skipped + ", submitted to the Category Manager for approval.");
        setTimeout(() => setSuccessMsg(null), 9000);
      })
      .catch(() => { setImporting(false); setImportError("Import failed. Please try again."); });
  };


  const downloadTemplate = () => {
    const header = "UNIT UPC,SKU DESCRIPTION,MANUFACTURER,BRAND,ITEM SIZE (IN OUNCES),CASE COST (INTO DISTRIBUTOR),SUGGESTED RETAIL,CATEGORY\n";
    const example = "8-53894-00700-2,Peanut Butter Dark Chocolate (8pk),Curated Healthy Energy Foods,Quantum Energy Squares,1.69 oz,172.80,2.49,Alternative Snacks\n";
    const blob = new Blob([header + example], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "product_upload_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentItem = () => ({
    upc: formUpc,
    description: formDesc,
    brand: formBrand,
    category: formCategory,
    pack: formPack,
    unitCost: formCost,
    suggestedRetail: formRetail,
    notes: formNotes,
  });

  const filtered = filter === "all" ? products
    : products.filter(p => p.status === filter);

  const counts = {
    all: products.length,
    active: products.filter(p => p.status === "active").length,
    pending: products.filter(p => p.status === "pending").length,
    changes_requested: products.filter(p => p.status === "changes_requested").length,
    inactive: products.filter(p => p.status === "inactive").length,
  };

  const statusPill = (s) => {
    if (s === "active") return <span className="pill pill-green"><span className="dot" /> Active</span>;
    if (s === "pending") return <span className="pill pill-warm"><span className="dot" /> Pending Review</span>;
    if (s === "changes_requested") return <span className="pill pill-red"><span className="dot" /> Changes requested</span>;
    if (s === "inactive") return <span className="pill pill-neutral">Inactive</span>;
    if (s === "rejected") return <span className="pill pill-red">Rejected</span>;
    return <span className="pill">{s}</span>;
  };

  // Step 1: run the AI data-quality review. Blocks submission if issues are
  // found so the vendor can remediate first.
  const handleReview = () => {
    if (!formDesc.trim()) return;
    setValidating(true);
    setReview(null);
    fetch("/api/validate/product", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(currentItem()),
    })
      .then(async r => {
        if (r.status === 503) { setAiEnabled(false); return null; }
        return r.json();
      })
      .then(result => {
        setValidating(false);
        if (!result) { createProduct(); return; }        // AI off → submit directly
        if (result.error) { createProduct(); return; }    // review errored → don't block
        setReview(result);
        if (result.overall === "clean") createProduct();  // clean → straight through
      })
      .catch(() => { setValidating(false); createProduct(); });
  };

  // Step 2: persist the item (called when clean, or when the vendor overrides).
  const createProduct = () => {
    setSubmitting(true);
    fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(currentItem()),
    })
      .then(r => r.json())
      .then(created => {
        setSubmitting(false);
        setShowUpload(false);
        resetForm();
        loadProducts();
        setSuccessMsg('"' + created.description + '" saved to your catalog as Pending Review and submitted to the Category Manager for approval.');
        setTimeout(() => setSuccessMsg(null), 8000);
      })
      .catch(() => { setSubmitting(false); setSuccessMsg("Something went wrong saving the item."); });
  };

  const hasErrors = review && review.findings.some(f => f.severity === "error");

  const handleDelete = (p) => {
    if (!confirm('Delete "' + p.description + '" from your catalog?')) return;
    fetch("/api/products/" + p.id, { method: "DELETE" })
      .then(r => r.json())
      .then(() => loadProducts());
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Product Catalog</h1>
          <div className="page-sub">
            Manage your product listings across the distributor. New and updated items are sent to the Category Manager for approval.
          </div>
        </div>
        <div className="page-actions">
          <button className="btn" onClick={() => { resetForm(); setShowUpload(true); }}><I.Upload /> Upload Products</button>
          <button className="btn btn-primary" onClick={() => { resetForm(); setShowUpload(true); }}><I.Plus /> Add New Item</button>
        </div>
      </div>

      <div className="flow-banner">
        <I.Link />
        <div>
          <strong>Connected to distributor review.</strong> New items you submit are saved to your catalog as Pending and flow to the Category Manager's item approval queue. Once approved there, they become Active here.
        </div>
      </div>

      {successMsg && (
        <div className="banner banner-info">
          <I.Check className="banner-icon" />
          <div>{successMsg}</div>
        </div>
      )}

      {remediations.length > 0 && (
        <div className="banner banner-warn" style={{ display: "block" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <I.Alert className="banner-icon" />
            <strong>{remediations.length} item{remediations.length > 1 ? "s need" : " needs"} changes before approval</strong>
            <span style={{ flex: 1 }} />
            <button className="btn btn-sm" onClick={() => setFilter("changes_requested")}>View flagged items</button>
          </div>
          <div style={{ fontSize: 12 }}>The Category Manager reviewed your submissions and requested corrections. Open a flagged item to see the details, fix the data, and resubmit.</div>
        </div>
      )}

      <div className="table-toolbar">
        <button className={"filter-chip" + (filter === "all" ? " active" : "")} onClick={() => setFilter("all")}>
          All <span className="num">{counts.all}</span>
        </button>
        <button className={"filter-chip" + (filter === "active" ? " active" : "")} onClick={() => setFilter("active")}>
          Active <span className="num">{counts.active}</span>
        </button>
        <button className={"filter-chip" + (filter === "pending" ? " active" : "")} onClick={() => setFilter("pending")}>
          Pending Review <span className="num">{counts.pending}</span>
        </button>
        {counts.changes_requested > 0 && (
          <button className={"filter-chip" + (filter === "changes_requested" ? " active" : "")} onClick={() => setFilter("changes_requested")}>
            Changes requested <span className="num">{counts.changes_requested}</span>
          </button>
        )}
        <button className={"filter-chip" + (filter === "inactive" ? " active" : "")} onClick={() => setFilter("inactive")}>
          Inactive <span className="num">{counts.inactive}</span>
        </button>
      </div>
      <div className="table-wrap with-toolbar">
        <table className="table">
          <thead>
            <tr>
              <th>UPC</th>
              <th>Description</th>
              <th>Brand</th>
              <th>Pack</th>
              <th className="col-num">Unit Cost</th>
              <th className="col-num">Sugg. Retail</th>
              <th>Divisions</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={9} style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>Loading catalog…</td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={9} style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>No products match this filter.</td></tr>
            )}
            {!loading && filtered.map(p => (
              <tr key={p.id}>
                <td className="col-mono">{p.upc}</td>
                <td className="cell-primary">{p.description}</td>
                <td>{p.brand}</td>
                <td className="col-mono" style={{ fontSize: 11 }}>{p.pack}</td>
                <td className="col-num col-mono">${Number(p.unit_cost).toFixed(2)}</td>
                <td className="col-num col-mono">${Number(p.suggested_retail).toFixed(2)}</td>
                <td>
                  {p.divisions.length > 0
                    ? <span className="pill pill-neutral">{p.divisions.length} div</span>
                    : <span style={{ color: "var(--muted)", fontSize: 11 }}>--</span>
                  }
                </td>
                <td>{statusPill(p.status)}</td>
                <td>
                  <div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
                    {p.status === "changes_requested" && remByProduct[p.id] && (
                      <button className="btn btn-sm btn-primary" title="View issues & resubmit" onClick={() => setIssuesModal({ product: p, rem: remByProduct[p.id] })}>Fix &amp; resubmit</button>
                    )}
                    <button className="btn btn-sm btn-ghost" title="Delete" onClick={() => handleDelete(p)}><I.Close size={12} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showUpload && (
        <div className="modal-backdrop" onClick={() => setShowUpload(false)}>
          <div className={"modal" + (importRows ? " modal-wide" : "")} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{importRows ? "Review & Import Products" : "Upload Product Information"}</div>
              <button className="modal-close" onClick={() => setShowUpload(false)}><I.Close /></button>
            </div>
            <div className="modal-body">
              <div className="flow-banner" style={{ marginBottom: 18 }}>
                <I.Arrow />
                <div>
                  {aiEnabled
                    ? <span>Submissions are screened by an <strong>AI data-quality check</strong> for errors and missing fields, then routed to <strong>Micah Stein (Category Manager)</strong> for approval.</span>
                    : <span>Uploaded items are saved as Pending and routed to <strong>Micah Stein (Category Manager)</strong> for review and approval.</span>}
                </div>
              </div>

              {review && (
                <ValidationFindings review={review} />
              )}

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
                <span>Columns: UPC, Description, Brand, Pack, Unit Cost, Suggested Retail, Category</span>
                <a onClick={downloadTemplate} style={{ color: "var(--emerald-ink)", cursor: "pointer", fontWeight: 500 }}>Download template</a>
              </div>

              {importError && (
                <div className="banner banner-warn" style={{ marginBottom: 14 }}>
                  <I.Alert className="banner-icon" />
                  <div>{importError}</div>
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
                      Edit the red/amber cells directly in the grid (hover a cell for the reason), then click Submit. Cells you fix clear their flag.
                    </div>
                  )}
                </div>
              )}

              {importRows && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <strong style={{ fontSize: 13 }}>{importRows.length} item{importRows.length === 1 ? "" : "s"} from {importFileName}</strong>
                    <span style={{ fontSize: 11, color: "var(--muted)" }}>All fields are editable — click any cell to correct it.</span>
                  </div>
                  <div className="grid-wrap">
                    <table className="grid-table">
                      <thead>
                        <tr>
                          <th className="grid-rownum">#</th>
                          {GRID_COLS.map(c => <th key={c.key}>{c.label}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {importRows.map((r, i) => (
                          <tr key={i}>
                            <td className="grid-rownum">{i + 1}</td>
                            {GRID_COLS.map(c => {
                              const flag = cellFlag(i, c.key);
                              return (
                                <td key={c.key} className={"grid-cell" + (c.mono ? " grid-mono" : "") + (flag ? " flag-" + flag.severity : "")}>
                                  <input
                                    className="grid-cell-input"
                                    value={r[c.key] || ""}
                                    title={flag ? flag.text : undefined}
                                    placeholder="--"
                                    onChange={e => updateRow(i, c.key, e.target.value)}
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
                      <div style={{ color: "var(--muted)", marginBottom: 4 }}>Other flags not tied to a column:</div>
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

              {!importRows && (
                <>
                  <div className="form-group">
                    <label className="form-label">Or add a single item:</label>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">UPC</label>
                      <input className="form-input" placeholder="Enter UPC" value={formUpc} onChange={e => setFormUpc(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <input className="form-input" placeholder="Product name" value={formDesc} onChange={e => setFormDesc(e.target.value)} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Brand</label>
                      <input className="form-input" placeholder="Brand name" value={formBrand} onChange={e => setFormBrand(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Pack Size</label>
                      <input className="form-input" placeholder="e.g. 12/13oz" value={formPack} onChange={e => setFormPack(e.target.value)} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Unit Cost</label>
                      <input className="form-input" type="number" step="0.01" placeholder="0.00" value={formCost} onChange={e => setFormCost(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Sugg. Retail</label>
                      <input className="form-input" type="number" step="0.01" placeholder="0.00" value={formRetail} onChange={e => setFormRetail(e.target.value)} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-input" value={formCategory} onChange={e => setFormCategory(e.target.value)}>
                      <option>Confection</option>
                      <option>Cookie/Cracker</option>
                      <option>Spreads</option>
                      <option>Snacks</option>
                      <option>Mint</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Notes for Category Manager</label>
                    <textarea className="form-input" placeholder="Any additional context for the reviewer..." value={formNotes} onChange={e => setFormNotes(e.target.value)}></textarea>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowUpload(false)}>Cancel</button>
              {importRows ? (
                <>
                  <button className="btn" disabled={importing || batchReviewing} onClick={() => { setImportRows(null); setImportFileName(""); setBatchReview(null); }}>Clear file</button>
                  {batchReview ? (
                    <>
                      <button className="btn" disabled={importing || batchReviewing} onClick={reviewAndImport} title="Re-run the data check on your edits">
                        {batchReviewing ? "Reviewing…" : "Re-run check"}
                      </button>
                      <button className="btn btn-primary" disabled={importing || batchReviewing} onClick={doImport}>
                        {importing ? "Importing…" : "Submit " + importRows.length + " item" + (importRows.length === 1 ? "" : "s")}
                      </button>
                    </>
                  ) : (
                    <button className="btn btn-primary" disabled={importing || batchReviewing} onClick={reviewAndImport}>
                      {batchReviewing ? "Reviewing…" : importing ? "Importing…" : (aiEnabled ? "Review & Import " : "Import ") + importRows.length + " item" + (importRows.length === 1 ? "" : "s")}
                    </button>
                  )}
                </>
              ) : (
                <>
                  {review && review.overall === "issues" && (
                    <button className="btn" disabled={submitting} onClick={createProduct} title="Submit without fixing the flagged issues">
                      Submit anyway
                    </button>
                  )}
                  <button className="btn btn-primary" disabled={validating || submitting || !formDesc.trim()} onClick={handleReview}>
                    {validating ? "Checking data…" : submitting ? "Submitting…" : (review ? "Re-check & Submit" : "Check & Submit")}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {issuesModal && (
        <div className="modal-backdrop" onClick={() => setIssuesModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Changes requested</div>
              <button className="modal-close" onClick={() => setIssuesModal(null)}><I.Close /></button>
            </div>
            <div className="modal-body">
              <div className="banner banner-warn" style={{ marginBottom: 16 }}>
                <I.Alert className="banner-icon" />
                <div>The Category Manager flagged <strong>{issuesModal.product.description}</strong> (UPC {issuesModal.product.upc}). Fix the fields below and resubmit for review.</div>
              </div>

              <div className="form-group">
                <label className="form-label">Issues to fix ({(issuesModal.rem.issues || []).length})</label>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {(issuesModal.rem.issues || []).map((f, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12.5 }}>
                      <span className="pill pill-red" style={{ flex: "none" }}>{f.field}</span>
                      <span style={{ color: "var(--ink-2)" }}>{f.msg}</span>
                    </div>
                  ))}
                </div>
              </div>

              {issuesModal.rem.body && (
                <div className="form-group">
                  <label className="form-label">Message from the Category Manager</label>
                  <div style={{ whiteSpace: "pre-wrap", fontSize: 12.5, color: "var(--ink-2)", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--rad)", padding: "10px 12px", maxHeight: 220, overflowY: "auto" }}>
                    {issuesModal.rem.body}
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setIssuesModal(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => resubmit(issuesModal.product)}><I.Check /> Resubmit for review</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Renders the AI review result: a summary line plus one row per finding.
function ValidationFindings({ review }) {
  const clean = review.overall === "clean";
  const sevMeta = {
    error: { cls: "pill-red", label: "Error" },
    warning: { cls: "pill-warm", label: "Warning" },
    info: { cls: "pill-neutral", label: "Info" },
  };
  return (
    <div className={"banner " + (clean ? "banner-info" : "banner-warn")} style={{ display: "block", marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: clean ? 0 : 10 }}>
        {clean ? <I.Check className="banner-icon" /> : <I.Alert className="banner-icon" />}
        <strong>{clean ? "Data check passed" : "Data check found issues to review"}</strong>
      </div>
      <div style={{ fontSize: 12, marginBottom: clean ? 0 : 10 }}>{review.summary}</div>
      {review.findings.map((f, i) => {
        const m = sevMeta[f.severity] || sevMeta.info;
        return (
          <div key={i} style={{
            background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--rad)",
            padding: "8px 10px", marginTop: 6,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
              <span className={"pill " + m.cls}>{m.label}</span>
              <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--muted)" }}>{f.field}</span>
            </div>
            <div style={{ fontSize: 12.5, color: "var(--ink)" }}>{f.issue}</div>
            <div style={{ fontSize: 12, color: "var(--emerald-ink)", marginTop: 2 }}>→ {f.suggestion}</div>
          </div>
        );
      })}
    </div>
  );
}

window.Products = Products;
window.ValidationFindings = ValidationFindings;
