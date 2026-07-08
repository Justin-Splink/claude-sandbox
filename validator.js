// AI-powered upload validation for the Vendor Partner portal.
//
// Runs a Claude analysis over an uploaded item / price change, using the
// existing catalog as reference for the distributor's conventions (UPC length,
// pack format, cost ranges, etc.), and returns a structured list of findings
// the vendor can act on before the submission reaches the distributor.

import Anthropic from "@anthropic-ai/sdk";

// Constructed lazily so the server still boots when no API key is configured
// (the endpoints gate on isConfigured() before ever calling this).
let _client = null;
function client() {
  if (!_client) _client = new Anthropic(); // resolves ANTHROPIC_API_KEY / ANTHROPIC_AUTH_TOKEN
  return _client;
}

const MODEL = "claude-opus-4-8";

// Structured-output schema — constrains Claude's response to a findings list we
// can render directly. Keep it within the structured-outputs subset (no
// min/maxLength, additionalProperties:false, explicit required).
const FINDINGS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    overall: {
      type: "string",
      enum: ["clean", "issues"],
      description: "clean if nothing needs remediation, otherwise issues",
    },
    summary: {
      type: "string",
      description: "One-sentence plain-language summary of the review result.",
    },
    findings: {
      type: "array",
      description: "Each data-quality problem found. Empty when overall is clean.",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          field: {
            type: "string",
            description: "The field the issue is about, e.g. 'upc', 'caseUpc', 'pack', 'unitCost'.",
          },
          severity: {
            type: "string",
            enum: ["error", "warning", "info"],
            description: "error = must fix before submitting; warning = likely wrong; info = worth checking.",
          },
          issue: { type: "string", description: "What is wrong, stated plainly." },
          suggestion: { type: "string", description: "The concrete fix, including a corrected value when inferable." },
        },
        required: ["field", "severity", "issue", "suggestion"],
      },
    },
  },
  required: ["overall", "summary", "findings"],
};

const PRODUCT_SYSTEM = `You are a data-quality reviewer for a convenience-store distributor's vendor onboarding system. A vendor partner is uploading a product item to sell through the distributor. Your job is to catch data errors and missing fields BEFORE the item reaches the distributor's category manager for approval, so the vendor can fix them.

Review the submitted item against the reference items already in this distributor's catalog. The reference items show the distributor's established conventions — infer expected formats from them rather than assuming generic rules.

Check for problems including (not limited to):
- UPC / GTIN length and format. Infer the expected digit count from the reference items (e.g. if similar items use 14-digit case UPCs and this one has 12 digits, flag it). Flag non-numeric characters, wrong length, or check-digit-implausible values.
- Missing case UPC when comparable items in the catalog carry one.
- Missing or empty required fields: UPC, description, brand, pack, unit cost, suggested retail.
- Pack format that doesn't match the "count/size" convention used by similar items (e.g. "12/13oz").
- Unit cost / suggested retail that are missing, zero, non-numeric, or wildly out of range for similar items (implying a decimal-point or units error). Suggested retail below unit cost is an error.
- Brand or category inconsistent with the described product.
- Duplicate of an existing catalog item (same UPC or same brand+description).

Only report real problems. If the item is clean, return overall "clean" with an empty findings array. Be specific and, whenever you can infer the corrected value from the reference items, put it in the suggestion.`;

const PRICE_SYSTEM = `You are a data-quality reviewer for a convenience-store distributor's vendor portal. A vendor partner is submitting a cost (price) change for an existing product. Your job is to catch errors before it reaches the distributor's category manager.

Review the submitted price change against the item's current catalog record and comparable items.

Check for problems including (not limited to):
- New cost missing, zero, negative, or non-numeric.
- Implausible magnitude of change (e.g. a 900% jump or a 95% drop) that implies a decimal-point or units error — flag as error and suggest the value the vendor likely meant.
- Effective date missing, in the past, or malformed.
- New cost that would push suggested retail below cost (negative margin).
- Reason missing or generic when the change is large.

Only report real problems. If clean, return overall "clean" with an empty findings array. Put a corrected value in the suggestion whenever you can infer one.`;

// Per-row findings for a whole uploaded batch, keyed by 0-based row index.
const BATCH_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    overall: { type: "string", enum: ["clean", "issues"] },
    summary: { type: "string", description: "One or two sentences summarizing the batch review." },
    items: {
      type: "array",
      description: "One entry per submitted row that has at least one finding. Rows with no problems are omitted.",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          index: { type: "integer", description: "0-based position of the row in the submitted list." },
          label: { type: "string", description: "UPC or description identifying the row." },
          findings: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                field: { type: "string" },
                severity: { type: "string", enum: ["error", "warning", "info"] },
                issue: { type: "string" },
                suggestion: { type: "string" },
              },
              required: ["field", "severity", "issue", "suggestion"],
            },
          },
        },
        required: ["index", "label", "findings"],
      },
    },
  },
  required: ["overall", "summary", "items"],
};

