// Root App — routes between views and manages mock state
const { useState: useStateApp, useEffect } = React;

function Toast({ msg, kind }) {
  if (!msg) return null;
  return (
    <div className={"toast " + (msg ? "show" : "")}>
      <span className="dot"/>
      <span>{msg}</span>
    </div>
  );
}

function App() {
  const D = window.APP_DATA;
  const [view, setView] = useStateApp("dashboard"); // dashboard | vendor | items | itemDetail | etc
  const [activeVendorId, setActiveVendorId] = useStateApp(null);
  const [activeBatchId, setActiveBatchId] = useStateApp(null);
  const [activeItemId, setActiveItemId] = useStateApp(null);
  const [toast, setToast] = useStateApp("");
  const [vendors, setVendors] = useStateApp(D.vendorReviews);
  const [items, setItems] = useStateApp(D.items);
  const [assignIds, setAssignIds] = useStateApp(null); // array of item ids being assigned
  const [itemCount, setItemCount] = useStateApp(0);       // pending vendor items → Item approvals badge
  const [pricingCount, setPricingCount] = useStateApp(0); // pending price changes (portal + email) → Pricing alerts badge

  // Poll the backend for pending vendor-partner submissions so the sidebar
  // badges reflect what's waiting for review, even from the Command Center.
  useEffect(() => {
    const poll = () => {
      Promise.all([
        fetch("/api/products?status=pending").then(r => r.json()),
        fetch("/api/price-changes?status=pending").then(r => r.json()),
        fetch("/api/email/pending").then(r => r.json()).catch(() => []),
      ]).then(([p, pc, ep]) => {
        setItemCount(p.length);
        setPricingCount(pc.length + (Array.isArray(ep) ? ep.length : 0));
      }).catch(() => {});
    };
    poll();
    const interval = setInterval(poll, 3000);
    return () => clearInterval(interval);
  }, []);

  const allBatches = D.itemBatches;

  const openAssign = (ids) => setAssignIds(ids);
  const closeAssign = () => setAssignIds(null);
  const confirmAssign = (rows) => {
    const enabledDivs = Object.keys(rows).filter(d => rows[d].enabled);
    showToast(`Assigned ${assignIds.length} item${assignIds.length > 1 ? "s" : ""} → ${enabledDivs.length} division${enabledDivs.length === 1 ? "" : "s"}`);
    setAssignIds(null);
  };

  const showToast = (m) => {
    setToast(m);
    setTimeout(() => setToast(""), 2400);
  };

  const openVendor = (id) => {
    setActiveVendorId(id);
    setView("vendor");
    window.scrollTo(0, 0);
  };

  const openBatch = (id) => {
    setActiveBatchId(id);
    setView("itembatch");
    window.scrollTo(0, 0);
  };

  const openItem = (id) => {
    setActiveItemId(id);
  };

  const closeItem = () => setActiveItemId(null);

  const approveVendor = () => {
    const v = vendors.find(x => x.id === activeVendorId);
    setVendors(vendors.map(x => x.id === activeVendorId ? {...x, stage: "Routed to AP", stageStep: 3, sla: {label: "Cleared", level: "green"}} : x));
    showToast(`Approved ${v.vendor} → routed to AP for activation`);
    setTimeout(() => { setView("dashboard"); setActiveVendorId(null); }, 800);
  };

  const approveItems = (idSet) => {
    setItems(items.filter(i => !idSet.has(i.id)));
    showToast(`Approved ${idSet.size} item${idSet.size > 1 ? "s" : ""} → routed to divisional buyers`);
  };

  const rejectItems = (idSet) => {
    setItems(items.filter(i => !idSet.has(i.id)));
    showToast(`Rejected ${idSet.size} item${idSet.size > 1 ? "s" : ""} — sent back to vendor`);
  };

  const approveSingleItem = (id) => {
    approveItems(new Set([id]));
    closeItem();
  };

  const rejectSingleItem = (id) => {
    rejectItems(new Set([id]));
    closeItem();
  };

  // Sidebar counts
  const counts = {
    vendors: vendors.filter(v => v.stage === "CM Review").length,
    items: itemCount + allBatches.reduce((s, b) => s + b.pendingItems, 0),
    pricing: pricingCount,
    buyers: 7,
    vendorMgmt: vendors.length + 8,
    pim: 11 + items.length
  };

  const activeVendor = vendors.find(v => v.id === activeVendorId);
  const activeBatch  = allBatches.find(b => b.id === activeBatchId) || allBatches[0];
  const activeItem   = items.find(i => i.id === activeItemId);

  // Nav coming from sidebar
  const navTo = (key) => {
    if (key === "dashboard") { setView("dashboard"); setActiveVendorId(null); setActiveBatchId(null); }
    else if (key === "vendors") { setView("vendorList"); setActiveVendorId(null); }
    else if (key === "items") { setView("items"); setActiveBatchId(null); }
    else if (key === "pricing") { setView("pricing"); }
    else if (key === "buyers") { setView("buyerHandoff"); }
    else if (key === "vendorMgmt") { setView("vendorMgmt"); }
    else if (key === "pim") { setView("pim"); }
    else { showToast(`"${key}" — not in this prototype yet`); }
  };

  return (
    <div className="app">
      <Sidebar
        view={
          view === "vendor" || view === "vendorList" ? "vendors" :
          view === "items" || view === "itembatch" ? "items" :
          view === "pricing" ? "pricing" :
          view === "buyerHandoff" ? "buyers" :
          view === "vendorMgmt" ? "vendorMgmt" :
          view === "pim" ? "pim" :
          view
        }
        setView={navTo}
        counts={counts}
      />
      <main>
        <Topbar user={D.user} customer={D.customer}/>

        {view === "dashboard" && (
          <Dashboard
            vendors={vendors}
            onOpenVendor={openVendor}
            onNav={navTo}
          />
        )}

        {view === "vendorList" && (
          <VendorList
            vendors={vendors}
            onOpenVendor={openVendor}
            onBack={() => setView("dashboard")}
          />
        )}

        {view === "buyerHandoff" && (
          <BuyerHandoff
            handoffs={D.buyerHandoffs}
            buyers={D.buyers}
            onBack={() => setView("dashboard")}
          />
        )}

        {view === "vendorMgmt" && (
          <VendorMgmt
            vendors={vendors}
            onOpenVendor={openVendor}
            onBack={() => setView("dashboard")}
          />
        )}

        {view === "pim" && (
          <PIM
            items={items}
            onOpenItem={openItem}
            onBack={() => setView("dashboard")}
          />
        )}

        {view === "vendor" && activeVendor && (
          <VendorReview
            vendor={activeVendor}
            onBack={() => { setView("vendorList"); setActiveVendorId(null); }}
            onApprove={approveVendor}
            buyers={D.buyers}
          />
        )}

        {view === "items" && (
          <VendorSubmissions
            onBack={() => setView("dashboard")}
            onCountChange={setItemCount}
            mockBatches={allBatches}
            onOpenBatch={openBatch}
          />
        )}

        {view === "pricing" && (
          <PricingAlerts onBack={() => setView("dashboard")} />
        )}

        {view === "itembatch" && (
          <ItemQueue
            batch={activeBatch}
            items={items}
            onOpenItem={openItem}
            onBack={() => { setView("items"); setActiveBatchId(null); }}
            onApproveSelected={approveItems}
            onRejectSelected={rejectItems}
            onAssignSelected={openAssign}
          />
        )}

        {assignIds && (
          <AssignDialog
            items={items.filter(i => assignIds.includes(i.id))}
            vendor={activeBatch?.vendor}
            buyers={D.buyers}
            warehouses={D.warehouses}
            alternateVendors={D.alternateVendors}
            insights={D.divisionInsights}
            vendorMin={D.vendorMinimums["Halcyon Frozen Foods"]}
            onClose={closeAssign}
            onConfirm={confirmAssign}
          />
        )}

        {activeItem && (
          <ItemDetail
            item={activeItem}
            fieldGroups={D.itemFieldGroups}
            onClose={closeItem}
            onApprove={approveSingleItem}
            onReject={rejectSingleItem}
          />
        )}

        <Toast msg={toast}/>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
