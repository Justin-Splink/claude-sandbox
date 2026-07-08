// === Product catalog ===
const ALL_DIVS = ["Farmingdale","Chickopee","Rockville","Philadelphia","Tampa"];
const D4 = ["Farmingdale","Chickopee","Philadelphia","Tampa"];
const D3 = ["Farmingdale","Chickopee","Philadelphia"];

const PRODUCT_CATEGORIES = [
  { key: "confection",  label: "Confection",     thumbCode: "CHOC",  tint: "cocoa" },
  { key: "gum_mint",    label: "Gum & Mint",     thumbCode: "MINT",  tint: "mint" },
  { key: "salty",       label: "Salty Snacks",   thumbCode: "SALT",  tint: "amber" },
  { key: "cookie",      label: "Cookies",        thumbCode: "COOK",  tint: "tan" },
  { key: "hbc",         label: "Personal Care",  thumbCode: "CARE",  tint: "cool" },
  { key: "laundry",     label: "Laundry & Home", thumbCode: "CLN",   tint: "sage" },
  { key: "paper",       label: "Paper",          thumbCode: "PAPR",  tint: "sage" },
  { key: "baby",        label: "Baby Care",      thumbCode: "BABY",  tint: "blush" },
  { key: "tobacco",     label: "Tobacco",        thumbCode: "CIG",   tint: "warm-gray" },
  { key: "smokeless",   label: "Smokeless",      thumbCode: "DIP",   tint: "warm-gray" },
];

function p(o) {
  const c = PRODUCT_CATEGORIES.find(c => c.key === o.cat);
  return { status: "active", leadTimeDays: 5, divisions: ALL_DIVS, thumbCode: c.thumbCode, tint: c.tint, categoryLabel: c.label, ...o };
}

