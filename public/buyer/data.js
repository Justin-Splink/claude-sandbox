/* ============================================================
   Buyer Platform — Mock Data  (window.DATA)
   Convenience-store wholesale distribution. Realistic-ish.
   ============================================================ */
(function () {
  const WAREHOUSES = [
    { id: "DFW", code: "Division 1", short: "D1" },
    { id: "ATL", code: "Division 2", short: "D2" },
    { id: "CMH", code: "Division 3", short: "D3" },
    { id: "PHX", code: "Division 4", short: "D4" },
  ];

  // Manufacturers / primary vendors
  const VENDORS = {
    redbull:  { id:"redbull",  name:"Red Bull North America", short:"RB", color:"#0A2C6E", lead:5,
      minType:"truckload", minPallets:26, minDollar:42000, terms:"Net 30", rep:"K. Alvarez",
      secondary:[{ id:"dot", name:"DOT Foods", costAdj:+0.038, lead:3, minDollar:5000 }] },
    mars:     { id:"mars",     name:"Mars Wrigley", short:"MW", color:"#0000A0", lead:7,
      minType:"dollar", minDollar:18000, terms:"Net 45", rep:"T. Boone",
      secondary:[{ id:"eby", name:"Eby-Brown Redistribution", costAdj:+0.052, lead:2, minDollar:3500 }] },
    frito:    { id:"frito",    name:"Frito-Lay (PepsiCo)", short:"FL", color:"#E32934", lead:4,
      minType:"truckload", minPallets:24, minDollar:36000, terms:"Net 30", rep:"D. Singh",
      secondary:[{ id:"dot", name:"DOT Foods", costAdj:+0.044, lead:3, minDollar:6000 }] },
    hershey:  { id:"hershey",  name:"The Hershey Company", short:"HS", color:"#7B3F00", lead:6,
      minType:"dollar", minDollar:15000, terms:"Net 30", rep:"M. Cole",
      secondary:[{ id:"eby", name:"Eby-Brown Redistribution", costAdj:+0.049, lead:2, minDollar:3500 }] },
    monster:  { id:"monster",  name:"Monster Energy Co.", short:"MN", color:"#0F0F0F", lead:6,
      minType:"truckload", minPallets:22, minDollar:33000, terms:"Net 30", rep:"R. Pham",
      secondary:[{ id:"dot", name:"DOT Foods", costAdj:+0.041, lead:3, minDollar:5000 }] },
    altria:   { id:"altria",   name:"Altria / Philip Morris USA", short:"PM", color:"#003478", lead:3,
      minType:"dollar", minDollar:25000, terms:"Net 15", rep:"S. Ford",
      secondary:[] },
    conagra:  { id:"conagra",  name:"Conagra Brands", short:"CG", color:"#C8102E", lead:8,
      minType:"dollar", minDollar:12000, terms:"Net 45", rep:"L. Webb",
      secondary:[{ id:"dot", name:"DOT Foods", costAdj:+0.057, lead:4, minDollar:4000 }] },
    kdp:      { id:"kdp",      name:"Keurig Dr Pepper", short:"DP", color:"#9E1B32", lead:5,
      minType:"truckload", minPallets:24, minDollar:30000, terms:"Net 30", rep:"A. Nunez",
      secondary:[{ id:"dot", name:"DOT Foods", costAdj:+0.046, lead:3, minDollar:5000 }] },
  };

  // products: per-warehouse onHand keyed by wh id.
  // tie = cases per layer, high = layers per pallet; casePerPallet = tie*high
  // pack: eaches per case
  // cost in $/case
  let _id = 0;
  function P(o){ o._id = "sku"+(++_id); return o; }

  const PRODUCTS = [
    // RED BULL
    P({ vendor:"redbull", name:"Red Bull Energy Drink 8.4oz", desc:"Single can · 24/case", cat:"Energy",
        upcEach:"9002490100070", upcCase:"19002490100077", pack:24, tie:18, high:8,
        lastCost:38.16, curCost:39.60, futureCost:41.40, futureDate:"2026-06-15",
        sell:53.76, on:{DFW:142,ATL:88,CMH:410,PHX:96}, dmd:{DFW:64,ATL:58,CMH:71,PHX:60},
        s7:{DFW:61,ATL:55,CMH:69,PHX:58}, s30:{DFW:262,ATL:240,CMH:301,PHX:251}, s90:{DFW:760,ATL:702,CMH:880,PHX:735},
        openPO:{DFW:0,ATL:0,CMH:120,PHX:0}, custOrd:{DFW:38,ATL:44,CMH:22,PHX:31} }),
    P({ vendor:"redbull", name:"Red Bull Sugarfree 8.4oz", desc:"Single can · 24/case", cat:"Energy",
        upcEach:"9002490205225", upcCase:"19002490205222", pack:24, tie:18, high:8,
        lastCost:38.16, curCost:39.60, futureCost:41.40, futureDate:"2026-06-15",
        sell:53.76, on:{DFW:96,ATL:120,CMH:188,PHX:71}, dmd:{DFW:31,ATL:34,CMH:40,PHX:29},
        s7:{DFW:29,ATL:33,CMH:38,PHX:27}, s30:{DFW:128,ATL:142,CMH:165,PHX:118}, s90:{DFW:372,ATL:410,CMH:480,PHX:340},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:18,ATL:20,CMH:14,PHX:12} }),
    P({ vendor:"redbull", name:"Red Bull 12oz Can", desc:"Single can · 24/case", cat:"Energy",
        upcEach:"9002490212247", upcCase:"19002490212244", pack:24, tie:14, high:7,
        lastCost:46.08, curCost:47.52, futureCost:49.68, futureDate:"2026-06-15",
        sell:64.32, on:{DFW:54,ATL:36,CMH:142,PHX:40}, dmd:{DFW:24,ATL:21,CMH:30,PHX:22},
        s7:{DFW:23,ATL:20,CMH:29,PHX:21}, s30:{DFW:98,ATL:86,CMH:121,PHX:90}, s90:{DFW:288,ATL:250,CMH:355,PHX:262},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:12,ATL:16,CMH:8,PHX:14} }),
    P({ vendor:"redbull", name:"Red Bull Watermelon 12oz", desc:"Edition · 24/case", cat:"Energy",
        upcEach:"9002490216870", upcCase:"19002490216877", pack:24, tie:14, high:7,
        lastCost:46.08, curCost:47.52, futureCost:49.68, futureDate:"2026-06-15",
        sell:64.32, on:{DFW:208,ATL:180,CMH:96,PHX:240}, dmd:{DFW:18,ATL:16,CMH:14,PHX:30},
        s7:{DFW:17,ATL:15,CMH:13,PHX:29}, s30:{DFW:74,ATL:66,CMH:58,PHX:122}, s90:{DFW:198,ATL:176,CMH:150,PHX:360},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:10,ATL:8,CMH:6,PHX:18} }),

    // MARS WRIGLEY
    P({ vendor:"mars", name:"Snickers King Size", desc:"3.29oz · 24/case", cat:"Candy",
        upcEach:"040000004844", upcCase:"10040000004841", pack:24, tie:20, high:10,
        lastCost:27.84, curCost:28.56, futureCost:null, futureDate:null,
        sell:40.56, on:{DFW:88,ATL:64,CMH:120,PHX:52}, dmd:{DFW:42,ATL:38,CMH:36,PHX:31},
        s7:{DFW:40,ATL:36,CMH:34,PHX:30}, s30:{DFW:172,ATL:158,CMH:148,PHX:128}, s90:{DFW:500,ATL:460,CMH:430,PHX:372},
        openPO:{DFW:48,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:22,ATL:18,CMH:16,PHX:14} }),
    P({ vendor:"mars", name:"Skittles Original", desc:"2.17oz · 36/case", cat:"Candy",
        upcEach:"022000119568", upcCase:"10022000119565", pack:36, tie:24, high:9,
        lastCost:31.32, curCost:31.32, futureCost:33.84, futureDate:"2026-06-09",
        sell:46.08, on:{DFW:64,ATL:48,CMH:96,PHX:38}, dmd:{DFW:33,ATL:30,CMH:28,PHX:24},
        s7:{DFW:31,ATL:29,CMH:27,PHX:23}, s30:{DFW:136,ATL:124,CMH:116,PHX:100}, s90:{DFW:392,ATL:360,CMH:338,PHX:290},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:16,ATL:14,CMH:12,PHX:10} }),
    P({ vendor:"mars", name:"M&M's Peanut Share Size", desc:"3.27oz · 24/case", cat:"Candy",
        upcEach:"040000515500", upcCase:"10040000515507", pack:24, tie:20, high:10,
        lastCost:29.04, curCost:29.76, futureCost:null, futureDate:null,
        sell:43.20, on:{DFW:120,ATL:92,CMH:140,PHX:74}, dmd:{DFW:28,ATL:25,CMH:24,PHX:20},
        s7:{DFW:27,ATL:24,CMH:23,PHX:19}, s30:{DFW:116,ATL:104,CMH:98,PHX:84}, s90:{DFW:338,ATL:300,CMH:286,PHX:244},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:14,ATL:12,CMH:11,PHX:9} }),
    P({ vendor:"mars", name:"Extra Spearmint Gum 15ct", desc:"15-stick · 10/case", cat:"Gum",
        upcEach:"022000122214", upcCase:"10022000122211", pack:10, tie:30, high:12,
        lastCost:18.90, curCost:18.90, futureCost:20.10, futureDate:"2026-06-09",
        sell:27.90, on:{DFW:46,ATL:38,CMH:72,PHX:30}, dmd:{DFW:12,ATL:11,CMH:10,PHX:9},
        s7:{DFW:11,ATL:10,CMH:9,PHX:8}, s30:{DFW:50,ATL:46,CMH:42,PHX:38}, s90:{DFW:146,ATL:132,CMH:122,PHX:110},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:6,ATL:5,CMH:5,PHX:4} }),

    // FRITO-LAY
    P({ vendor:"frito", name:"Doritos Nacho Cheese 2.75oz", desc:"LSS bag · 64/case", cat:"Salty Snacks",
        upcEach:"028400090728", upcCase:"10028400090725", pack:64, tie:8, high:6,
        lastCost:54.40, curCost:56.32, futureCost:58.24, futureDate:"2026-06-01",
        sell:81.92, on:{DFW:62,ATL:40,CMH:90,PHX:34}, dmd:{DFW:30,ATL:28,CMH:26,PHX:22},
        s7:{DFW:29,ATL:27,CMH:25,PHX:21}, s30:{DFW:124,ATL:114,CMH:106,PHX:92}, s90:{DFW:360,ATL:330,CMH:308,PHX:266},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:14,ATL:13,CMH:11,PHX:9} }),
    P({ vendor:"frito", name:"Takis Fuego 4oz", desc:"Roller bag · 46/case", cat:"Salty Snacks",
        upcEach:"757528031152", upcCase:"10757528031159", pack:46, tie:9, high:6,
        lastCost:51.06, curCost:52.90, futureCost:54.74, futureDate:"2026-06-01",
        sell:78.20, on:{DFW:28,ATL:18,CMH:54,PHX:14}, dmd:{DFW:34,ATL:31,CMH:29,PHX:26},
        s7:{DFW:33,ATL:30,CMH:28,PHX:25}, s30:{DFW:142,ATL:128,CMH:118,PHX:106}, s90:{DFW:410,ATL:372,CMH:344,PHX:308},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:18,ATL:16,CMH:14,PHX:13} }),
    P({ vendor:"frito", name:"Cheetos Flamin' Hot 3.25oz", desc:"LSS bag · 44/case", cat:"Salty Snacks",
        upcEach:"028400433303", upcCase:"10028400433300", pack:44, tie:9, high:6,
        lastCost:46.20, curCost:47.96, futureCost:49.72, futureDate:"2026-06-01",
        sell:72.16, on:{DFW:90,ATL:70,CMH:130,PHX:56}, dmd:{DFW:26,ATL:24,CMH:22,PHX:19},
        s7:{DFW:25,ATL:23,CMH:21,PHX:18}, s30:{DFW:108,ATL:98,CMH:92,PHX:80}, s90:{DFW:312,ATL:284,CMH:266,PHX:230},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:12,ATL:11,CMH:10,PHX:8} }),

    // HERSHEY
    P({ vendor:"hershey", name:"Reese's PB Cups King Size", desc:"2.8oz · 24/case", cat:"Candy",
        upcEach:"034000002405", upcCase:"10034000002402", pack:24, tie:20, high:10,
        lastCost:26.88, curCost:27.60, futureCost:null, futureDate:null,
        sell:39.84, on:{DFW:58,ATL:42,CMH:96,PHX:34}, dmd:{DFW:38,ATL:35,CMH:33,PHX:28},
        s7:{DFW:36,ATL:33,CMH:31,PHX:27}, s30:{DFW:156,ATL:142,CMH:134,PHX:116}, s90:{DFW:452,ATL:412,CMH:388,PHX:336},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:20,ATL:18,CMH:15,PHX:13} }),
    P({ vendor:"hershey", name:"Ice Breakers Mints Wintergreen", desc:"1.5oz · 8/case", cat:"Mints",
        upcEach:"034000130108", upcCase:"10034000130105", pack:8, tie:28, high:11,
        lastCost:21.44, curCost:21.44, futureCost:null, futureDate:null,
        sell:31.52, on:{DFW:72,ATL:58,CMH:110,PHX:44}, dmd:{DFW:10,ATL:9,CMH:8,PHX:7},
        s7:{DFW:9,ATL:9,CMH:8,PHX:7}, s30:{DFW:42,ATL:38,CMH:35,PHX:30}, s90:{DFW:122,ATL:110,CMH:102,PHX:88},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:5,ATL:4,CMH:4,PHX:3} }),

    // MONSTER
    P({ vendor:"monster", name:"Monster Energy 16oz", desc:"Single can · 24/case", cat:"Energy",
        upcEach:"070847811169", upcCase:"10070847811166", pack:24, tie:13, high:7,
        lastCost:34.32, curCost:35.28, futureCost:null, futureDate:null,
        sell:49.20, on:{DFW:96,ATL:120,CMH:44,PHX:412}, dmd:{DFW:40,ATL:42,CMH:38,PHX:34},
        s7:{DFW:38,ATL:40,CMH:36,PHX:33}, s30:{DFW:164,ATL:172,CMH:156,PHX:140}, s90:{DFW:476,ATL:500,CMH:452,PHX:408},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:18,ATL:20,CMH:17,PHX:15} }),
    P({ vendor:"monster", name:"Monster Ultra Zero 16oz", desc:"Single can · 24/case", cat:"Energy",
        upcEach:"070847021094", upcCase:"10070847021091", pack:24, tie:13, high:7,
        lastCost:34.32, curCost:35.28, futureCost:null, futureDate:null,
        sell:49.20, on:{DFW:130,ATL:88,CMH:60,PHX:180}, dmd:{DFW:30,ATL:28,CMH:26,PHX:32},
        s7:{DFW:29,ATL:27,CMH:25,PHX:31}, s30:{DFW:124,ATL:114,CMH:106,PHX:134}, s90:{DFW:360,ATL:330,CMH:308,PHX:392},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:14,ATL:12,CMH:11,PHX:16} }),

    // ALTRIA (tobacco)
    P({ vendor:"altria", name:"Marlboro Gold King Carton", desc:"10 packs/carton · 12/case", cat:"Cigarettes",
        upcEach:"028200005243", upcCase:"10028200005240", pack:12, tie:16, high:9,
        lastCost:98.40, curCost:101.28, futureCost:104.16, futureDate:"2026-06-20",
        sell:118.80, on:{DFW:64,ATL:52,CMH:88,PHX:40}, dmd:{DFW:28,ATL:26,CMH:30,PHX:22},
        s7:{DFW:27,ATL:25,CMH:29,PHX:21}, s30:{DFW:116,ATL:108,CMH:124,PHX:92}, s90:{DFW:338,ATL:312,CMH:360,PHX:266},
        openPO:{DFW:0,ATL:0,CMH:36,PHX:0}, custOrd:{DFW:16,ATL:14,CMH:18,PHX:11} }),
    P({ vendor:"altria", name:"Marlboro Red King Carton", desc:"10 packs/carton · 12/case", cat:"Cigarettes",
        upcEach:"028200001146", upcCase:"10028200001143", pack:12, tie:16, high:9,
        lastCost:98.40, curCost:101.28, futureCost:104.16, futureDate:"2026-06-20",
        sell:118.80, on:{DFW:88,ATL:70,CMH:120,PHX:56}, dmd:{DFW:32,ATL:30,CMH:34,PHX:26},
        s7:{DFW:31,ATL:29,CMH:33,PHX:25}, s30:{DFW:132,ATL:124,CMH:140,PHX:108}, s90:{DFW:384,ATL:360,CMH:408,PHX:312},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:18,ATL:16,CMH:20,PHX:13} }),

    // CONAGRA
    P({ vendor:"conagra", name:"Slim Jim Giant 0.97oz", desc:"Meat stick · 24/case", cat:"Meat Snacks",
        upcEach:"026200002088", upcCase:"10026200002085", pack:24, tie:22, high:11,
        lastCost:16.56, curCost:17.04, futureCost:null, futureDate:null,
        sell:25.20, on:{DFW:110,ATL:84,CMH:150,PHX:66}, dmd:{DFW:22,ATL:20,CMH:19,PHX:16},
        s7:{DFW:21,ATL:19,CMH:18,PHX:15}, s30:{DFW:92,ATL:84,CMH:78,PHX:68}, s90:{DFW:266,ATL:242,CMH:226,PHX:196},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:11,ATL:10,CMH:9,PHX:7} }),

    // KEURIG DR PEPPER
    P({ vendor:"kdp", name:"Dr Pepper 20oz", desc:"Single bottle · 24/case", cat:"CSD",
        upcEach:"078000082401", upcCase:"10078000082408", pack:24, tie:12, high:6,
        lastCost:24.96, curCost:25.68, futureCost:null, futureDate:null,
        sell:38.16, on:{DFW:140,ATL:108,CMH:60,PHX:92}, dmd:{DFW:36,ATL:33,CMH:31,PHX:28},
        s7:{DFW:34,ATL:32,CMH:30,PHX:27}, s30:{DFW:148,ATL:136,CMH:126,PHX:114}, s90:{DFW:430,ATL:392,CMH:366,PHX:330},
        openPO:{DFW:0,ATL:0,CMH:0,PHX:0}, custOrd:{DFW:16,ATL:15,CMH:13,PHX:12} }),
  ];

  // ----- Demand-impacting events -----
  const EVENTS = [
    { type:"new-store", title:"42 Circle K stores onboarding — TX & OK", date:"2026-06-09",
      wh:["DFW"], impact:"+9% forecast demand", impactDir:"up", sev:"high",
      note:"New retail accounts go live; energy, salty snacks, cigarettes weighted heaviest." },
    { type:"trade-show", title:"NACS Show — Las Vegas", date:"2026-10-07",
      wh:["PHX","DFW"], impact:"New item intros", impactDir:"info", sev:"med",
      note:"Plan promo allowances & forward buys ahead of fall reset." },
    { type:"weather", title:"Southwest heat advisory — sustained 105°F+", date:"2026-06-02",
      wh:["PHX","DFW"], impact:"+14% beverages & water", impactDir:"up", sev:"high",
      note:"Energy drinks, sports drinks and bottled water lift expected through mid-June." },
    { type:"season", title:"Memorial Day → summer pull-through", date:"2026-05-25",
      wh:["DFW","ATL","CMH","PHX"], impact:"+11% single-serve bev", impactDir:"up", sev:"med",
      note:"Single-serve beverage and snack velocity rising network-wide." },
    { type:"reset", title:"7-Eleven Q3 candy planogram reset", date:"2026-07-01",
      wh:["ATL","CMH"], impact:"Mix shift — king-size candy", impactDir:"info", sev:"low",
      note:"King-size facings expand; standard bars reduce." },
  ];

  // ----- Announced price changes (cost increases from vendors) -----
  const PRICE_CHANGES = [
    { vendor:"frito", effDate:"2026-06-01", pct:+3.5, items:3, note:"Across salty snacks portfolio. Corn & oil pass-through.", purchasedThrough:false },
    { vendor:"mars", effDate:"2026-06-09", pct:+8.0, items:2, note:"Skittles & Extra gum. Sugar + packaging.", purchasedThrough:false },
    { vendor:"redbull", effDate:"2026-06-15", pct:+4.5, items:4, note:"Full can portfolio list-cost increase.", purchasedThrough:false },
    { vendor:"altria", effDate:"2026-06-20", pct:+2.9, items:2, note:"List price + federal not included.", purchasedThrough:false },
  ];

  // ----- All purchase orders (drafts → received) -----
  const ALL_POS = [
    // ---- Drafts in progress ----
    { id:"PO-48218", vendor:"redbull", wh:"DFW", lines:4, cases:24, value:1056, status:"Draft", placed:"2026-05-30", updated:"2026-05-30", owner:"John S.", note:"Auto-fill from suggestion · below truckload" },
    { id:"PO-48217", vendor:"hershey", wh:"CMH", lines:6, cases:96, value:2614, status:"Draft", placed:"2026-05-29", updated:"2026-05-30", owner:"John S." },
    { id:"PO-48216", vendor:"mars", wh:"ATL", lines:3, cases:72, value:2070, status:"Draft", placed:"2026-05-28", updated:"2026-05-29", owner:"M. Park" },

    // ---- Open / in-flight ----
    { id:"PO-48201", vendor:"redbull", wh:"CMH", lines:5, cases:120, value:4752, status:"In transit", placed:"2026-05-28", eta:"2026-06-02", owner:"John S." },
    { id:"PO-48198", vendor:"mars", wh:"DFW", lines:3, cases:48, value:1370, status:"Confirmed", placed:"2026-05-27", eta:"2026-06-04", owner:"John S." },
    { id:"PO-48190", vendor:"altria", wh:"CMH", lines:2, cases:36, value:3646, status:"In transit", placed:"2026-05-26", eta:"2026-06-01", owner:"S. Patel" },
    { id:"PO-48175", vendor:"frito", wh:"ATL", lines:11, cases:220, value:12390, status:"Submitted", placed:"2026-05-29", eta:"2026-06-05", owner:"John S." },
    { id:"PO-48160", vendor:"monster", wh:"PHX", lines:4, cases:180, value:6350, status:"Receiving", placed:"2026-05-24", eta:"2026-05-31", owner:"John S." },

    // ---- Recent history ----
    { id:"PO-48142", vendor:"hershey", wh:"ATL", lines:8, cases:188, value:5184, status:"Received", placed:"2026-05-15", eta:"2026-05-22", received:"2026-05-21", owner:"John S." },
    { id:"PO-48128", vendor:"frito", wh:"DFW", lines:9, cases:264, value:14826, status:"Received", placed:"2026-05-11", eta:"2026-05-17", received:"2026-05-17", owner:"John S." },
    { id:"PO-48119", vendor:"kdp", wh:"PHX", lines:5, cases:96, value:2466, status:"Received", placed:"2026-05-09", eta:"2026-05-15", received:"2026-05-15", owner:"M. Park" },
    { id:"PO-48104", vendor:"redbull", wh:"DFW", lines:6, cases:480, value:19008, status:"Received", placed:"2026-05-04", eta:"2026-05-11", received:"2026-05-10", owner:"John S." },
    { id:"PO-48097", vendor:"monster", wh:"ATL", lines:4, cases:240, value:8467, status:"Received", placed:"2026-05-02", eta:"2026-05-09", received:"2026-05-09", owner:"S. Patel" },
    { id:"PO-48083", vendor:"conagra", wh:"CMH", lines:3, cases:108, value:1840, status:"Received", placed:"2026-04-28", eta:"2026-05-07", received:"2026-05-08", owner:"John S." },
    { id:"PO-48071", vendor:"altria", wh:"ATL", lines:2, cases:60, value:6077, status:"Received", placed:"2026-04-25", eta:"2026-04-30", received:"2026-04-29", owner:"S. Patel" },
    { id:"PO-48058", vendor:"mars", wh:"PHX", lines:7, cases:144, value:4108, status:"Received", placed:"2026-04-21", eta:"2026-04-29", received:"2026-04-30", owner:"John S." },

    // ---- Cancelled ----
    { id:"PO-48169", vendor:"conagra", wh:"PHX", lines:2, cases:48, value:818, status:"Cancelled", placed:"2026-05-22", cancelled:"2026-05-23", owner:"John S.", note:"Below vendor minimum — superseded by PO-48175" },
  ];

  // Open POs kept as a derived list (consumed by KPI strip + product in-transit math)
  const OPEN_POS = ALL_POS.filter((p) => ["Submitted","Confirmed","In transit","Receiving"].includes(p.status));

  // ----- Pending price changes (from email sync OR vendor portal) awaiting buyer review -----
  const PENDING_PRICE_CHANGES = [
    { id:"em-9412", vendor:"hershey", source:"email",
      fromName:"Marcus Cole", fromEmail:"mcole@hersheys.com",
      subject:"Hershey Q3 list-cost adjustment — effective July 1",
      received:"2026-05-30T08:14:00", confidence:96,
      pct:+5.2, effDate:"2026-07-01",
      attachments:["HSY_Q3_2026_Price_Schedule.pdf"],
      snippet:"Effective July 1, 2026, the following list costs will be adjusted. Please reference attached schedule for full SKU detail. Distribution allowances unchanged.",
      items:[
        { skuName:"Reese's PB Cups King Size 2.8oz", upc:"034000002405", fromCost:27.60, toCost:29.04 },
        { skuName:"Ice Breakers Mints Wintergreen 1.5oz", upc:"034000130108", fromCost:21.44, toCost:22.56 },
      ],
    },
    { id:"rec-2401", vendor:"altria", source:"recommendation",
      fromName:"Splink Pricing Intelligence",
      subject:"Customer price hasn't moved in 12 months — recommend +10%",
      received:"2026-05-30T07:30:00", confidence:87,
      pct:+10.0, effDate:"2026-06-15",
      attachments:[],
      snippet:"Customer sell price for these SKUs hasn't been updated in 12 months. Category sell pricing is up ~20% YoY. Raising 10% recaptures most of the margin gap while staying below the category band.",
      reasoning:[
        "12 months since last customer-price change",
        "Cigarette category sell prices up 20.4% YoY",
        "Vendor cost +5.7% over same period — margin compressed 4.2 pts",
        "Customer's current price sits in the bottom quartile of the category",
      ],
      items:[
        { skuName:"Marlboro Black Menthol King Carton", upc:"028200145017", fromCost:114.00, toCost:125.40 },
        { skuName:"Marlboro Smooth King Carton",         upc:"028200145024", fromCost:114.00, toCost:125.40 },
      ],
    },
    { id:"rec-2402", vendor:"frito", source:"recommendation",
      fromName:"Splink Pricing Intelligence",
      subject:"Recommend 4% decrease — higher margin than category, losing share to competitor",
      received:"2026-05-30T07:10:00", confidence:82,
      pct:-4.0, effDate:"2026-06-15",
      attachments:[],
      snippet:"Higher margin than other items in this category, but unit sales are declining. Likely losing to a lower-priced competitor in the same lane. A modest 4% reduction should re-stimulate velocity without eroding the margin envelope.",
      reasoning:[
        "Customer gross margin sits 38% — top quartile for the category",
        "Unit sales down 17% over the last 8 weeks (vs +3% category)",
        "Competitor SKU priced 6.4% lower at the rack",
        "Modeled lift at −4%: +21% unit velocity, +9% gross profit dollars",
      ],
      items:[
        { skuName:"Doritos Nacho Cheese 2.75oz", upc:"028400090728", fromCost:62.40, toCost:59.90 },
      ],
    },
    { id:"rec-2403", vendor:"monster", source:"recommendation",
      fromName:"Splink Pricing Intelligence",
      subject:"Price elasticity notice — units down 12% since last increase",
      received:"2026-05-30T06:55:00", confidence:89,
      pct:-3.5, effDate:"2026-06-15",
      attachments:[],
      snippet:"You raised price on this SKU 60 days ago. Unit sales have dropped 12% since the change while the rest of the category is flat. Elasticity is sharper than modeled — recommend rolling back ~3.5% to restore velocity.",
      reasoning:[
        "Last customer-price change: 60 days ago (+5.8%)",
        "Units down 12% vs prior 8-week baseline (category flat)",
        "Implied elasticity −2.1× vs −0.9× model expectation",
        "Margin headroom: dropping 3.5% keeps GM above category average",
        "Modeled recovery: ~75% of lost units within 4 weeks",
      ],
      items:[
        { skuName:"Monster Energy 16oz", upc:"070847811169", fromCost:37.32, toCost:36.02 },
      ],
    },
    { id:"pt-2207", vendor:"altria", source:"portal",
      portalName:"Altria Trade Partner Portal", portalRef:"NPC-2026-Q3-0488",
      fromName:"Posted by Altria · Trade Operations",
      subject:"Marlboro list-price update — Q3 2026 schedule",
      received:"2026-05-30T07:02:00", confidence:99,
      pct:+2.9, effDate:"2026-06-20",
      attachments:["PM-USA_Q3_Schedule.pdf"],
      snippet:"Per posted vendor notice. Federal excise unchanged. Full SKU schedule available for download via the partner portal.",
      items:[
        { skuName:"Marlboro Gold King Carton", upc:"028200005243", fromCost:101.28, toCost:104.16 },
        { skuName:"Marlboro Red King Carton", upc:"028200001146", fromCost:101.28, toCost:104.16 },
      ],
    },
    { id:"em-9408", vendor:"frito", source:"email",
      fromName:"Diego Singh", fromEmail:"diego.singh@fritolay.com",
      subject:"FLNA — Updated price file (PFCC + corn pass-through)",
      received:"2026-05-29T16:42:00", confidence:91,
      pct:+1.8, effDate:"2026-06-22",
      attachments:["FLNA_PRICE_FILE_062226.xlsx"],
      snippet:"Per our PFCC clause, an additional cost adjustment will take effect 6/22 reflecting Q2 corn and oil benchmarks. Existing 6/1 increase remains in place.",
      items:[
        { skuName:"Doritos Nacho Cheese 2.75oz", upc:"028400090728", fromCost:56.32, toCost:57.34 },
        { skuName:"Takis Fuego 4oz",            upc:"757528031152", fromCost:52.90, toCost:53.85 },
        { skuName:"Cheetos Flamin' Hot 3.25oz", upc:"028400433303", fromCost:47.96, toCost:48.82 },
      ],
    },
    { id:"pt-2199", vendor:"monster", source:"portal",
      portalName:"Monster Beverage Distributor Portal", portalRef:"MEC-PC-26071501",
      fromName:"Posted by Monster Beverage · Distributor Ops",
      subject:"MEC — 2026 mid-year list price update",
      received:"2026-05-28T11:05:00", confidence:99,
      pct:+3.0, effDate:"2026-07-15",
      attachments:["MEC_Mid_Year_2026.pdf"],
      snippet:"Posted to distributor portal. Energy 16oz portfolio impacted. Promotional pricing windows preserved through Labor Day.",
      items:[
        { skuName:"Monster Energy 16oz",      upc:"070847811169", fromCost:35.28, toCost:36.34 },
        { skuName:"Monster Ultra Zero 16oz", upc:"070847021094", fromCost:35.28, toCost:36.34 },
      ],
    },
    { id:"em-9396", vendor:"kdp", source:"email",
      fromName:"Andre Nunez", fromEmail:"andre.nunez@keurigdrpepper.com",
      subject:"KDP CSD list-cost update — needs your sign-off",
      received:"2026-05-27T09:32:00", confidence:74,
      pct:+2.4, effDate:"2026-06-30",
      attachments:[],
      snippet:"Below please find the updated case cost for Dr Pepper 20oz multipacks. Reach out with questions — happy to walk through the Q3 plan.",
      items:[
        { skuName:"Dr Pepper 20oz", upc:"078000082401", fromCost:25.68, toCost:26.30 },
      ],
    },
  ];

  // Helpers ----------------------------------------------------
  function whSum(map, whFilter) {
    if (whFilter === "ALL") return Object.values(map).reduce((a,b)=>a+b,0);
    return map[whFilter] || 0;
  }
  function vendorOf(id){ return VENDORS[id]; }

  // days of supply for a product at warehouse scope
  function dos(p, wh) {
    const on = whSum(p.on, wh);
    const intransit = whSum(p.openPO, wh);
    const weekly = whSum(p.dmd, wh);
    if (weekly <= 0) return 999;
    return Math.round(((on + intransit) / weekly) * 7);
  }
  function available(p, wh){ return whSum(p.on, wh) - whSum(p.custOrd, wh); }
  function casesPerPallet(p){ return p.tie * p.high; }

  // ----- Redistributors (secondary vendors) modeled as their own catalog -----
  // A redistributor carries the union of products from every manufacturer that
  // lists it as a secondary source, at a marked-up cost and a $-based minimum.
  const REDIS_META = {
    dot:    { short:"DOT", color:"#E4002B", terms:"Net 21", rep:"DOT Foods desk" },
    eby:    { short:"EB", color:"#5A3FA0", terms:"Net 21", rep:"Eby-Brown desk" },
  };
  const REDISTRIBUTORS = {};
  const REDIS_PRODUCTS = {};
  Object.values(VENDORS).forEach((v) => {
    v.secondary.forEach((s) => {
      if (!REDISTRIBUTORS[s.id]) {
        const m = REDIS_META[s.id] || { short:s.name.slice(0,2).toUpperCase(), color:"#5B6470", terms:"Net 21", rep:"Redistribution desk" };
        REDISTRIBUTORS[s.id] = {
          id:s.id, name:s.name, short:m.short, color:m.color,
          lead:s.lead, minType:"dollar", minDollar:s.minDollar, minPallets:0,
          terms:m.terms, rep:m.rep, secondary:[], isRedistributor:true, carries:[],
        };
        REDIS_PRODUCTS[s.id] = [];
      }
      if (!REDISTRIBUTORS[s.id].carries.includes(v.id)) REDISTRIBUTORS[s.id].carries.push(v.id);
      PRODUCTS.filter((p) => p.vendor === v.id).forEach((p) => {
        REDIS_PRODUCTS[s.id].push(Object.assign({}, p, {
          _id: s.id + "::" + p._id,
          vendor: s.id,
          primaryVendor: v.id,
          primarySku: p._id,
          viaCostAdj: s.costAdj,
          lastCost: +(p.lastCost * (1 + s.costAdj)).toFixed(2),
          curCost:  +(p.curCost  * (1 + s.costAdj)).toFixed(2),
          futureCost: p.futureCost ? +(p.futureCost * (1 + s.costAdj)).toFixed(2) : null,
        }));
      });
    });
  });

  function vendorById(id){ return VENDORS[id] || REDISTRIBUTORS[id] || null; }
  function productsForVendor(id){ return REDIS_PRODUCTS[id] ? REDIS_PRODUCTS[id] : PRODUCTS.filter((p) => p.vendor === id); }

  // suggested rebuy cases: target 21 days of supply, net of on-hand + in-transit - committed
  function suggestedCases(p, wh) {
    const weekly = whSum(p.dmd, wh);
    const target = Math.ceil(weekly * 3); // 21 days
    const position = whSum(p.on, wh) + whSum(p.openPO, wh) - whSum(p.custOrd, wh);
    let need = target - position;
    if (need <= 0) return 0;
    // round up to nearest layer (tie)
    const layer = p.tie;
    return Math.ceil(need / layer) * layer;
  }

  window.DATA = {
    WAREHOUSES, VENDORS, PRODUCTS, EVENTS, PRICE_CHANGES, PENDING_PRICE_CHANGES, OPEN_POS, ALL_POS, REDISTRIBUTORS, REDIS_PRODUCTS,
    fn: { whSum, vendorOf, dos, available, casesPerPallet, suggestedCases, vendorById, productsForVendor }
  };
})();
