// === Vendor data — realistic c-store distribution shape ===
const CATEGORY_MANAGERS = [
  { id: "cm-micah",   name: "Micah Stein",        category: "Snacks & Confection",  division: "Farmingdale" },
  { id: "cm-rachel",  name: "Rachel Okonkwo",     category: "Beverage & Energy",    division: "Chickopee" },
  { id: "cm-paul",    name: "Paul Trujillo",      category: "Tobacco & OTP",        division: "Philadelphia" },
  { id: "cm-deon",    name: "Deon Bryant",        category: "GM & HBC",             division: "Rockville" },
];

const DIVISIONS = ["Farmingdale", "Chickopee", "Rockville", "Philadelphia", "Tampa"];

const STEAMCRAFT = {
  id: "v-2451",
  legalName: "Steamcraft Coffee Roasters LLC",
  dba: "Steamcraft",
  type: "inventory",
  source: "warm_invite",
  invitedBy: "cm-rachel",
  invitedByName: "Rachel Okonkwo",
  submittedAt: "2026-05-23T14:12:00",
  daysAged: 2,
  legalBusiness: {
    legalName: "Steamcraft Coffee Roasters LLC",
    dba: "Steamcraft",
    physicalAddress: { line1: "2840 NW Industrial St", line2: "Suite B-104", city: "Portland", state: "OR", zip: "97210" },
    salesContact: { firstName: "Hana", lastName: "Park", officePhone: "+1 503 555 0114", email: "hana@steamcraft.co" },
  },
  businessInfo: { businessType: "LLC", yearsInBusiness: 6, taxId: "82-•••4173", diversity: ["WBE", "AAPI-owned"], website: "steamcraft.co" },
  complianceDocs: {
    w9:  { onFile: true, uploaded: "2026-05-23", filename: "Steamcraft_W9_2026.pdf" },
    coi: { onFile: true, uploaded: "2026-05-23", filename: "Steamcraft_COI_2026.pdf", expiry: null, expiryGap: true },
  },
  relationship: { types: ["product_supplier"], exclusivity: "Maybe", referralSource: "Industry trade show (ECRM)", brokerRelationship: "Yes — represented by Advantage Solutions", productHint: "RTD cold brew, single-serve", category: "Beverage" },
  social: { instagram: "@steamcraft", linkedin: "linkedin.com/company/steamcraft-coffee", facebook: null, twitter: null, youtube: null, snapchat: null },
  productOrderingPayment: {
    backorders: "No", paymentTermsDiscountPct: 2, paymentTermsDiscountDays: 10, netTerms: "Net 30",
    paymentTermsNote: "2/10 Net 30 for first 24 months, then reviewed annually.",
    vendorProgramDoc: { onFile: true, filename: "Steamcraft_Intro_Program_2026.pdf" },
    orderEmail: "orders@steamcraft.co", leadTimeDays: 7,
    damageProgram: "Up to 3% saleable damage allowance guaranteed; replace or credit at NCD discretion.",
    orderUnitType: "case", minimumOrder: 4, maximumOrder: null,
    deliveryPolicy: "FOB origin via UPS Freight LTL; mispicks credited within 48h of receipt.",
  },
  returnCredit: { productGuarantee: "100% saleable returns within 60 days of delivery on discontinued or damaged SKUs.", otherReturnPolicy: "—" },
  remitTo: {
    payableTo: "Steamcraft Coffee Roasters LLC",
    address: { line1: "PO Box 4290", city: "Portland", state: "OR", zip: "97208" },
    arContact: { firstName: "Marisol", lastName: "Quintero", email: "ar@steamcraft.co", phone: "+1 503 555 0118", fax: null },
  },
  paymentPreference: "ACH",
  acknowledgment: { accepted: true, acceptedAt: "2026-05-23T14:11:47", ip: "104.182.•••.•••", textVersion: "v2024-09" },
  invitedNote: "Hana came in through Rachel's ECRM Orlando lead. Pre-negotiated 2/10 Net 30 with guaranteed damage allowance up to 3%. Broker via Advantage Solutions. Looking to start with Chickopee + Farmingdale.",
  headquarters: "Portland, OR", annualRevenue: "$8.4M",
};

