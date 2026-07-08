// === Vendor Partner Portal — mock data ===

const VENDOR_PROFILE = {
  id: "v-0167",
  legalName: "Ferrero USA Inc",
  dba: null,
  type: "inventory",
  status: "active",
  role: "Manufacturer + Purchasing",
  broker: "Acosta",
  headquarters: "Somerset, NJ",
  onboardedAt: "2018-08-14",
  assignedCM: "Micah Stein",
  cmCategory: "Snacks & Confection",
  divisions: ["Farmingdale", "Chickopee", "Rockville", "Philadelphia"],
  activeItems: 96,
  paymentTerms: "2/10 Net 30",
  contacts: [
    { role: "Sales", name: "Maya Krishnan", email: "mkrishnan@ferrero.com", phone: "+1 201 555 0142" },
    { role: "AR", name: "Joe Ellis", email: "ar.us@ferrero.com", phone: "+1 201 555 0190" },
    { role: "Logistics", name: "Tom Vargas", email: "logistics.us@ferrero.com", phone: "+1 201 555 0173" },
    { role: "Marketing", name: "Pia Reinhardt", email: "trade.us@ferrero.com", phone: "+1 201 555 0145" },
  ],
};

const SALES_METRICS = {
  summary: {
    ytdRevenue: 4820000,
    ytdUnits: 312400,
    avgFillRate: 96.2,
    avgMargin: 28.4,
    vsLastYear: { revenue: -2, units: -4, fillRate: 1.1, margin: 0.3 },
  },
  byDivision: [
    { name: "Farmingdale", revenue: 1640000, units: 106200, items: 96, fillRate: 97.1, margin: 29.2 },
    { name: "Chickopee", revenue: 1380000, units: 89400, items: 96, fillRate: 96.8, margin: 28.8 },
    { name: "Rockville", revenue: 620000, units: 40100, items: 42, fillRate: 94.3, margin: 27.1 },
    { name: "Philadelphia", revenue: 1180000, units: 76700, items: 96, fillRate: 96.5, margin: 28.6 },
  ],
  monthlyTrend: [
    { month: "Jan", revenue: 780000, units: 50500 },
    { month: "Feb", revenue: 820000, units: 53100 },
    { month: "Mar", revenue: 940000, units: 60900 },
    { month: "Apr", revenue: 860000, units: 55700 },
    { month: "May", revenue: 920000, units: 59600 },
    { month: "Jun", revenue: 500000, units: 32600 },
  ],
  topItems: [
    { upc: "009800120000", description: "Nutella Hazelnut Spread 13oz", cases: 8420, revenue: 462000, margin: 31.2, trend: "up" },
    { upc: "009800150000", description: "Ferrero Rocher 12ct Box", cases: 6830, revenue: 384000, margin: 29.8, trend: "flat" },
    { upc: "009800180000", description: "Kinder Bueno 2pk", cases: 5940, revenue: 298000, margin: 27.4, trend: "up" },
    { upc: "009800220000", description: "Tic Tac Fresh Mint 12ct", cases: 5210, revenue: 186000, margin: 26.1, trend: "down" },
    { upc: "009800250000", description: "Keebler Club Crackers 13.7oz", cases: 4680, revenue: 164000, margin: 24.8, trend: "flat" },
  ],
};

