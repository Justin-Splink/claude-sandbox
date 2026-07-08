/* App shell + routing + tweaks → mounts into #root */
(function () {
  const { useState, useEffect } = React;
  const Icon = window.Icon;

  const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "accent": "#16A34A",
    "density": "regular",
    "fontSize": 14
  }/*EDITMODE-END*/;

  const ACCENTS = ["#16A34A", "#0E7C66", "#5B3FD6", "#C2410C", "#1F2937"];

  const TITLES = {
    home: "Command Center", po: "Purchase Orders", price: "Pricing Alerts",
    transfer: "Transfers", catalog: "Buying Analysis", analytics: "Margin & Analytics",
  };

  function App() {
    const [t, setTweak] = window.useTweaks(TWEAK_DEFAULTS);
    const [view, setView] = useState("home");
    const [wh, setWh] = useState("ALL");
    const [vendorId, setVendorId] = useState(null);
    const [poMode, setPoMode] = useState("list"); // list | pick | build
    const [cart, setCart] = useState({ vendorId: null, wh: "ALL", lines: {} });
    const [review, setReview] = useState(null);

    // apply tweaks
    useEffect(() => {
      const r = document.documentElement;
      r.style.setProperty("--accent", t.accent);
      r.style.setProperty("--fs", t.fontSize + "px");
      r.setAttribute("data-density", t.density);
    }, [t.accent, t.fontSize, t.density]);

    const today = new Date("2026-05-30T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

    // navigate to PO builder for a vendor, optionally seed a line
    const openVendor = (vid, seedLine) => {
      setVendorId(vid);
      setPoMode("build");
      if (seedLine) setCart({ vendorId: vid, wh, lines: seedLine });
      setView("po");
    };
    const onBuildDecision = (d) => {
      const seed = { [d.product._id]: d.cases };
      openVendor(d.product.vendor, seed);
    };
    const onForwardBuy = (vid) => {
      // seed with 6-week forward buys for items with a price change
      const seed = {};
      window.DATA.PRODUCTS.filter((p) => p.vendor === vid && p.futureCost).forEach((p) => {
        seed[p._id] = Math.ceil(window.DATA.fn.whSum(p.dmd, wh) * 6 / p.tie) * p.tie;
      });
      openVendor(vid, seed);
    };
    // Open a vendor's PO builder pre-seeded with the suggested rebuy for every
    // product that needs it — the suggested PO the Command Center / Buying
    // Analysis surfaces. The buyer reviews, adjusts, then generates the PO.
    const onBuildVendorPO = (vid) => {
      const seed = {};
      window.DATA.fn.productsForVendor(vid).forEach((p) => {
        const s = window.DATA.fn.suggestedCases(p, wh);
        if (s > 0) seed[p._id] = s;
      });
      openVendor(vid, seed);
    };
    const onReview = (vendor, lines, ms) => setReview({ vendor, lines, ms });

    const gotoPOList = () => { setView("po"); setVendorId(null); setPoMode("list"); };
    const gotoPOPicker = () => { setView("po"); setVendorId(null); setPoMode("pick"); };
    const resumeDraft = (po) => openVendor(po.vendor);

    let screen;
    if (view === "home") screen = <window.CommandCenter wh={wh} onBuildVendor={onBuildVendorPO} onOpenTransfer={() => setView("transfer")} />;
    else if (view === "po") {
      if (poMode === "build" && vendorId) {
        screen = <window.POBuilder wh={wh} vendorId={vendorId} cart={cart} setCart={setCart} onChangeVendor={gotoPOList} onReview={onReview} onGoToVendor={openVendor} />;
      } else if (poMode === "pick") {
        screen = <window.VendorPicker onPick={(vid) => openVendor(vid)} onCancel={gotoPOList} />;
      } else {
        screen = <window.PORepository wh={wh} onNewPO={gotoPOPicker} onResumeDraft={resumeDraft} />;
      }
    }
    else if (view === "price") screen = <window.PriceChanges wh={wh} onForwardBuy={onForwardBuy} />;
    else if (view === "transfer") screen = <window.Transfers wh={wh} />;
    else if (view === "catalog") screen = <window.BuyingAnalysis wh={wh} onOpenVendorPO={onBuildVendorPO} />;
    else if (view === "analytics") screen = <window.Analytics wh={wh} />;

    return (
      <div className="app">
        <window.Sidebar view={view} setView={(v) => { setView(v); if (v === "po") { setVendorId(null); setPoMode("list"); } }} />
        <div className="main">
          <window.Topbar title={TITLES[view]} date={today} wh={wh} setWh={setWh} onPickVendor={(vid) => openVendor(vid)} />
          <div className="scroll">{screen}</div>
        </div>

        {review && (
          <window.ReviewModal
            vendor={review.vendor} lines={review.lines} ms={review.ms} wh={cart.wh}
            onApply={({ lines }) => { setCart({ vendorId: review.vendor.id, wh: cart.wh, lines }); setReview({ ...review, lines, ms: window.minStatus(review.vendor, lines, window.DATA.fn.productsForVendor(review.vendor.id)) }); }}
            onBuildViaSecondary={(sec, primaryVendor, curLines) => {
              const seed = {};
              Object.entries(curLines).forEach(([sku, qty]) => { seed[sec.id + "::" + sku] = qty; });
              setReview(null);
              openVendor(sec.id, seed);
            }}
            onClose={() => setReview(null)}
          />
        )}

        <window.TweaksPanel title="Tweaks">
          <window.TweakSection label="Brand" />
          <window.TweakColor label="Accent" value={t.accent} options={ACCENTS} onChange={(v) => setTweak("accent", v)} />
          <window.TweakSection label="Layout" />
          <window.TweakRadio label="Density" value={t.density} options={["compact", "regular", "comfy"]} onChange={(v) => setTweak("density", v)} />
          <window.TweakSlider label="Base font size" value={t.fontSize} min={12} max={16} step={1} unit="px" onChange={(v) => setTweak("fontSize", v)} />
        </window.TweaksPanel>
      </div>
    );
  }

  ReactDOM.createRoot(document.getElementById("root")).render(<App />);
})();