const HALCYON = {
  id: "v-2452", legalName: "Halcyon Pet Supplies Inc", dba: "Halcyon Pet", type: "inventory",
  source: "warm_invite", invitedBy: "cm-deon", invitedByName: "Deon Bryant",
  submittedAt: "2026-05-23T09:43:00", daysAged: 2,
  legalBusiness: {
    legalName: "Halcyon Pet Supplies Inc", dba: "Halcyon Pet",
    physicalAddress: { line1: "1129 Springdale Rd", line2: "", city: "Austin", state: "TX", zip: "78721" },
    salesContact: { firstName: "Marc", lastName: "Vasilescu", officePhone: "+1 512 555 0144", email: "mvasilescu@halcyonpet.com" },
  },
  businessInfo: { businessType: "C-Corp", yearsInBusiness: 11, taxId: "27-•••2086", diversity: [], website: "halcyonpet.com" },
  complianceDocs: {
    w9:  { onFile: true, uploaded: "2026-05-23", filename: "Halcyon_W9_2026.pdf" },
    coi: { onFile: true, uploaded: "2026-05-23", filename: "Halcyon_COI_2026.pdf", expiry: "2027-04-12" },
  },
  relationship: { types: ["product_supplier"], exclusivity: "No", referralSource: "NACS Show — Las Vegas", brokerRelationship: "No", productHint: "Single-serve pet treats, impulse rack", category: "GM" },
  social: { instagram: "@halcyonpet", facebook: "facebook.com/halcyonpet", linkedin: "linkedin.com/company/halcyon-pet", twitter: null, youtube: null, snapchat: null },
  productOrderingPayment: {
    backorders: "Yes", paymentTermsDiscountPct: 0, paymentTermsDiscountDays: 0, netTerms: "Net 45",
    paymentTermsNote: "Net 45 for first 90-day intro program, then move to Net 30.",
    vendorProgramDoc: { onFile: true, filename: "Halcyon_90day_IntroProgram.pdf" },
    orderEmail: "orders@halcyonpet.com", leadTimeDays: 5,
    damageProgram: "Guaranteed damage allowance. Credit only.",
    orderUnitType: "case", minimumOrder: 6, maximumOrder: 48,
    deliveryPolicy: "FOB destination. NCD pays freight over $1,200; below, prepaid + invoiced.",
  },
  returnCredit: { productGuarantee: "Full return on unsold SKUs at 90-day program close. After that, saleable returns 30 days.", otherReturnPolicy: "Damages: photo evidence within 7 days of receipt." },
  remitTo: {
    payableTo: "Halcyon Pet Supplies Inc",
    address: { line1: "1129 Springdale Rd", city: "Austin", state: "TX", zip: "78721" },
    arContact: { firstName: "Eleanor", lastName: "Schmid", email: "billing@halcyonpet.com", phone: "+1 512 555 0181", fax: null },
  },
  paymentPreference: "ACH",
  acknowledgment: { accepted: true, acceptedAt: "2026-05-23T09:42:31", ip: "73.140.•••.•••", textVersion: "v2024-09" },
  invitedNote: "Met Marc at NACS last fall. Pre-negotiated 90-day intro program with guaranteed damage allowance. Wants to start with Tampa + Philly impulse rack.",
  headquarters: "Austin, TX", annualRevenue: "$22M",
};

const TORTUGA = {
  id: "v-2447", legalName: "Tortuga Trading Co", dba: null, type: "inventory",
  source: "warm_invite", invitedBy: "cm-paul", invitedByName: "Paul Trujillo",
  submittedAt: "2026-05-21T16:30:00", daysAged: 4,
  legalBusiness: {
    legalName: "Tortuga Trading Co", dba: null,
    physicalAddress: { line1: "4408 NW 73rd Ave", line2: "Bay 12", city: "Miami", state: "FL", zip: "33166" },
    salesContact: { firstName: "Lewis", lastName: "Quintero", officePhone: "+1 305 555 0152", email: "lq@tortugatrading.com" },
  },
  businessInfo: { businessType: "LLC", yearsInBusiness: 9, taxId: "47-•••3019", diversity: ["MBE", "Hispanic-owned"], website: "tortugatrading.com" },
  complianceDocs: {
    w9:  { onFile: true, uploaded: "2026-05-21", filename: "Tortuga_W9_2026.pdf" },
    coi: { onFile: false, uploaded: null, filename: null, expiry: null, expired: true, expiredOn: "2026-03-15" },
  },
  relationship: { types: ["product_supplier"], exclusivity: "No", referralSource: "Existing NCD partner referral", brokerRelationship: "We are the Broker", productHint: "Premium cigar wraps, hemp accessories", category: "Tobacco" },
  social: { instagram: "@tortugatrading", twitter: null, facebook: null, linkedin: null, youtube: null, snapchat: null },
  productOrderingPayment: {
    backorders: "Yes", paymentTermsDiscountPct: 1, paymentTermsDiscountDays: 15, netTerms: "Net 30",
    paymentTermsNote: "—", vendorProgramDoc: null, orderEmail: "orders@tortugatrading.com", leadTimeDays: 10,
    damageProgram: "Replace at NCD's option. No credit on opened cases.",
    orderUnitType: "case", minimumOrder: 12, maximumOrder: null,
    deliveryPolicy: "FOB origin. Vendor delivers to Philly DC only.",
  },
  returnCredit: { productGuarantee: "—", otherReturnPolicy: "No returns on tobacco SKUs per state law." },
  remitTo: {
    payableTo: "Tortuga Trading Co",
    address: { line1: "4408 NW 73rd Ave", city: "Miami", state: "FL", zip: "33166" },
    arContact: { firstName: "Maritza", lastName: "Bello", email: "ar@tortugatrading.com", phone: "+1 305 555 0157", fax: null },
  },
  paymentPreference: "Check",
  acknowledgment: { accepted: true, acceptedAt: "2026-05-21T16:29:12", ip: "98.166.•••.•••", textVersion: "v2024-09" },
  invitedNote: "COI expired in March — Lewis is uploading the renewal. Otherwise straightforward repeat of last year's program.",
  headquarters: "Miami, FL", annualRevenue: "$4.1M",
};