const PRODUCTS = [
  { id: "p-001", upc: "009800120000", description: "Nutella Hazelnut Spread 13oz", brand: "Nutella", category: "Spreads", pack: "12/13oz", unitCost: 4.28, suggestedRetail: 5.99, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"], lastUpdated: "2026-03-15" },
  { id: "p-002", upc: "009800120001", description: "Nutella Hazelnut Spread 26.5oz", brand: "Nutella", category: "Spreads", pack: "6/26.5oz", unitCost: 6.92, suggestedRetail: 9.49, status: "active", divisions: ["Farmingdale","Chickopee","Philadelphia"], lastUpdated: "2026-03-15" },
  { id: "p-003", upc: "009800150000", description: "Ferrero Rocher 12ct Gift Box", brand: "Ferrero Rocher", category: "Confection", pack: "6/12ct", unitCost: 8.14, suggestedRetail: 11.99, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"], lastUpdated: "2026-01-22" },
  { id: "p-004", upc: "009800150001", description: "Ferrero Rocher 24ct Gift Box", brand: "Ferrero Rocher", category: "Confection", pack: "6/24ct", unitCost: 14.88, suggestedRetail: 21.99, status: "active", divisions: ["Farmingdale","Chickopee","Philadelphia"], lastUpdated: "2026-01-22" },
  { id: "p-005", upc: "009800180000", description: "Kinder Bueno 2pk Bar", brand: "Kinder", category: "Confection", pack: "20/2pk", unitCost: 1.62, suggestedRetail: 2.29, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"], lastUpdated: "2026-02-10" },
  { id: "p-006", upc: "009800180001", description: "Kinder Bueno Mini 5.7oz Bag", brand: "Kinder", category: "Confection", pack: "8/5.7oz", unitCost: 3.44, suggestedRetail: 4.99, status: "active", divisions: ["Farmingdale","Chickopee"], lastUpdated: "2026-02-10" },
  { id: "p-007", upc: "009800220000", description: "Tic Tac Fresh Mint 12ct Display", brand: "Tic Tac", category: "Mint", pack: "12/1oz", unitCost: 1.18, suggestedRetail: 1.69, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"], lastUpdated: "2026-04-01" },
  { id: "p-008", upc: "009800250000", description: "Keebler Club Crackers Original", brand: "Keebler", category: "Cookie/Cracker", pack: "12/13.7oz", unitCost: 2.84, suggestedRetail: 3.99, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"], lastUpdated: "2025-11-18" },
  { id: "p-009", upc: "009800250001", description: "Keebler Fudge Stripes 11.5oz", brand: "Keebler", category: "Cookie/Cracker", pack: "12/11.5oz", unitCost: 2.68, suggestedRetail: 3.79, status: "active", divisions: ["Farmingdale","Chickopee","Philadelphia"], lastUpdated: "2025-11-18" },
  { id: "p-010", upc: "009800300000", description: "Nutella & Go! 1.8oz", brand: "Nutella", category: "Snacks", pack: "12/1.8oz", unitCost: 1.42, suggestedRetail: 1.99, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"], lastUpdated: "2026-03-15" },
  { id: "p-011", upc: "009800310000", description: "Kinder Joy Egg Single", brand: "Kinder", category: "Confection", pack: "15/0.7oz", unitCost: 2.08, suggestedRetail: 2.99, status: "active", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"], lastUpdated: "2026-01-05" },
  { id: "p-012", upc: "009800320000", description: "Ferrero Collection 12ct", brand: "Ferrero", category: "Confection", pack: "6/12ct", unitCost: 9.42, suggestedRetail: 13.99, status: "inactive", divisions: [], lastUpdated: "2025-12-20" },
  { id: "p-NEW1", upc: "009800400000", description: "Kinder Bueno Dark 2pk", brand: "Kinder", category: "Confection", pack: "20/2pk", unitCost: 1.68, suggestedRetail: 2.39, status: "pending", divisions: [], lastUpdated: "2026-06-22" },
  { id: "p-NEW2", upc: "009800400001", description: "Nutella Biscuits 9.7oz", brand: "Nutella", category: "Cookie/Cracker", pack: "8/9.7oz", unitCost: 3.92, suggestedRetail: 5.49, status: "pending", divisions: [], lastUpdated: "2026-06-22" },
];

const PRICE_CHANGES = [
  { id: "pc-001", upc: "009800120000", description: "Nutella Hazelnut Spread 13oz", currentCost: 4.28, newCost: 4.52, changePercent: 5.6, effectiveDate: "2026-08-01", submittedDate: "2026-06-20", status: "pending", reason: "Raw material cost increase" },
  { id: "pc-002", upc: "009800150000", description: "Ferrero Rocher 12ct Gift Box", currentCost: 8.14, newCost: 8.48, changePercent: 4.2, effectiveDate: "2026-08-01", submittedDate: "2026-06-20", status: "pending", reason: "Annual price adjustment" },
  { id: "pc-003", upc: "009800180000", description: "Kinder Bueno 2pk Bar", currentCost: 1.62, newCost: 1.68, changePercent: 3.7, effectiveDate: "2026-08-01", submittedDate: "2026-06-20", status: "pending", reason: "Annual price adjustment" },
  { id: "pc-004", upc: "009800250000", description: "Keebler Club Crackers Original", currentCost: 2.84, newCost: 2.72, changePercent: -4.2, effectiveDate: "2026-07-01", submittedDate: "2026-05-28", status: "approved", reason: "Promotional cost reduction", approvedBy: "Micah Stein", approvedDate: "2026-06-02" },
  { id: "pc-005", upc: "009800220000", description: "Tic Tac Fresh Mint 12ct Display", currentCost: 1.18, newCost: 1.24, changePercent: 5.1, effectiveDate: "2026-07-01", submittedDate: "2026-05-15", status: "approved", reason: "Input cost increase", approvedBy: "Micah Stein", approvedDate: "2026-05-22" },
  { id: "pc-006", upc: "009800120001", description: "Nutella Hazelnut Spread 26.5oz", currentCost: 6.48, newCost: 6.92, changePercent: 6.8, effectiveDate: "2026-04-01", submittedDate: "2026-02-18", status: "effective", reason: "Annual price adjustment", approvedBy: "Micah Stein", approvedDate: "2026-02-25" },
];

const MARKETING_PROGRAMS = [
  { id: "mp-001", name: "Back-to-School Nutella Display", type: "Display", status: "active", startDate: "2026-07-15", endDate: "2026-09-15", budget: 45000, spend: 12800, divisions: ["Farmingdale","Chickopee","Philadelphia"], description: "Shipper display for Nutella & Go + Nutella 13oz near checkout. Free-fill first case per store.", items: ["Nutella Hazelnut Spread 13oz", "Nutella & Go! 1.8oz"], incentive: "Free-fill first case + 5% scan-back" },
  { id: "mp-002", name: "Kinder Halloween Program", type: "Seasonal", status: "planned", startDate: "2026-09-01", endDate: "2026-11-01", budget: 68000, spend: 0, divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"], description: "Full Halloween seasonal with Kinder Joy eggs and Bueno variety bag. Floor display + off-shelf placement.", items: ["Kinder Joy Egg Single", "Kinder Bueno 2pk Bar"], incentive: "10% off-invoice + $0.50/unit scan-back" },
  { id: "mp-003", name: "Q3 Volume Rebate Program", type: "Rebate", status: "active", startDate: "2026-07-01", endDate: "2026-09-30", budget: 120000, spend: 0, divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"], description: "Quarterly volume tier rebate. Earn 2% on all purchases exceeding $1.2M in the quarter. Paid quarterly in arrears.", items: ["All Ferrero SKUs"], incentive: "2% volume rebate above $1.2M threshold" },
  { id: "mp-004", name: "Ferrero Rocher Valentine's Display", type: "Seasonal", status: "completed", startDate: "2026-01-15", endDate: "2026-02-28", budget: 52000, spend: 51200, divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"], description: "Valentine's seasonal display: Ferrero Rocher 12ct and 24ct. End-cap and register placement.", items: ["Ferrero Rocher 12ct Gift Box", "Ferrero Rocher 24ct Gift Box"], incentive: "15% off-invoice on display orders" },
  { id: "mp-005", name: "Keebler Crackers Ad Program", type: "Ad/Circular", status: "active", startDate: "2026-06-01", endDate: "2026-06-30", budget: 18000, spend: 14200, divisions: ["Farmingdale","Chickopee"], description: "Feature ad placement for Keebler Club and Fudge Stripes in distributor circular.", items: ["Keebler Club Crackers Original", "Keebler Fudge Stripes 11.5oz"], incentive: "Ad allowance $1.50/case" },
];

const ORDERS = [
  { id: "PO-88421", division: "Farmingdale", poDate: "2026-06-25", deliveryDate: "2026-07-01", items: 18, cases: 342, total: 12840, status: "confirmed" },
  { id: "PO-88390", division: "Chickopee", poDate: "2026-06-24", deliveryDate: "2026-06-30", items: 14, cases: 280, total: 9860, status: "confirmed" },
  { id: "PO-88355", division: "Philadelphia", poDate: "2026-06-23", deliveryDate: "2026-06-29", items: 16, cases: 310, total: 11200, status: "shipped" },
  { id: "PO-88312", division: "Farmingdale", poDate: "2026-06-20", deliveryDate: "2026-06-26", items: 22, cases: 480, total: 18400, status: "shipped" },
  { id: "PO-88280", division: "Rockville", poDate: "2026-06-19", deliveryDate: "2026-06-25", items: 8, cases: 120, total: 4280, status: "delivered" },
  { id: "PO-88244", division: "Chickopee", poDate: "2026-06-18", deliveryDate: "2026-06-24", items: 12, cases: 240, total: 8640, status: "delivered" },
  { id: "PO-88201", division: "Philadelphia", poDate: "2026-06-16", deliveryDate: "2026-06-22", items: 15, cases: 290, total: 10500, status: "delivered" },
  { id: "PO-88160", division: "Farmingdale", poDate: "2026-06-13", deliveryDate: "2026-06-19", items: 20, cases: 410, total: 15800, status: "delivered" },
];

const AR_SUMMARY = {
  totalOutstanding: 128400,
  current: 64200,
  days30: 38600,
  days60: 18200,
  days90plus: 7400,
  invoices: [
    { id: "INV-44210", poRef: "PO-88280", division: "Rockville", amount: 4280, invoiceDate: "2026-06-25", dueDate: "2026-07-25", daysPast: 0, status: "current" },
    { id: "INV-44188", poRef: "PO-88244", division: "Chickopee", amount: 8640, invoiceDate: "2026-06-24", dueDate: "2026-07-24", daysPast: 0, status: "current" },
    { id: "INV-44165", poRef: "PO-88201", division: "Philadelphia", amount: 10500, invoiceDate: "2026-06-22", dueDate: "2026-07-22", daysPast: 0, status: "current" },
    { id: "INV-44120", poRef: "PO-88160", division: "Farmingdale", amount: 15800, invoiceDate: "2026-06-19", dueDate: "2026-07-19", daysPast: 0, status: "current" },
    { id: "INV-44080", poRef: "PO-87920", division: "Farmingdale", amount: 14200, invoiceDate: "2026-06-02", dueDate: "2026-07-02", daysPast: 0, status: "current" },
    { id: "INV-43910", poRef: "PO-87640", division: "Chickopee", amount: 10800, invoiceDate: "2026-05-18", dueDate: "2026-06-17", daysPast: 10, status: "30" },
    { id: "INV-43880", poRef: "PO-87600", division: "Philadelphia", amount: 12400, invoiceDate: "2026-05-14", dueDate: "2026-06-13", daysPast: 14, status: "30" },
    { id: "INV-43820", poRef: "PO-87510", division: "Farmingdale", amount: 15400, invoiceDate: "2026-05-08", dueDate: "2026-06-07", daysPast: 20, status: "30" },
    { id: "INV-43660", poRef: "PO-87200", division: "Rockville", amount: 8200, invoiceDate: "2026-04-22", dueDate: "2026-05-22", daysPast: 36, status: "60" },
    { id: "INV-43610", poRef: "PO-87100", division: "Philadelphia", amount: 10000, invoiceDate: "2026-04-16", dueDate: "2026-05-16", daysPast: 42, status: "60" },
    { id: "INV-43320", poRef: "PO-86680", division: "Farmingdale", amount: 7400, invoiceDate: "2026-03-18", dueDate: "2026-04-17", daysPast: 71, status: "90" },
  ],
  recentPayments: [
    { id: "PMT-22140", amount: 42800, date: "2026-06-15", method: "ACH", invoicesCovered: ["INV-43440", "INV-43380", "INV-43310"] },
    { id: "PMT-22080", amount: 38200, date: "2026-05-31", method: "ACH", invoicesCovered: ["INV-43220", "INV-43180"] },
    { id: "PMT-22010", amount: 35600, date: "2026-05-15", method: "ACH", invoicesCovered: ["INV-43080", "INV-43020", "INV-42980"] },
  ],
};

window.VP = { VENDOR_PROFILE, SALES_METRICS, PRODUCTS, PRICE_CHANGES, MARKETING_PROGRAMS, ORDERS, AR_SUMMARY };