const PRODUCTS = [
  p({ id: "HSY-1001", upc: "034000110100", name: "Hershey's Milk Chocolate Bar", brand: "Hershey's", size: "1.55 oz", cat: "confection", subcategory: "Chocolate Bar", mfgKey: "hershey", caseUnits: 36, costPerCase: 33.84, srp: 1.99, lastReceived: "2 days ago" }),
  p({ id: "HSY-1010", upc: "034000400201", name: "Reese's Peanut Butter Cups", brand: "Reese's", size: "1.50 oz", cat: "confection", subcategory: "Peanut Butter", mfgKey: "hershey", caseUnits: 36, costPerCase: 33.12, srp: 1.99, lastReceived: "1 day ago" }),
  p({ id: "HSY-1011", upc: "034000400409", name: "Reese's Peanut Butter Cups KING", brand: "Reese's", size: "2.80 oz", cat: "confection", subcategory: "Peanut Butter", mfgKey: "hershey", caseUnits: 24, costPerCase: 40.32, srp: 2.99, lastReceived: "2 days ago" }),
  p({ id: "HSY-1020", upc: "034000208005", name: "Kit Kat Crispy Wafer Bar", brand: "Kit Kat", size: "1.50 oz", cat: "confection", subcategory: "Wafer", mfgKey: "hershey", caseUnits: 36, costPerCase: 32.40, srp: 1.99, lastReceived: "1 day ago" }),
  p({ id: "HSY-1030", upc: "034000172207", name: "Twizzlers Strawberry Twists", brand: "Twizzlers", size: "7.00 oz", cat: "confection", subcategory: "Licorice", mfgKey: "hershey", caseUnits: 12, costPerCase: 22.20, srp: 3.49, lastReceived: "3 days ago", divisions: D4 }),
  p({ id: "HSY-1040", upc: "034000118106", name: "Ice Breakers Sours Mints", brand: "Ice Breakers", size: "1.50 oz", cat: "gum_mint", subcategory: "Mint", mfgKey: "hershey", caseUnits: 8, costPerCase: 18.40, srp: 3.49, lastReceived: "6 days ago" }),
  p({ id: "MRS-2001", upc: "040000484400", name: "Snickers Original", brand: "Snickers", size: "1.86 oz", cat: "confection", subcategory: "Chocolate Bar", mfgKey: "marswrigley", caseUnits: 48, costPerCase: 45.12, srp: 1.99, lastReceived: "1 day ago" }),
  p({ id: "MRS-2002", upc: "040000004400", name: "Snickers KING", brand: "Snickers", size: "3.29 oz", cat: "confection", subcategory: "Chocolate Bar", mfgKey: "marswrigley", caseUnits: 24, costPerCase: 38.40, srp: 2.99, lastReceived: "2 days ago" }),
  p({ id: "MRS-2010", upc: "040000485100", name: "M&M's Milk Chocolate", brand: "M&M's", size: "1.69 oz", cat: "confection", subcategory: "Bagged Candy", mfgKey: "marswrigley", caseUnits: 48, costPerCase: 45.60, srp: 1.99, lastReceived: "1 day ago" }),
  p({ id: "MRS-2030", upc: "022000122108", name: "Skittles Original Fruit", brand: "Skittles", size: "2.17 oz", cat: "confection", subcategory: "Bagged Candy", mfgKey: "marswrigley", caseUnits: 36, costPerCase: 35.28, srp: 1.99, lastReceived: "2 days ago" }),
  p({ id: "MRS-2040", upc: "022000111166", name: "Orbit Peppermint Sugarfree Gum", brand: "Orbit", size: "14 pcs", cat: "gum_mint", subcategory: "Gum", mfgKey: "marswrigley", caseUnits: 12, costPerCase: 19.20, srp: 2.29, lastReceived: "6 days ago" }),
  p({ id: "FER-3001", upc: "009800145188", name: "Tic Tac Mint Singles", brand: "Tic Tac", size: "1.00 oz", cat: "gum_mint", subcategory: "Mint", mfgKey: "ferrero", caseUnits: 12, costPerCase: 13.80, srp: 1.79, lastReceived: "2 days ago" }),
  p({ id: "FER-3010", upc: "009800885015", name: "Ferrero Rocher T3 Hazelnut", brand: "Ferrero", size: "1.30 oz", cat: "confection", subcategory: "Premium", mfgKey: "ferrero", caseUnits: 12, costPerCase: 22.80, srp: 2.99, lastReceived: "9 days ago", divisions: D4 }),
  p({ id: "FER-3020", upc: "009800504107", name: "Kinder Bueno Milk Chocolate Wafer", brand: "Kinder", size: "1.50 oz", cat: "confection", subcategory: "Wafer", mfgKey: "ferrero", caseUnits: 20, costPerCase: 28.00, srp: 2.29, lastReceived: "3 days ago" }),
  p({ id: "FER-3030", upc: "080051200015", name: "Nutella & GO! Hazelnut Spread + Sticks", brand: "Nutella", size: "1.80 oz", cat: "confection", subcategory: "Spread", mfgKey: "ferrero", caseUnits: 12, costPerCase: 25.20, srp: 2.99, lastReceived: "4 days ago" }),
  p({ id: "FER-3040", upc: "030100109105", name: "Keebler Fudge Stripes Cookies", brand: "Keebler", size: "11.5 oz", cat: "cookie", subcategory: "Cookies", mfgKey: "ferrero", caseUnits: 12, costPerCase: 38.40, srp: 4.99, lastReceived: "6 days ago", divisions: D4 }),
  p({ id: "PNG-4001", upc: "037000935513", name: "Tide PODS Spring Meadow Laundry Pacs", brand: "Tide", size: "16 ct", cat: "laundry", subcategory: "Detergent", mfgKey: "pg", caseUnits: 4, costPerCase: 22.40, srp: 7.99, lastReceived: "3 days ago" }),
  p({ id: "PNG-4010", upc: "037000074410", name: "Dawn Ultra Dish Liquid Original", brand: "Dawn", size: "7.00 oz", cat: "laundry", subcategory: "Dish", mfgKey: "pg", caseUnits: 10, costPerCase: 22.00, srp: 2.99, lastReceived: "5 days ago" }),
  p({ id: "PNG-4030", upc: "037000885405", name: "Bounty Paper Towels Single Roll", brand: "Bounty", size: "1 roll", cat: "paper", subcategory: "Paper Towel", mfgKey: "pg", caseUnits: 8, costPerCase: 19.92, srp: 3.49, lastReceived: "2 days ago" }),
  p({ id: "PNG-4040", upc: "037000305011", name: "Crest Cavity Protection Toothpaste", brand: "Crest", size: "4.60 oz", cat: "hbc", subcategory: "Oral Care", mfgKey: "pg", caseUnits: 12, costPerCase: 30.60, srp: 3.79, lastReceived: "4 days ago" }),
  p({ id: "KLG-5001", upc: "038000845015", name: "Pringles Original Crisps", brand: "Pringles", size: "2.50 oz", cat: "salty", subcategory: "Chip Crisp", mfgKey: "kellanova", caseUnits: 12, costPerCase: 21.60, srp: 2.49, lastReceived: "2 days ago" }),
  p({ id: "KLG-5010", upc: "024100431201", name: "Cheez-It Original Baked Snack", brand: "Cheez-It", size: "3.00 oz", cat: "salty", subcategory: "Cracker", mfgKey: "kellanova", caseUnits: 6, costPerCase: 13.50, srp: 3.29, lastReceived: "5 days ago", divisions: D3 }),
  p({ id: "RAI-6001", upc: "012300000016", name: "Camel Filter King Soft Pack", brand: "Camel", size: "20 ct", cat: "tobacco", subcategory: "Cigarette", mfgKey: "reynolds", caseUnits: 10, costPerCase: 78.50, srp: 9.49, lastReceived: "1 day ago" }),
  p({ id: "RAI-6002", upc: "057900000026", name: "Newport Menthol King Box", brand: "Newport", size: "20 ct", cat: "tobacco", subcategory: "Cigarette", mfgKey: "reynolds", caseUnits: 10, costPerCase: 79.90, srp: 9.79, lastReceived: "1 day ago" }),
  p({ id: "RAI-6010", upc: "073100008127", name: "Grizzly Long Cut Wintergreen Smokeless", brand: "Grizzly", size: "1.20 oz", cat: "smokeless", subcategory: "Moist Snuff", mfgKey: "reynolds", caseUnits: 5, costPerCase: 27.50, srp: 6.99, lastReceived: "3 days ago", divisions: D4 }),
];

const PRODUCT_TINTS = {
  cocoa:      { bg: "oklch(0.94 0.04 50)",   ink: "oklch(0.4 0.13 35)"  },
  mint:       { bg: "oklch(0.95 0.04 160)",  ink: "oklch(0.4 0.13 155)" },
  amber:      { bg: "oklch(0.95 0.05 75)",   ink: "oklch(0.45 0.13 60)" },
  tan:        { bg: "oklch(0.94 0.035 65)",  ink: "oklch(0.4 0.1 50)"   },
  cool:       { bg: "oklch(0.95 0.03 250)",  ink: "oklch(0.4 0.13 250)" },
  sage:       { bg: "oklch(0.95 0.03 140)",  ink: "oklch(0.4 0.1 145)"  },
  blush:      { bg: "oklch(0.95 0.03 15)",   ink: "oklch(0.45 0.12 15)" },
  "warm-gray":{ bg: "oklch(0.93 0.005 60)",  ink: "oklch(0.4 0.005 60)" },
};

window.NCD.PRODUCTS = PRODUCTS;
window.NCD.PRODUCT_CATEGORIES = PRODUCT_CATEGORIES;
window.NCD.PRODUCT_TINTS = PRODUCT_TINTS;
