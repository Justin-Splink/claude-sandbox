// Mock data for the Splink Category Manager prototype
window.APP_DATA = {
  user: { name: "Ryan Hughes", initials: "RH", role: "Category Manager · Center Store" },
  customer: { name: "Distributor 1", short: "D1", tier: "Enterprise" },

  // Vendor reviews waiting on the Category Manager
  vendorReviews: [
    {
      id: "V-2048",
      vendor: "Cascade Mountain Snacks",
      submitted: "Today · 9:42 AM",
      submittedBy: "AP Setup · Lauren Cho",
      category: "Salty Snacks",
      hq: "Bend, OR",
      stage: "CM Review",
      stageStep: 2, // out of 5
      sla: { label: "Due in 18h", level: "amber" },
      terms: { payment: "Net 30", freight: "Prepaid & Add", dating: "60 days", earlyPay: "2% / 10 Net 30" },
      swell: { guaranteed: true, allowance: "1.50% of net invoice" },
      broker: "Northbridge Sales Group",
      brokerOptional: false,
      divisions: ["Polep", "HLA"],
      activated: false,
      docs: [
        { name: "W-9 (signed 5/22)", type: "pdf", size: "186 KB" },
        { name: "COI — $2M GL", type: "pdf", size: "412 KB" },
        { name: "Master Terms — countersigned", type: "pdf", size: "1.1 MB" },
        { name: "Vendor profile sheet", type: "xls", size: "44 KB" }
      ],
      notes: "Brought in to fill gap in better-for-you salty. AP wants confirmation that swell is guaranteed before activation.",
      assumedItems: 84
    },
    {
      id: "V-2047",
      vendor: "Pinegrove Beverage Co.",
      submitted: "Today · 8:11 AM",
      submittedBy: "AP Setup · Marcus Vail",
      category: "Beverages — Sparkling",
      hq: "Portland, ME",
      stage: "CM Review",
      stageStep: 2,
      sla: { label: "Due in 1d 4h", level: "green" },
      terms: { payment: "Net 45", freight: "Collect", dating: "30 days", earlyPay: "—" },
      swell: { guaranteed: false, allowance: "0.75% (not guaranteed)" },
      broker: null,
      brokerOptional: true,
      divisions: ["Polep"],
      activated: false,
      docs: [
        { name: "W-9", type: "pdf", size: "168 KB" },
        { name: "COI", type: "pdf", size: "388 KB" }
      ],
      notes: "Direct-to-distributor; no broker.",
      assumedItems: 22
    },
    {
      id: "V-2045",
      vendor: "Old Quarry Bakery",
      submitted: "Yesterday · 4:51 PM",
      submittedBy: "AP Setup · Lauren Cho",
      category: "Bakery — Fresh",
      hq: "Chicago, IL",
      stage: "CM Review",
      stageStep: 2,
      sla: { label: "Overdue 4h", level: "rose" },
      terms: { payment: "Net 14", freight: "Prepaid", dating: "—", earlyPay: "—" },
      swell: { guaranteed: true, allowance: "3.00% of net invoice" },
      broker: "Heritage Bakery Brokers",
      brokerOptional: false,
      divisions: ["Colonial"],
      activated: false,
      docs: [
        { name: "W-9", type: "pdf", size: "204 KB" },
        { name: "COI", type: "pdf", size: "366 KB" },
        { name: "Terms (initials missing on p.4)", type: "pdf", size: "980 KB", warn: true }
      ],
      notes: "Returning vendor; terms re-negotiated for 2026.",
      assumedItems: 36
    },
    {
      id: "V-2042",
      vendor: "Sable Coffee Roasters",
      submitted: "May 30 · 2:18 PM",
      submittedBy: "AP Setup · Marcus Vail",
      category: "Coffee",
      hq: "Oakland, CA",
      stage: "Routed to AP",
      stageStep: 3,
      sla: { label: "Cleared", level: "green" },
      terms: { payment: "Net 30", freight: "Prepaid & Add", dating: "—", earlyPay: "1% / 15" },
      swell: { guaranteed: true, allowance: "1.25%" },
      broker: null,
      brokerOptional: true,
      divisions: ["Polep", "HLA"],
      activated: false,
      docs: [],
      notes: "",
      assumedItems: 18
    },
    {
      id: "V-2039",
      vendor: "Halcyon Frozen Foods",
      submitted: "May 28 · 11:02 AM",
      submittedBy: "AP Setup · Lauren Cho",
      category: "Frozen",
      hq: "Boise, ID",
      stage: "Activated",
      stageStep: 5,
      sla: { label: "Active", level: "green" },
      terms: { payment: "Net 30", freight: "Prepaid", dating: "60 days", earlyPay: "—" },
      swell: { guaranteed: true, allowance: "2.00%" },
      broker: "Coldline Reps",
      brokerOptional: false,
      divisions: ["Polep", "Allen"],
      activated: true,
      docs: [],
      notes: "",
      assumedItems: 51
    },

    // ---- Cold submissions (public web funnel) — carried over from the
    // Purchasing Executive intake. Unvetted; triage in bulk, most reject. ----
    { id: "V-C902", vendor: "Sunbeam CBD LLC", source: "cold", submitted: "Today · 11:02 AM", submittedBy: "Web funnel · self-submitted",
      category: "Wellness", hq: "Denver, CO", stage: "Cold submission", stageStep: 1, daysAged: 1,
      sla: { label: "Triage", level: "gray" }, terms: { payment: "—", freight: "—", dating: "—", earlyPay: "—" },
      swell: { guaranteed: false, allowance: "—" }, broker: null, brokerOptional: true, divisions: [], activated: false,
      docs: [], productHint: "CBD gummies, drinks", notes: "Cold web submission · CBD gummies, drinks. No W-9 or COI on file.", assumedItems: 0 },

    { id: "V-C901", vendor: "Northstar Energy Drinks Inc", source: "cold", submitted: "Today · 8:14 AM", submittedBy: "Web funnel · self-submitted",
      category: "Beverage", hq: "Austin, TX", stage: "Cold submission", stageStep: 1, daysAged: 1,
      sla: { label: "Triage", level: "gray" }, terms: { payment: "—", freight: "—", dating: "—", earlyPay: "—" },
      swell: { guaranteed: false, allowance: "—" }, broker: null, brokerOptional: true, divisions: [], activated: false,
      docs: [{ name: "W-9", type: "pdf", size: "—" }], productHint: "Functional energy line", notes: "Cold web submission · functional energy line. W-9 on file, COI missing.", assumedItems: 0 },

    { id: "V-C899", vendor: "Cratos Snacks USA", source: "cold", submitted: "Yesterday · 10:01 PM", submittedBy: "Web funnel · self-submitted",
      category: "Snacks", hq: "Chicago, IL", stage: "Cold submission", stageStep: 1, daysAged: 2,
      sla: { label: "Triage", level: "gray" }, terms: { payment: "—", freight: "—", dating: "—", earlyPay: "—" },
      swell: { guaranteed: false, allowance: "—" }, broker: null, brokerOptional: true, divisions: [], activated: false,
      docs: [], productHint: "Greek-style protein chips", notes: "Cold web submission · Greek-style protein chips. No compliance docs on file.", assumedItems: 0 },

    { id: "V-C895", vendor: "Apex Cleaning Solutions LLC", source: "cold", submitted: "May 22 · 3:32 PM", submittedBy: "Web funnel · self-submitted",
      category: "Operational", hq: "Phoenix, AZ", stage: "Cold submission", stageStep: 1, daysAged: 3,
      sla: { label: "Triage", level: "gray" }, terms: { payment: "—", freight: "—", dating: "—", earlyPay: "—" },
      swell: { guaranteed: false, allowance: "—" }, broker: null, brokerOptional: true, divisions: [], activated: false,
      docs: [{ name: "W-9", type: "pdf", size: "—" }, { name: "COI", type: "pdf", size: "—" }], productHint: "Janitorial service vendor (expense)", notes: "Cold web submission · janitorial service (expense vendor). W-9 and COI on file.", assumedItems: 0 },

    { id: "V-C887", vendor: "Bluefire Vapes Distribution", source: "cold", submitted: "May 21 · 10:08 AM", submittedBy: "Web funnel · self-submitted",
      category: "Tobacco", hq: "Tampa, FL", stage: "Cold submission", stageStep: 1, daysAged: 4,
      sla: { label: "Triage", level: "gray" }, terms: { payment: "—", freight: "—", dating: "—", earlyPay: "—" },
      swell: { guaranteed: false, allowance: "—" }, broker: null, brokerOptional: true, divisions: [], activated: false,
      docs: [], productHint: "Disposable vape, OTP", notes: "Cold web submission · disposable vape, OTP. No compliance docs on file.", assumedItems: 0 },

    { id: "V-C881", vendor: "Pinnacle Health Wellness Corp", source: "cold", submitted: "May 20 · 1:44 PM", submittedBy: "Web funnel · self-submitted",
      category: "Wellness", hq: "Salt Lake City, UT", stage: "Cold submission", stageStep: 1, daysAged: 5,
      sla: { label: "Triage", level: "gray" }, terms: { payment: "—", freight: "—", dating: "—", earlyPay: "—" },
      swell: { guaranteed: false, allowance: "—" }, broker: null, brokerOptional: true, divisions: [], activated: false,
      docs: [], productHint: "Vitamin shots, kratom-adjacent", notes: "Cold web submission · vitamin shots, kratom-adjacent. No compliance docs; category risk flag.", assumedItems: 0 },

    { id: "V-C877", vendor: "Mojave Spice Trading", source: "cold", submitted: "May 19 · 5:11 PM", submittedBy: "Web funnel · self-submitted",
      category: "Foodservice", hq: "Albuquerque, NM", stage: "Cold submission", stageStep: 1, daysAged: 6,
      sla: { label: "Triage", level: "gray" }, terms: { payment: "—", freight: "—", dating: "—", earlyPay: "—" },
      swell: { guaranteed: false, allowance: "—" }, broker: null, brokerOptional: true, divisions: [], activated: false,
      docs: [{ name: "W-9", type: "pdf", size: "—" }], productHint: "Hot-sauce variety pack", notes: "Cold web submission · hot-sauce variety pack. W-9 on file, COI missing.", assumedItems: 0 },

    { id: "V-C871", vendor: "Westridge Beverage Co", source: "cold", submitted: "May 18 · 8:55 AM", submittedBy: "Web funnel · self-submitted",
      category: "Beverage", hq: "Portland, OR", stage: "Cold submission", stageStep: 1, daysAged: 7,
      sla: { label: "Triage", level: "gray" }, terms: { payment: "—", freight: "—", dating: "—", earlyPay: "—" },
      swell: { guaranteed: false, allowance: "—" }, broker: null, brokerOptional: true, divisions: [], activated: false,
      docs: [], productHint: "RTD craft soda", notes: "Cold web submission · RTD craft soda. No compliance docs on file.", assumedItems: 0 },

    { id: "V-C863", vendor: "Hyperdrive Nutrition Labs", source: "cold", submitted: "May 15 · 12:00 PM", submittedBy: "Web funnel · self-submitted",
      category: "Wellness", hq: "Miami, FL", stage: "Cold submission", stageStep: 1, daysAged: 10,
      sla: { label: "Triage", level: "gray" }, terms: { payment: "—", freight: "—", dating: "—", earlyPay: "—" },
      swell: { guaranteed: false, allowance: "—" }, broker: null, brokerOptional: true, divisions: [], activated: false,
      docs: [], productHint: "Pre-workout shots", notes: "Cold web submission · pre-workout shots. No compliance docs on file.", assumedItems: 0 }
  ],

  // Item approval queue (sample — vendor V-2039 Halcyon is activated, items flowed in)
  itemBatches: [
    {
      id: "B-8821",
      vendor: "Halcyon Frozen Foods",
      vendorId: "V-2039",
      submitted: "Today · 11:08 AM",
      submittedBy: "Halcyon · Annika Wells",
      items: 24,
      pendingItems: 18,
      validationIssues: 3
    },
    {
      id: "B-8814",
      vendor: "Greenfield Organic",
      vendorId: "V-2031",
      submitted: "Yesterday · 3:44 PM",
      submittedBy: "Greenfield · Theo Park",
      items: 9,
      pendingItems: 9,
      validationIssues: 1
    },
    {
      id: "B-8802",
      vendor: "Bluepeak Dairy",
      vendorId: "V-2028",
      submitted: "May 30",
      submittedBy: "Bluepeak · Rosa Hadley",
      items: 41,
      pendingItems: 12,
      validationIssues: 0
    }
  ],

  // Items in batch B-8821
  items: [
    {
      id: "00811548002374",
      vendorSku: "HAL-FRZ-114",
      desc: "Halcyon Wild Blueberry Pierogi 12oz",
      brand: "Halcyon",
      pack: "12/12oz",
      caseCost: "$38.40",
      unitCost: "$3.20",
      tieHi: "10 × 7",
      cube: "0.94",
      validation: { score: 96, level: "green", missing: 0, flagged: 1 },
      hasSpec: true,
      hasPhotos: 3,
      division: ["Polep", "Allen"],
      status: "pending",
      knownCM: null
    },
    {
      id: "00811548002381",
      vendorSku: "HAL-FRZ-115",
      desc: "Halcyon Wild Blueberry Pierogi 24oz Family",
      brand: "Halcyon",
      pack: "6/24oz",
      caseCost: "$36.00",
      unitCost: "$6.00",
      tieHi: "8 × 6",
      cube: "1.12",
      validation: { score: 92, level: "green", missing: 1, flagged: 0 },
      hasSpec: true,
      hasPhotos: 2,
      division: ["Polep"],
      status: "pending"
    },
    {
      id: "00811548002398",
      vendorSku: "HAL-FRZ-220",
      desc: "Halcyon Heritage Beef Empanada 8ct",
      brand: "Halcyon",
      pack: "12/8ct",
      caseCost: "$54.96",
      unitCost: "$4.58",
      tieHi: "12 × 8",
      cube: "0.86",
      validation: { score: 78, level: "amber", missing: 4, flagged: 2 },
      hasSpec: true,
      hasPhotos: 4,
      division: ["Polep", "Allen"],
      status: "pending"
    },
    {
      id: "00811548002404",
      vendorSku: "HAL-FRZ-221",
      desc: "Halcyon Heritage Chicken Empanada 8ct",
      brand: "Halcyon",
      pack: "12/8ct",
      caseCost: "$54.96",
      unitCost: "$4.58",
      tieHi: "12 × 8",
      cube: "0.86",
      validation: { score: 78, level: "amber", missing: 4, flagged: 2 },
      hasSpec: true,
      hasPhotos: 4,
      division: ["Polep", "Allen"],
      status: "pending"
    },
    {
      id: "00811548002411",
      vendorSku: "HAL-FRZ-301",
      desc: "Halcyon Garden Veggie Spring Roll 16ct",
      brand: "Halcyon",
      pack: "8/16ct",
      caseCost: "$31.20",
      unitCost: "$3.90",
      tieHi: "14 × 8",
      cube: "0.71",
      validation: { score: 100, level: "green", missing: 0, flagged: 0 },
      hasSpec: true,
      hasPhotos: 5,
      division: ["Polep", "Allen"],
      status: "pending"
    },
    {
      id: "00811548002428",
      vendorSku: "HAL-FRZ-302",
      desc: "Halcyon Korean BBQ Spring Roll 16ct",
      brand: "Halcyon",
      pack: "8/16ct",
      caseCost: "$33.20",
      unitCost: "$4.15",
      tieHi: "14 × 8",
      cube: "0.71",
      validation: { score: 64, level: "rose", missing: 8, flagged: 3 },
      hasSpec: false,
      hasPhotos: 1,
      division: ["Polep"],
      status: "pending"
    },
    {
      id: "00811548002435",
      vendorSku: "HAL-FRZ-410",
      desc: "Halcyon Stone-Hearth Margherita Pizza 11\"",
      brand: "Halcyon",
      pack: "8/14oz",
      caseCost: "$42.40",
      unitCost: "$5.30",
      tieHi: "8 × 6",
      cube: "1.34",
      validation: { score: 88, level: "green", missing: 2, flagged: 1 },
      hasSpec: true,
      hasPhotos: 3,
      division: ["Polep", "Allen"],
      status: "pending"
    },
    {
      id: "00811548002442",
      vendorSku: "HAL-FRZ-411",
      desc: "Halcyon Stone-Hearth Mushroom & Truffle Pizza 11\"",
      brand: "Halcyon",
      pack: "8/14oz",
      caseCost: "$46.40",
      unitCost: "$5.80",
      tieHi: "8 × 6",
      cube: "1.34",
      validation: { score: 90, level: "green", missing: 1, flagged: 1 },
      hasSpec: true,
      hasPhotos: 3,
      division: ["Polep", "Allen"],
      status: "pending"
    },
    {
      id: "00811548002459",
      vendorSku: "HAL-FRZ-412",
      desc: "Halcyon Stone-Hearth Pepperoni Pizza 11\"",
      brand: "Halcyon",
      pack: "8/14oz",
      caseCost: "$42.40",
      unitCost: "$5.30",
      tieHi: "8 × 6",
      cube: "1.34",
      validation: { score: 100, level: "green", missing: 0, flagged: 0 },
      hasSpec: true,
      hasPhotos: 4,
      division: ["Polep", "Allen"],
      status: "pending"
    },
    {
      id: "00811548002466",
      vendorSku: "HAL-FRZ-510",
      desc: "Halcyon Brown Butter Croissant 4ct",
      brand: "Halcyon",
      pack: "12/4ct",
      caseCost: "$28.80",
      unitCost: "$2.40",
      tieHi: "14 × 9",
      cube: "0.62",
      validation: { score: 84, level: "amber", missing: 3, flagged: 0 },
      hasSpec: true,
      hasPhotos: 2,
      division: ["Polep", "Allen"],
      status: "pending"
    },
    {
      id: "00811548002473",
      vendorSku: "HAL-FRZ-511",
      desc: "Halcyon Almond Croissant 4ct",
      brand: "Halcyon",
      pack: "12/4ct",
      caseCost: "$31.20",
      unitCost: "$2.60",
      tieHi: "14 × 9",
      cube: "0.62",
      validation: { score: 100, level: "green", missing: 0, flagged: 0 },
      hasSpec: true,
      hasPhotos: 3,
      division: ["Polep", "Allen"],
      status: "pending"
    },
    {
      id: "00811548002480",
      vendorSku: "HAL-FRZ-512",
      desc: "Halcyon Pain au Chocolat 4ct",
      brand: "Halcyon",
      pack: "12/4ct",
      caseCost: "$31.20",
      unitCost: "$2.60",
      tieHi: "14 × 9",
      cube: "0.62",
      validation: { score: 96, level: "green", missing: 1, flagged: 0 },
      hasSpec: true,
      hasPhotos: 3,
      division: ["Polep", "Allen"],
      status: "pending"
    }
  ],

  // Activity feed for dashboard
  activity: [
    { who: "Lauren Cho", initials: "LC", what: "submitted Cascade Mountain Snacks for CM review.", when: "11 min ago", kind: "submit" },
    { who: "System", initials: "SY", what: "validated 24 items from Halcyon — 3 with warnings.", when: "1h ago", kind: "system" },
    { who: "You", initials: "RH", what: "approved 4 items from Bluepeak Dairy → routed to Midwest buyer.", when: "2h ago", kind: "approve" },
    { who: "Marcus Vail", initials: "MV", what: "submitted Pinegrove Beverage for CM review.", when: "3h ago", kind: "submit" },
    { who: "You", initials: "RH", what: "rejected Greenfield Organic item GFO-114 — bad case dim.", when: "Yesterday", kind: "reject" }
  ],

  // Items already approved by CM — awaiting buyer slotting in the warehouse
  buyerHandoffs: [
    {
      id: "00811548002411",
      vendorSku: "HAL-FRZ-301",
      desc: "Halcyon Garden Veggie Spring Roll 16ct",
      vendor: "Halcyon Frozen Foods",
      category: "Frozen — Appetizers",
      pack: "8/16ct",
      caseCost: "$31.20",
      tieHi: "14 × 8",
      cube: "0.71",
      tempZone: "Frozen",
      division: "Polep",
      buyer: "Priya Shankar",
      buyerInitials: "PS",
      approvedBy: "Ryan Hughes",
      approvedWhen: "Today · 10:24 AM",
      status: "awaiting-slot",
      slaLabel: "Due in 2d",
      slaLevel: "green",
      assignedSlot: null,
      forecastWeekly: 84
    },
    {
      id: "00811548002411",
      vendorSku: "HAL-FRZ-301",
      desc: "Halcyon Garden Veggie Spring Roll 16ct",
      vendor: "Halcyon Frozen Foods",
      category: "Frozen — Appetizers",
      pack: "8/16ct",
      caseCost: "$31.20",
      tieHi: "14 × 8",
      cube: "0.71",
      tempZone: "Frozen",
      division: "Allen",
      buyer: "Ben Kowalski",
      buyerInitials: "BK",
      approvedBy: "Ryan Hughes",
      approvedWhen: "Today · 10:24 AM",
      status: "awaiting-slot",
      slaLabel: "Due in 2d",
      slaLevel: "green",
      assignedSlot: null,
      forecastWeekly: 36
    },
    {
      id: "00811548002459",
      vendorSku: "HAL-FRZ-412",
      desc: "Halcyon Stone-Hearth Pepperoni Pizza 11\"",
      vendor: "Halcyon Frozen Foods",
      category: "Frozen — Pizza",
      pack: "8/14oz",
      caseCost: "$42.40",
      tieHi: "8 × 6",
      cube: "1.34",
      tempZone: "Frozen",
      division: "Polep",
      buyer: "Priya Shankar",
      buyerInitials: "PS",
      approvedBy: "Ryan Hughes",
      approvedWhen: "Yesterday · 4:18 PM",
      status: "awaiting-slot",
      slaLabel: "Due in 1d",
      slaLevel: "amber",
      assignedSlot: null,
      forecastWeekly: 142
    },
    {
      id: "00811548002473",
      vendorSku: "HAL-FRZ-511",
      desc: "Halcyon Almond Croissant 4ct",
      vendor: "Halcyon Frozen Foods",
      category: "Frozen — Bakery",
      pack: "12/4ct",
      caseCost: "$31.20",
      tieHi: "14 × 9",
      cube: "0.62",
      tempZone: "Frozen",
      division: "Allen",
      buyer: "Ben Kowalski",
      buyerInitials: "BK",
      approvedBy: "Ryan Hughes",
      approvedWhen: "Yesterday · 4:18 PM",
      status: "slotted",
      slaLabel: "Slotted",
      slaLevel: "green",
      assignedSlot: "FZ-04-118-B",
      forecastWeekly: 28
    },
    {
      id: "00744522109912",
      vendorSku: "BPD-MLK-220",
      desc: "Bluepeak Whole Milk Half-Gallon",
      vendor: "Bluepeak Dairy",
      category: "Dairy — Milk",
      pack: "9/64oz",
      caseCost: "$22.41",
      tieHi: "10 × 5",
      cube: "0.84",
      tempZone: "Refrigerated",
      division: "Colonial",
      buyer: "Ben Kowalski",
      buyerInitials: "BK",
      approvedBy: "Ryan Hughes",
      approvedWhen: "Yesterday · 11:02 AM",
      status: "awaiting-slot",
      slaLabel: "Overdue 6h",
      slaLevel: "rose",
      assignedSlot: null,
      forecastWeekly: 312
    },
    {
      id: "00744522109929",
      vendorSku: "BPD-MLK-221",
      desc: "Bluepeak 2% Milk Half-Gallon",
      vendor: "Bluepeak Dairy",
      category: "Dairy — Milk",
      pack: "9/64oz",
      caseCost: "$22.41",
      tieHi: "10 × 5",
      cube: "0.84",
      tempZone: "Refrigerated",
      division: "Colonial",
      buyer: "Ben Kowalski",
      buyerInitials: "BK",
      approvedBy: "Ryan Hughes",
      approvedWhen: "Yesterday · 11:02 AM",
      status: "awaiting-slot",
      slaLabel: "Overdue 6h",
      slaLevel: "rose",
      assignedSlot: null,
      forecastWeekly: 286
    },
    {
      id: "00744522110017",
      vendorSku: "BPD-YGT-301",
      desc: "Bluepeak Greek Yogurt Vanilla 32oz",
      vendor: "Bluepeak Dairy",
      category: "Dairy — Yogurt",
      pack: "6/32oz",
      caseCost: "$18.66",
      tieHi: "12 × 7",
      cube: "0.48",
      tempZone: "Refrigerated",
      division: "Colonial",
      buyer: "Ben Kowalski",
      buyerInitials: "BK",
      approvedBy: "Ryan Hughes",
      approvedWhen: "Yesterday · 11:02 AM",
      status: "slotted",
      slaLabel: "Slotted",
      slaLevel: "green",
      assignedSlot: "RF-02-014-A",
      forecastWeekly: 96
    },
    {
      id: "00399104408871",
      vendorSku: "GFO-CER-114",
      desc: "Greenfield Organic Honey Oat Granola 12oz",
      vendor: "Greenfield Organic",
      category: "Grocery — Cereal",
      pack: "6/12oz",
      caseCost: "$26.94",
      tieHi: "12 × 8",
      cube: "0.52",
      tempZone: "Dry",
      division: "Polep",
      buyer: "Priya Shankar",
      buyerInitials: "PS",
      approvedBy: "Ryan Hughes",
      approvedWhen: "May 31 · 2:44 PM",
      status: "awaiting-slot",
      slaLabel: "Due today",
      slaLevel: "amber",
      assignedSlot: null,
      forecastWeekly: 54
    },
    {
      id: "00399104408888",
      vendorSku: "GFO-CER-115",
      desc: "Greenfield Organic Cinnamon Crunch Granola 12oz",
      vendor: "Greenfield Organic",
      category: "Grocery — Cereal",
      pack: "6/12oz",
      caseCost: "$26.94",
      tieHi: "12 × 8",
      cube: "0.52",
      tempZone: "Dry",
      division: "HLA",
      buyer: "Priya Shankar",
      buyerInitials: "PS",
      approvedBy: "Ryan Hughes",
      approvedWhen: "May 31 · 2:44 PM",
      status: "slotted",
      slaLabel: "Slotted",
      slaLevel: "green",
      assignedSlot: "DG-09-204-C",
      forecastWeekly: 48
    }
  ],

  // Buyers — each can cover multiple divisions
  buyers: [
    { id: "ps", name: "Priya Shankar", initials: "PS", divisions: ["Polep", "HLA"],     role: "Frozen & Dairy"     },
    { id: "am", name: "Aisha Mensah",  initials: "AM", divisions: ["Century"],            role: "Center Store"       },
    { id: "bk", name: "Ben Kowalski",  initials: "BK", divisions: ["Colonial", "Allen"], role: "Frozen, Dairy & Dry" }
  ],

  // Warehouses by division (one DC per customer)
  warehouses: [
    { code: "POL-01", name: "Polep DC",    div: "Polep",    capacity: 0.62 },
    { code: "HLA-01", name: "HLA DC",      div: "HLA",      capacity: 0.55 },
    { code: "CEN-01", name: "Century DC",  div: "Century",  capacity: 0.71 },
    { code: "COL-01", name: "Colonial DC", div: "Colonial", capacity: 0.68 },
    { code: "ALN-01", name: "Allen DC",    div: "Allen",    capacity: 0.51 }
  ],

  // Alternate purchasing vendors known for a given UPC — keyed by GTIN
  alternateVendors: {
    "00811548002374": [
      { name: "Northwest Frozen Co-op",  terms: "Net 30 · +$0.40/cs", divisions: ["Polep", "Allen", "HLA"] },
      { name: "Pacific Cold Storage Group", terms: "Net 21 · +$0.32/cs", divisions: ["Polep", "Allen", "HLA"] }
    ],
    "00811548002411": [
      { name: "Coastline Distributors",   terms: "Net 21 · +$0.28/cs", divisions: ["Polep", "HLA"] },
      { name: "Heartland Frozen Supply",  terms: "Net 30 · +$0.35/cs", divisions: ["Colonial", "Allen", "HLA"] }
    ],
    "00811548002435": [
      { name: "Mountain Pizza Brokers",   terms: "Net 30 · +$0.55/cs", divisions: ["Allen", "Polep"] },
      { name: "Sunbelt Frozen Foods",     terms: "Net 21 · +$0.48/cs", divisions: ["Century", "HLA"] }
    ],
    "00811548002398": [
      { name: "Heartland Frozen Supply",  terms: "Net 30 · +$0.35/cs", divisions: ["Colonial", "Allen", "HLA"] },
      { name: "Sunbelt Frozen Foods",     terms: "Net 21 · +$0.48/cs", divisions: ["Century", "HLA"] }
    ],
    "00811548002404": [
      { name: "Heartland Frozen Supply",  terms: "Net 30 · +$0.35/cs", divisions: ["Colonial", "Allen", "HLA"] }
    ]
  },

  // Vendor minimums (used to weigh sourcing recommendations)
  vendorMinimums: {
    "Halcyon Frozen Foods": { minOrderCases: 48, minPerSKUWeekly: 6, leadTimeDays: 5, freightMinCases: 36 }
  },

  // Per-division insights for the current selection (mocked, but contextual)
  // velocity = weekly cases of similar products from this DC's category
  // projWeekly = projected weekly cases of THIS upc(s) in that DC
  // fit: "recommended" | "neutral" | "low" | "alt"
  divisionInsights: {
    "Polep":    { velocity: 318, projWeekly: 56, similar: 14, fit: "recommended", reason: "Anchor customer for this vendor — 84% of similar SKUs ranked top-100" },
    "HLA":      { velocity: 124, projWeekly: 9,  similar: 5,  fit: "alt",         reason: "Direct min not met; alt vendor already serves this region at +$0.40/cs" },
    "Century":  { velocity: 188, projWeekly: 18, similar: 9,  fit: "neutral",     reason: "Meets min; competitive set is strong — monitor first 30d" },
    "Colonial": { velocity: 264, projWeekly: 38, similar: 12, fit: "recommended", reason: "Top-decile frozen velocity; 12 like-for-like SKUs >100 cs/wk" },
    "Allen":    { velocity: 174, projWeekly: 22, similar: 8,  fit: "recommended", reason: "Strong fit; vendor min met in week 1; cross-dock from POL-01 saves freight" }
  },

  // ~100 fields broken into groups — used by Item Detail
  itemFieldGroups: [
    {
      group: "Identity",
      fields: [
        { k: "Vendor SKU", v: "HAL-FRZ-220", req: true },
        { k: "Manufacturer #", v: "HFE-220" },
        { k: "GTIN-14",    v: "00811548002398", req: true },
        { k: "UPC-A",      v: "811548 002398", req: true },
        { k: "Brand",      v: "Halcyon", req: true },
        { k: "Sub-Brand",  v: "Heritage" },
        { k: "Description (POS)", v: "HALCYON HRTG BEEF EMPANADA 8CT", req: true },
        { k: "Long Description",  v: "Stone-baked turnover with grass-fed beef, sweet onion, raisin and olive — frozen, 8-count" },
        { k: "Country of Origin", v: "USA", req: true },
        { k: "Kosher / Halal",     v: "—" }
      ]
    },
    {
      group: "Pack & Dimensions",
      fields: [
        { k: "Pack",        v: "12/8ct", req: true },
        { k: "Inner Pack",  v: "—" },
        { k: "Net Weight",  v: "10.50 lb", req: true },
        { k: "Gross Weight",v: "11.20 lb", req: true },
        { k: "Length",      v: "14.50 in", req: true },
        { k: "Width",       v: "10.25 in", req: true },
        { k: "Height",      v: "7.10 in", req: true },
        { k: "Cube (cu ft)",v: "0.61", req: true },
        { k: "Tie",         v: "12" },
        { k: "Hi",          v: "8" },
        { k: "Cases / Pallet", v: "96", warn: "Calc check: tie × hi = 96 ✓" },
        { k: "Pallet Type", v: "GMA 48×40" }
      ]
    },
    {
      group: "Logistics",
      fields: [
        { k: "Temp Zone",       v: "Frozen (-10°F)", req: true },
        { k: "Min Order",       v: "1 case" },
        { k: "Lead Time",       v: "5 days", req: true },
        { k: "Shelf Life (mfg)", v: "365 days" },
        { k: "Shelf Life (rec)", v: "—", warn: "Required for Frozen" },
        { k: "Ship Point",      v: "Boise, ID" },
        { k: "FOB",             v: "Origin" },
        { k: "Hazmat",          v: "No" }
      ]
    },
    {
      group: "Pricing",
      fields: [
        { k: "List Case Cost", v: "$54.96", req: true },
        { k: "Net Case Cost",  v: "$53.86", req: true },
        { k: "Suggested Retail", v: "$8.99" },
        { k: "MAP",            v: "$7.49" },
        { k: "Promo Allowance", v: "$2.00 / case Q3" },
        { k: "Freight Allowance", v: "$0.75 / case" },
        { k: "Currency",       v: "USD" }
      ]
    },
    {
      group: "Marketing & Compliance",
      fields: [
        { k: "Front Image",     v: "image_220_front.jpg", req: true },
        { k: "Back Image",      v: "image_220_back.jpg", req: true },
        { k: "Nutrition Panel", v: "image_220_nutr.jpg", req: true },
        { k: "Allergens",       v: "Wheat, Egg", req: true },
        { k: "Claims",          v: "No Antibiotics Ever; Grass-Fed", warn: "Backup docs not attached" },
        { k: "Organic Cert.",   v: "—" },
        { k: "Non-GMO",         v: "Yes" },
        { k: "SNAP / WIC",      v: "SNAP" }
      ]
    }
  ]
};