const BATCH_SYSTEM = `You are a data-quality reviewer for a convenience-store distributor's vendor onboarding system. A vendor partner has uploaded a SPREADSHEET of new product items. Review EVERY row for errors and missing fields before the batch reaches the distributor's category manager, so the vendor can fix them first.

Use the reference items already in the distributor's catalog to infer conventions (expected UPC digit length, pack format, cost ranges) rather than assuming generic rules.

Per-row checks (same as single-item review):
- UPC / GTIN length and format — infer the expected digit count from the reference items and, importantly, from the OTHER ROWS in this same upload. Flag non-numeric characters, wrong length, or implausible values.
- Missing or empty required fields: UPC, description, brand, pack, unit cost, suggested retail.
- Pack format inconsistent with the "count/size" convention.
- Unit cost / suggested retail missing, zero, non-numeric, or out of range (decimal-point / units error). Suggested retail below unit cost is an error.
- Brand/category inconsistent with the described product.

Cross-row (batch) checks — these matter most for uploads:
- Duplicate UPCs within the upload, or duplicate brand+description rows.
- A row whose UPC length differs from the rest of the batch (e.g. one 16-digit UPC among many 12-digit ones).
- A cost or retail that is an outlier versus the other rows for similar items.
- Inconsistent brand/manufacturer naming across rows that should match.

Return an entry in "items" ONLY for rows that have at least one finding, each with the row's 0-based "index" from the submitted list. If the whole batch is clean, return overall "clean" with an empty items array. Be specific and put a corrected value in the suggestion whenever you can infer one.`;

function extractJson(message) {
  const textBlock = message.content.find((b) => b.type === "text");
  if (!textBlock) throw new Error("model returned no text output");
  return JSON.parse(textBlock.text);
}

async function runReview(system, userPayload, schema, unavailable, maxTokens = 8000) {
  const response = await client().messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    thinking: { type: "adaptive" },
    output_config: {
      effort: "medium",
      format: { type: "json_schema", schema },
    },
    system,
    messages: [{ role: "user", content: userPayload }],
  });

  if (response.stop_reason === "refusal" || response.stop_reason === "max_tokens") {
    return unavailable;
  }
  return extractJson(response);
}

export async function validateProduct(item, referenceItems) {
  const payload = [
    "REFERENCE ITEMS ALREADY IN THIS DISTRIBUTOR'S CATALOG (for inferring conventions):",
    JSON.stringify(referenceItems, null, 2),
    "",
    "SUBMITTED ITEM TO REVIEW:",
    JSON.stringify(item, null, 2),
  ].join("\n");
  const unavailable = { overall: "clean", summary: "Automated review was unavailable for this item.", findings: [] };
  return runReview(PRODUCT_SYSTEM, payload, FINDINGS_SCHEMA, unavailable);
}

export async function validateProductBatch(items, referenceItems) {
  const indexed = items.map((it, i) => ({ index: i, ...it }));
  const payload = [
    "REFERENCE ITEMS ALREADY IN THIS DISTRIBUTOR'S CATALOG (for inferring conventions):",
    JSON.stringify(referenceItems, null, 2),
    "",
    "SUBMITTED UPLOAD — " + items.length + " ROWS (each carries its 0-based index):",
    JSON.stringify(indexed, null, 2),
  ].join("\n");
  const unavailable = { overall: "clean", summary: "Automated batch review was unavailable.", items: [] };
  // Bigger ceiling — a whole batch can produce many findings.
  return runReview(BATCH_SYSTEM, payload, BATCH_SCHEMA, unavailable, 16000);
}

const PRICE_BATCH_SYSTEM = `You are a data-quality reviewer for a convenience-store distributor's vendor portal. A vendor partner has uploaded a SPREADSHEET of cost (price) changes for existing products. Review EVERY row for errors before the batch reaches the distributor's category manager.

Each submitted row carries the item's current catalog cost (currentCost) when the UPC matched a known product. Use it and the reference items to judge plausibility.

Per-row checks:
- newCost missing, zero, negative, or non-numeric.
- Implausible magnitude of change vs currentCost (e.g. a ~900% jump or a ~95% drop) — decimal-point / units error. Flag and suggest the value the vendor likely meant.
- effectiveDate missing, in the past, or malformed.
- newCost that would push suggested retail below cost (negative margin) when retail is known.
- reason missing or generic ("Annual price adjustment") for a large change.
- UPC that did not match any catalog product (currentCost is null/empty) — the change can't be applied.

Cross-row checks:
- Duplicate UPCs within the upload (two changes for the same item).
- A change that is an outlier versus the others in the batch.

Return an entry in "items" ONLY for rows with at least one finding, each with the row's 0-based "index". If the whole batch is clean, return overall "clean" with an empty items array. Put a corrected value in the suggestion when you can infer one.`;

export async function validatePriceChangeBatch(changes, referenceItems) {
  const indexed = changes.map((c, i) => ({ index: i, ...c }));
  const payload = [
    "REFERENCE ITEMS / CURRENT RECORDS (for context):",
    JSON.stringify(referenceItems, null, 2),
    "",
    "SUBMITTED PRICE-CHANGE UPLOAD — " + changes.length + " ROWS (each carries its 0-based index):",
    JSON.stringify(indexed, null, 2),
  ].join("\n");
  const unavailable = { overall: "clean", summary: "Automated batch review was unavailable.", items: [] };
  return runReview(PRICE_BATCH_SYSTEM, payload, BATCH_SCHEMA, unavailable, 16000);
}

export async function validatePriceChange(change, referenceItems) {
  const payload = [
    "COMPARABLE ITEMS AND THE CURRENT RECORD (for context):",
    JSON.stringify(referenceItems, null, 2),
    "",
    "SUBMITTED PRICE CHANGE TO REVIEW:",
    JSON.stringify(change, null, 2),
  ].join("\n");
  const unavailable = { overall: "clean", summary: "Automated review was unavailable for this change.", findings: [] };
  return runReview(PRICE_SYSTEM, payload, FINDINGS_SCHEMA, unavailable);
}

export function isConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}