function coldVendor(over) {
  return {
    type: "inventory", source: "cold_web",
    legalBusiness: { legalName: "—", dba: null, physicalAddress: {}, salesContact: {} },
    businessInfo: {},
    complianceDocs: { w9: { onFile: false }, coi: { onFile: false } },
    relationship: {}, social: {}, productOrderingPayment: {}, returnCredit: {},
    remitTo: { address: {}, arContact: {} },
    paymentPreference: null,
    acknowledgment: { accepted: true },
    ...over,
  };
}

const PENDING_VENDORS = [
  STEAMCRAFT, HALCYON, TORTUGA,
  coldVendor({ id: "v-c-902", legalName: "Sunbeam CBD LLC", submittedAt: "2026-05-24T11:02:00", daysAged: 1, relationship: { category: "Wellness", productHint: "CBD gummies, drinks" } }),
  coldVendor({ id: "v-c-901", legalName: "Northstar Energy Drinks Inc", submittedAt: "2026-05-24T08:14:00", daysAged: 1, relationship: { category: "Beverage", productHint: "Functional energy line" }, complianceDocs: { w9: { onFile: true }, coi: { onFile: false } } }),
  coldVendor({ id: "v-c-899", legalName: "Cratos Snacks USA", submittedAt: "2026-05-23T22:01:00", daysAged: 2, relationship: { category: "Snacks", productHint: "Greek-style protein chips" } }),
  coldVendor({ id: "v-c-895", legalName: "Apex Cleaning Solutions LLC", type: "expense", submittedAt: "2026-05-22T15:32:00", daysAged: 3, relationship: { category: "Operational", productHint: "Janitorial service vendor", types: ["service_provider"] }, complianceDocs: { w9: { onFile: true }, coi: { onFile: true, expiry: "2027-01-20" } } }),
  coldVendor({ id: "v-c-887", legalName: "Bluefire Vapes Distribution", submittedAt: "2026-05-21T10:08:00", daysAged: 4, relationship: { category: "Tobacco", productHint: "Disposable vape, OTP" } }),
  coldVendor({ id: "v-c-881", legalName: "Pinnacle Health Wellness Corp", submittedAt: "2026-05-20T13:44:00", daysAged: 5, relationship: { category: "Wellness", productHint: "Vitamin shots, kratom-adjacent" } }),
  coldVendor({ id: "v-c-877", legalName: "Mojave Spice Trading", submittedAt: "2026-05-19T17:11:00", daysAged: 6, relationship: { category: "Foodservice", productHint: "Hot-sauce variety pack" }, complianceDocs: { w9: { onFile: true }, coi: { onFile: false } } }),
  coldVendor({ id: "v-c-871", legalName: "Westridge Beverage Co", submittedAt: "2026-05-18T08:55:00", daysAged: 7, relationship: { category: "Beverage", productHint: "RTD craft soda" } }),
  coldVendor({ id: "v-c-863", legalName: "Hyperdrive Nutrition Labs", submittedAt: "2026-05-15T12:00:00", daysAged: 10, relationship: { category: "Wellness", productHint: "Pre-workout shots" } }),
];

PENDING_VENDORS.forEach(v => {
  v.category = v.relationship?.category || "—";
  v.productHint = v.relationship?.productHint || "";
  v.dba = v.dba ?? v.legalBusiness?.dba ?? null;
});

const IN_FLIGHT = [
  { id: "v-2440", legalName: "Bramble Beverages LLC", dba: "Bramble Tea Co", stage: "cm_review", stageLabel: "CM Review", assignedCM: "cm-rachel", daysInStage: 1, type: "inventory" },
  { id: "v-2438", legalName: "Glasshouse Confections Inc", dba: null, stage: "cm_review", stageLabel: "CM Review", assignedCM: "cm-micah", daysInStage: 2, type: "inventory" },
  { id: "v-2435", legalName: "Sundance Snack Co", dba: null, stage: "ap_setup", stageLabel: "AP Setup", assignedCM: "cm-micah", daysInStage: 1, type: "inventory" },
  { id: "v-2432", legalName: "Verdant Cleaning Products", dba: null, stage: "ap_setup", stageLabel: "AP Setup", assignedCM: "cm-deon", daysInStage: 3, type: "inventory" },
  { id: "v-2428", legalName: "Halpern Office Supply Corp", dba: null, stage: "ap_setup", stageLabel: "AP Setup", assignedCM: null, daysInStage: 1, type: "expense" },
  { id: "v-2419", legalName: "Wildflower Hemp LLC", dba: "Wildflower", stage: "item_upload", stageLabel: "Item Upload", assignedCM: "cm-paul", daysInStage: 4, type: "inventory", itemsUploaded: 12, itemsExpected: 28 },
  { id: "v-2411", legalName: "Crimson Tide Beverage", dba: null, stage: "item_upload", stageLabel: "Item Upload", assignedCM: "cm-rachel", daysInStage: 6, type: "inventory", itemsUploaded: 8, itemsExpected: 8 },
];

const ACTIVE_VENDORS = [
  { id: "v-0114", legalName: "The Procter & Gamble Company", dba: "P&G", type: "inventory", role: "manufacturer+purchasing", broker: "Advantage Solutions", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia","Tampa"], categoryHint: "HBC / Paper", activeItems: 312, status: "active", lastPO: "2 days ago" },
  { id: "v-0118", legalName: "Colgate-Palmolive Company", dba: "Colgate", type: "inventory", role: "manufacturer_only", broker: "—", divisions: [], categoryHint: "HBC / Oral Care", activeItems: 84, status: "active", lastPO: "—", note: "Manufacturer-only — not purchased direct" },
  { id: "v-0091", legalName: "Kellanova Inc", dba: "Kellogg's", type: "inventory", role: "manufacturer+purchasing", broker: "Acosta", divisions: ["Farmingdale","Chickopee","Philadelphia"], categoryHint: "Snacks / Cereal", activeItems: 142, status: "active", lastPO: "1 day ago" },
  { id: "v-0204", legalName: "Dot Foods Inc", dba: "Dot", type: "inventory", role: "purchasing_only", broker: "—", divisions: ["Tampa"], categoryHint: "Foodservice DSD", activeItems: 67, status: "active", lastPO: "3 days ago", note: "Distributor pass-through (Tampa only)" },
  { id: "v-0182", legalName: "Hi-Lite Acquisition LLC", dba: "HLA", type: "inventory", role: "purchasing_only", broker: "—", divisions: ["Rockville","Philadelphia"], categoryHint: "Foodservice DSD", activeItems: 41, status: "active", lastPO: "5 days ago" },
  { id: "v-0145", legalName: "Mars Wrigley Confectionery", dba: "Mars Wrigley", type: "inventory", role: "manufacturer+purchasing", broker: "ASM (Advantage Solutions)", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia","Tampa"], categoryHint: "Confection", activeItems: 248, status: "active", lastPO: "1 day ago" },
  { id: "v-0149", legalName: "The Hershey Company", dba: "Hershey", type: "inventory", role: "manufacturer+purchasing", broker: "Acosta", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia","Tampa"], categoryHint: "Confection", activeItems: 184, status: "active", lastPO: "1 day ago" },
  { id: "v-0167", legalName: "Ferrero USA Inc", dba: null, type: "inventory", role: "manufacturer+purchasing", broker: "Acosta", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"], categoryHint: "Confection / Cookie", activeItems: 96, status: "active", lastPO: "2 days ago", note: "Includes Keebler SKUs transferred from Kellanova 03/2025" },
  { id: "v-0303", legalName: "Conova Holdings LLC", dba: "Conova", type: "inventory", role: "manufacturer+purchasing", broker: "CROSSMARK", divisions: ["Farmingdale","Tampa"], categoryHint: "Snacks", activeItems: 38, status: "active", lastPO: "8 days ago" },
  { id: "v-0228", legalName: "Reynolds American Inc", dba: null, type: "inventory", role: "manufacturer+purchasing", broker: "—", divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia","Tampa"], categoryHint: "Tobacco", activeItems: 188, status: "active", lastPO: "1 day ago" },
  { id: "v-0501", legalName: "Eastern Boiler & Mechanical LLC", dba: null, type: "expense", role: "expense", broker: "—", divisions: [], categoryHint: "Building / Ops", activeItems: 0, status: "active", lastPO: "—" },
  { id: "v-0512", legalName: "Olmsted Power & Light", dba: null, type: "expense", role: "expense", broker: "—", divisions: [], categoryHint: "Utilities", activeItems: 0, status: "active", lastPO: "—" },
  { id: "v-0276", legalName: "Heartland Snack Partners LLC", dba: "Heartland", type: "inventory", role: "manufacturer+purchasing", broker: "Acosta", divisions: ["Farmingdale","Chickopee"], categoryHint: "Snacks", activeItems: 22, status: "inactive", lastPO: "62 days ago", note: "Deactivated 03/2026 — items still selling through" },
];

const ACTIVITY = [
  { id: "a1", who: "VP Purchasing", type: "approve", target: "Bramble Beverages LLC", detail: "approved → assigned to Rachel Okonkwo", t: "9 min ago" },
  { id: "a2", who: "VP Purchasing", type: "reject", target: "Vellichor Snacks Co", detail: "rejected (cold, no category fit)", t: "12 min ago" },
  { id: "a3", who: "VP Purchasing", type: "reject", target: "5 vendors", detail: "bulk rejected from cold backlog", t: "14 min ago" },
  { id: "a4", who: "Rachel Okonkwo", type: "assign", target: "Sundance Snack Co", detail: "confirmed terms, routed to AP", t: "1h ago" },
  { id: "a5", who: "Amanda Cho (AP)", type: "activate", target: "Crimson Tide Beverage", detail: "AP record created, item-upload invite sent", t: "2h ago" },
  { id: "a6", who: "Hana Park", type: "submit", target: "Steamcraft Coffee Roasters", detail: "warm-invite submission via Rachel Okonkwo", t: "3h ago" },
  { id: "a7", who: "Paul Trujillo", type: "assign", target: "Wildflower Hemp LLC", detail: "12 items first-pass approved (16 still pending)", t: "yesterday" },
  { id: "a8", who: "VP Purchasing", type: "approve", target: "Halcyon Pet Supplies", detail: "approved → assigned to Deon Bryant", t: "yesterday" },
];

const VENDOR_DETAIL = {
  id: "v-0167", legalName: "Ferrero USA Inc", dba: null, type: "inventory", status: "active",
  role: "manufacturer+purchasing", approver: "VP Purchasing", approvedAt: "2018-08-14",
  assignedCM: "Micah Stein", broker: "Acosta",
  legalBusiness: {
    legalName: "Ferrero USA Inc", dba: null,
    physicalAddress: { line1: "600 Cottontail Lane", line2: "", city: "Somerset", state: "NJ", zip: "08873" },
    salesContact: { firstName: "Maya", lastName: "Krishnan", officePhone: "+1 201 555 0142", email: "mkrishnan@ferrero.com" },
  },
  businessInfo: { businessType: "C-Corp", yearsInBusiness: 41, taxId: "13-•••0918", diversity: [], website: "ferrero.com" },
  complianceDocs: {
    w9:  { onFile: true, uploaded: "2024-11-02" },
    coi: { onFile: true, uploaded: "2024-11-02", expiry: "2026-11-04" },
    vendorAgreement: { onFile: true, version: "v3.2", signed: "2024-11-02", actor: "Maya Krishnan" },
  },
  relationship: { types: ["product_supplier"], exclusivity: "No", referralSource: "Existing partner — pre-Splink", brokerRelationship: "Yes — Acosta", productHint: "Confection / Cookie", category: "Confection" },
  social: { instagram: "@ferrerousa", linkedin: "linkedin.com/company/ferrero", twitter: null, facebook: null, youtube: null, snapchat: null },
  productOrderingPayment: {
    backorders: "Yes", paymentTermsDiscountPct: 2, paymentTermsDiscountDays: 10, netTerms: "Net 30",
    paymentTermsNote: "Tier 2 of annual rebate program contingent on volume.",
    orderEmail: "orders.us@ferrero.com", leadTimeDays: 5,
    damageProgram: "Guaranteed up to 4%; replace + credit.",
    orderUnitType: "case", minimumOrder: 1, maximumOrder: null,
    deliveryPolicy: "FOB destination on full TLs; FOB origin on LTL.",
  },
  returnCredit: { productGuarantee: "Saleable returns within 60 days.", otherReturnPolicy: "Seasonal/holiday SKUs: returns close 30 days post-event." },
  remitTo: {
    payableTo: "Ferrero USA Inc",
    address: { line1: "PO Box 7320", city: "Carol Stream", state: "IL", zip: "60197" },
    arContact: { firstName: "Joe", lastName: "Ellis", email: "ar.us@ferrero.com", phone: "+1 201 555 0190", fax: null },
  },
  paymentPreference: "ACH",
  acknowledgment: { accepted: true, acceptedAt: "2018-08-13T12:14:01", textVersion: "v2018-04" },
  guarantees: { damageAllowance: "Guaranteed up to 4%", returns: "Saleable returns within 60 days" },
  divisions: ["Farmingdale","Chickopee","Rockville","Philadelphia"],
  contacts: [
    { role: "Sales", name: "Maya Krishnan", email: "mkrishnan@ferrero.com", phone: "+1 201 555 0142" },
    { role: "AR",    name: "Joe Ellis",      email: "ar.us@ferrero.com",    phone: "+1 201 555 0190" },
    { role: "Logistics", name: "Tom Vargas", email: "logistics.us@ferrero.com", phone: "+1 201 555 0173" },
    { role: "Marketing", name: "Pia Reinhardt", email: "trade.us@ferrero.com", phone: "+1 201 555 0145" },
  ],
  activeItems: 96, manufacturerOf: 96,
  purchasingVendorFor: { Farmingdale: 96, Chickopee: 96, Rockville: 42, Philadelphia: 96 },
  rebatePrograms: [{ name: "Quarterly Volume Tier 2026", scope: "All Ferrero SKUs", payout: "Quarterly" }],
  banking: { onFile: true, masked: "ACH · Wells Fargo ••••4218", capturedBy: "Amanda Cho · AP", capturedAt: "2018-08-16" },
  history: [
    { date: "2026-04-22", actor: "Amanda Cho", actorRole: "AP", change: "COI updated", before: "exp. 2025-11-04", after: "exp. 2026-11-04" },
    { date: "2025-03-12", actor: "Amanda Cho", actorRole: "AP", change: "Manufacturer portfolio expanded", before: "Ferrero brands", after: "Ferrero + Keebler (legacy Kellanova)" },
    { date: "2024-11-02", actor: "Amanda Cho", actorRole: "AP", change: "Vendor agreement renewed", before: "v3.1", after: "v3.2" },
    { date: "2024-09-15", actor: "Micah Stein", actorRole: "CM", change: "Payment terms re-negotiated", before: "Net 30", after: "2/10 Net 30" },
    { date: "2024-02-01", actor: "VP Purchasing", actorRole: "VP Purchasing", change: "Broker assigned", before: "—", after: "Acosta" },
    { date: "2018-08-14", actor: "VP Purchasing", actorRole: "VP Purchasing", change: "Vendor approved & activated", before: "pending", after: "active" },
  ],
};

const PIPELINE = [
  { key: "inbound",    label: "Inbound",          count: 12, sub: "9 cold · 3 warm", attention: true },
  { key: "my_review",  label: "My Review",        count: 12, sub: "Pending your approval", attention: true },
  { key: "cm_review",  label: "CM Review",        count: 2,  sub: "Terms & guarantees" },
  { key: "ap_setup",   label: "AP Setup",         count: 3,  sub: "Amanda Cho · AP" },
  { key: "item_upload",label: "Item Upload",      count: 2,  sub: "Vendor-side, 20 SKUs pending" },
  { key: "active",     label: "Active",           count: 538, sub: "488 inv · 50 expense" },
];

const SCORECARDS = {
  hershey: { id: "v-0149", name: "The Hershey Company", dba: "Hershey", type: "inventory", role: "Manufacturer + Purchasing", status: "active", broker: "Acosta", headquarters: "Hershey, PA", onboardedAt: "2014-11-03", tenure: "11.6 yrs", cm: "Micah Stein", cmCategory: "Snacks & Confection",
    kpis: [{ label: "Active items", value: "184", sub: "5 divisions" }, { label: "YTD spend", value: "$12.4M", sub: "↑ 8% vs PY" }, { label: "Tenure", value: "11.6y", sub: "since Nov 2014" }, { label: "Data quality", value: "96%", sub: "54 / 56 fields" }],
    terms: [["Payment terms", "2/10 Net 30"], ["Damage allowance", "Guaranteed up to 3%"], ["Returns policy", "Saleable returns within 60 days"], ["Lead time", "4 days"], ["Minimum order", "1 case"], ["Delivery", "FOB destination on TL, FOB origin LTL"]],
    compliance: [{ state: "ok", label: "W-9 on file", meta: "uploaded 2024-08-12" }, { state: "warn", label: "COI expires 2026-09-12", meta: "in 92 days" }, { state: "ok", label: "Agreement v3.4", meta: "signed 2024-10-22" }, { state: "ok", label: "ACH · Wells Fargo ••••1842", meta: "Amanda Cho · AP" }],
    divisions: [{ name: "Farmingdale", items: 72 }, { name: "Chickopee", items: 68 }, { name: "Rockville", items: 44 }, { name: "Philadelphia", items: 72 }, { name: "Tampa", items: 58 }],
    rebatePrograms: [{ name: "National Volume Tier — Annual", payout: "Annual, March true-up" }, { name: "Halloween Seasonal Display", payout: "Post-event" }, { name: "Reese's Spring Display", payout: "Post-event" }],
    flags: [{ kind: "risk", text: "Rebate Q4 2025 payout 31 days overdue — Marc Riley to escalate with Hershey AR" }, { kind: "warn", text: "COI expires in 92 days — auto-reminder set for 30-day mark" }],
    recentHistory: [{ date: "2026-05-18", actor: "Amanda Cho · AP", change: "Banking routing updated", note: "Wells Fargo internal re-route" }, { date: "2026-04-02", actor: "Amanda Cho · AP", change: "COI renewed", note: "exp 2025‑09‑12 → 2026‑09‑12" }, { date: "2025-11-14", actor: "Micah Stein · CM", change: "Payment terms re-negotiated", note: "Net 30 → 2/10 Net 30" }, { date: "2025-08-08", actor: "Micah Stein · CM", change: "Halloween rebate program added", note: "first-time enrollment" }],
    contacts: [{ role: "Sales", name: "Priya Iyer", email: "piyer@hersheys.com" }, { role: "AR", name: "Donna Whitfield", email: "ar.us@hersheys.com" }, { role: "Logistics", name: "Bram Kowalski", email: "logistics@hersheys.com" }],
    topCategories: ["Confection", "Mint & Gum", "Seasonal", "King-size"] },
  marswrigley: { id: "v-0145", name: "Mars Wrigley Confectionery", dba: "Mars Wrigley", type: "inventory", role: "Manufacturer + Purchasing", status: "active", broker: "ASM (Advantage Solutions)", headquarters: "Newark, NJ", onboardedAt: "2008-03-19", tenure: "18.2 yrs", cm: "Micah Stein", cmCategory: "Snacks & Confection",
    kpis: [{ label: "Active items", value: "248", sub: "5 divisions" }, { label: "YTD spend", value: "$15.1M", sub: "↑ 4% vs PY" }, { label: "Tenure", value: "18.2y", sub: "since Mar 2008" }, { label: "Data quality", value: "98%", sub: "55 / 56 fields" }],
    terms: [["Payment terms", "2/10 Net 30"], ["Damage allowance", "Guaranteed up to 4%"], ["Returns policy", "Saleable returns within 60 days"], ["Lead time", "5 days"], ["Minimum order", "1 case"], ["Delivery", "FOB destination"]],
    compliance: [{ state: "ok", label: "W-9 on file", meta: "uploaded 2025-01-08" }, { state: "ok", label: "COI exp 2027-01-30", meta: "in 232 days" }, { state: "ok", label: "Agreement v3.4", meta: "signed 2025-01-08" }, { state: "ok", label: "ACH · JPMorgan ••••6612", meta: "Amanda Cho · AP" }],
    divisions: [{ name: "Farmingdale", items: 84 }, { name: "Chickopee", items: 84 }, { name: "Rockville", items: 68 }, { name: "Philadelphia", items: 84 }, { name: "Tampa", items: 80 }],
    flags: [], recentHistory: [{ date: "2026-03-11", actor: "Micah Stein · CM", change: "M&M's seasonal SKUs activated", note: "+18 items" }, { date: "2025-12-02", actor: "Amanda Cho · AP", change: "COI renewed", note: "exp 2026‑01‑30 → 2027‑01‑30" }],
    topCategories: ["Confection", "Gum & Mint", "Seasonal"] },
  ferrero: { id: "v-0167", name: "Ferrero USA Inc", dba: null, type: "inventory", role: "Manufacturer + Purchasing", status: "active", broker: "Acosta", headquarters: "Somerset, NJ", onboardedAt: "2018-08-14", tenure: "7.8 yrs", cm: "Micah Stein", cmCategory: "Snacks & Confection",
    kpis: [{ label: "Active items", value: "96", sub: "4 divisions" }, { label: "YTD spend", value: "$4.8M", sub: "↓ 2% vs PY" }, { label: "Tenure", value: "7.8y", sub: "since Aug 2018" }, { label: "Data quality", value: "94%", sub: "53 / 56 fields" }],
    terms: [["Payment terms", "2/10 Net 30"], ["Damage allowance", "Guaranteed up to 4%"], ["Returns policy", "Saleable returns within 60 days"], ["Lead time", "5 days"], ["Minimum order", "1 case"], ["Delivery", "FOB destination on TL; FOB origin on LTL"]],
    compliance: [{ state: "ok", label: "W-9 on file", meta: "uploaded 2024-11-02" }, { state: "ok", label: "COI exp 2026-11-04", meta: "in 145 days" }, { state: "ok", label: "Agreement v3.2", meta: "signed 2024-11-02" }, { state: "ok", label: "ACH · Wells Fargo ••••4218", meta: "Amanda Cho · AP" }],
    divisions: [{ name: "Farmingdale", items: 96 }, { name: "Chickopee", items: 96 }, { name: "Rockville", items: 42 }, { name: "Philadelphia", items: 96 }],
    flags: [], recentHistory: [{ date: "2025-03-12", actor: "Amanda Cho · AP", change: "Manufacturer portfolio expanded", note: "+ Keebler (legacy Kellanova)" }, { date: "2024-11-02", actor: "Amanda Cho · AP", change: "Vendor agreement renewed", note: "v3.1 → v3.2" }],
    topCategories: ["Confection", "Cookie"] },
  pg: { id: "v-0114", name: "The Procter & Gamble Company", dba: "P&G", type: "inventory", role: "Manufacturer + Purchasing", status: "active", broker: "Advantage Solutions", headquarters: "Cincinnati, OH", onboardedAt: "2002-07-22", tenure: "23.8 yrs", cm: "Deon Bryant", cmCategory: "GM & HBC",
    kpis: [{ label: "Active items", value: "312", sub: "5 divisions" }, { label: "YTD spend", value: "$22.7M", sub: "↑ 6% vs PY" }, { label: "Tenure", value: "23.8y", sub: "since Jul 2002" }, { label: "Data quality", value: "99%", sub: "56 / 56 fields" }],
    terms: [["Payment terms", "1/15 Net 45"], ["Damage allowance", "Guaranteed up to 2%"], ["Returns policy", "Pre-approved returns only"], ["Lead time", "3 days"], ["Minimum order", "1 pallet"], ["Delivery", "FOB destination"]],
    compliance: [{ state: "ok", label: "W-9 on file", meta: "uploaded 2025-02-10" }, { state: "ok", label: "COI exp 2026-12-31", meta: "in 202 days" }, { state: "ok", label: "Agreement v3.4", meta: "signed 2025-02-10" }, { state: "ok", label: "ACH · PNC ••••0004", meta: "Amanda Cho · AP" }],
    divisions: [{ name: "Farmingdale", items: 64 }, { name: "Chickopee", items: 64 }, { name: "Rockville", items: 60 }, { name: "Philadelphia", items: 64 }, { name: "Tampa", items: 60 }],
    flags: [], recentHistory: [{ date: "2026-04-30", actor: "Deon Bryant · CM", change: "Tide refresh SKUs added", note: "+12 items" }],
    topCategories: ["HBC", "Paper", "Laundry"] },
  reynolds: { id: "v-0228", name: "Reynolds American Inc", dba: null, type: "inventory", role: "Manufacturer + Purchasing", status: "active", broker: null, headquarters: "Winston-Salem, NC", onboardedAt: "2005-05-30", tenure: "21.0 yrs", cm: "Paul Trujillo", cmCategory: "Tobacco & OTP",
    kpis: [{ label: "Active items", value: "188", sub: "5 divisions" }, { label: "YTD spend", value: "$31.2M", sub: "→ flat vs PY" }, { label: "Tenure", value: "21.0y", sub: "since May 2005" }, { label: "Data quality", value: "100%", sub: "56 / 56 fields" }],
    terms: [["Payment terms", "Net 14"], ["Damage allowance", "Not guaranteed"], ["Returns policy", "No returns — state law"], ["Lead time", "2 days"], ["Minimum order", "1 case"], ["Delivery", "FOB destination"]],
    compliance: [{ state: "ok", label: "W-9 on file", meta: "uploaded 2025-05-01" }, { state: "ok", label: "COI exp 2027-05-01", meta: "in 323 days" }, { state: "ok", label: "Agreement v4.1", meta: "tobacco master — signed 2025-05-01" }, { state: "ok", label: "ACH · BB&T ••••7701", meta: "Amanda Cho · AP" }],
    divisions: [{ name: "Farmingdale", items: 38 }, { name: "Chickopee", items: 38 }, { name: "Rockville", items: 36 }, { name: "Philadelphia", items: 38 }, { name: "Tampa", items: 38 }],
    flags: [], recentHistory: [{ date: "2026-05-01", actor: "Paul Trujillo · CM", change: "Annual price file accepted", note: "effective 2026-06-01" }],
    topCategories: ["Cigarettes", "OTP", "Smokeless"] },
  kellanova: { id: "v-0091", name: "Kellanova Inc", dba: "Kellogg's", type: "inventory", role: "Manufacturer + Purchasing", status: "active", broker: "Acosta", headquarters: "Battle Creek, MI", onboardedAt: "2011-09-12", tenure: "14.8 yrs", cm: "Micah Stein", cmCategory: "Snacks & Confection",
    kpis: [{ label: "Active items", value: "142", sub: "3 divisions" }, { label: "YTD spend", value: "$9.6M", sub: "↓ 11% vs PY" }, { label: "Tenure", value: "14.8y", sub: "since Sep 2011" }, { label: "Data quality", value: "91%", sub: "51 / 56 fields" }],
    terms: [["Payment terms", "1/10 Net 30"], ["Damage allowance", "Guaranteed up to 3%"], ["Returns policy", "Saleable returns within 45 days"], ["Lead time", "6 days"], ["Minimum order", "1 case"], ["Delivery", "FOB destination"]],
    compliance: [{ state: "ok", label: "W-9 on file", meta: "uploaded 2024-06-04" }, { state: "warn", label: "COI expires 2026-08-01", meta: "in 50 days" }, { state: "ok", label: "Agreement v3.2", meta: "signed 2024-06-04" }, { state: "ok", label: "ACH · Chase ••••3388", meta: "Amanda Cho · AP" }],
    divisions: [{ name: "Farmingdale", items: 56 }, { name: "Chickopee", items: 50 }, { name: "Philadelphia", items: 36 }],
    flags: [{ kind: "warn", text: "Keebler transferred to Ferrero 03/2025 — 7 SKUs still flagged for cleanup" }],
    recentHistory: [{ date: "2025-03-12", actor: "Amanda Cho · AP", change: "Keebler SKUs transferred out", note: "to Ferrero USA" }],
    topCategories: ["Cereal", "Snacks"] },
};

const COI_EXPIRATIONS = [
  { vendor: "Kellanova Inc",                 dba: "Kellogg's",      expiry: "2026-08-01", days: 50,  status: "warn" },
  { vendor: "The Hershey Company",           dba: "Hershey",        expiry: "2026-09-12", days: 92,  status: "warn" },
  { vendor: "Conova Holdings LLC",           dba: "Conova",         expiry: "2026-09-28", days: 108, status: "warn" },
  { vendor: "Ferrero USA Inc",               dba: null,             expiry: "2026-11-04", days: 145, status: "ok" },
  { vendor: "Tortuga Trading Co",            dba: null,             expiry: "2026-03-15", days: -89, status: "expired" },
  { vendor: "The Procter & Gamble Company",  dba: "P&G",            expiry: "2026-12-31", days: 202, status: "ok" },
];

window.NCD = { CATEGORY_MANAGERS, DIVISIONS, PENDING_VENDORS, IN_FLIGHT, ACTIVE_VENDORS, ACTIVITY, VENDOR_DETAIL, PIPELINE, SCORECARDS, COI_EXPIRATIONS };
