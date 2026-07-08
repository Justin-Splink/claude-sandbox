// Email → price-change ingestion.
//
// Connects to a mailbox over IMAP, filters messages by watched vendor DOMAINS
// and trigger KEYWORDS, then uses Claude to extract the structured price change
// (vendor, SKUs, from→to cost, effective date). Matches are queued for the
// buyer to approve before anything flows into the platform.
//
// Two credential gates, independent:
//   - ANTHROPIC_API_KEY  → enables extraction (extractPriceChange / parse)
//   - IMAP_HOST/USER/PASSWORD → enables the live mailbox pull (syncEmails)

import Anthropic from "@anthropic-ai/sdk";
import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";

let _client = null;
function client() {
  if (!_client) _client = new Anthropic();
  return _client;
}

export function aiConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}
export function imapConfigured() {
  return Boolean(process.env.IMAP_HOST && process.env.IMAP_USER && process.env.IMAP_PASSWORD);
}
export function imapAccount() {
  return process.env.IMAP_USER || null;
}

const MODEL = "claude-opus-4-8";

const EXTRACT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    is_price_change: { type: "boolean", description: "true only if this email announces a vendor cost/price change (increase or decrease)." },
    vendor_name: { type: "string", description: "The vendor/manufacturer sending the change." },
    effective_date: { type: "string", description: "Effective date in YYYY-MM-DD, or empty string if not stated." },
    confidence: { type: "integer", description: "0-100 confidence that this is a real, actionable price change with usable numbers." },
    snippet: { type: "string", description: "One-sentence summary of the change for the reviewer." },
    items: {
      type: "array",
      description: "Affected SKUs with old and new case costs. Empty if none are itemized.",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          sku_name: { type: "string" },
          upc: { type: "string", description: "UPC/GTIN if present, else empty string." },
          from_cost: { type: "number", description: "Current/old cost. 0 if unknown." },
          to_cost: { type: "number", description: "New cost. 0 if unknown." },
        },
        required: ["sku_name", "upc", "from_cost", "to_cost"],
      },
    },
  },
  required: ["is_price_change", "vendor_name", "effective_date", "confidence", "snippet", "items"],
};

const EXTRACT_SYSTEM = `You extract vendor price/cost changes from supplier emails for a convenience-store distributor's buying team.

Given an email (sender, subject, body), determine whether it announces a change to what the distributor PAYS (case cost / list cost / wholesale price) — an increase or a decrease. Marketing, order confirmations, invoices, and general newsletters are NOT price changes; set is_price_change false for those.

When it IS a price change, extract each affected SKU with its old and new case cost and a single effective date. If the email references an attached schedule/price file you can't see, still capture what's in the body, note the attachment in the snippet, and lower the confidence. Use YYYY-MM-DD for the effective date. Never invent SKUs or numbers — if a value isn't stated, use 0 (costs) or an empty string (upc/date).`;

function extractJson(message) {
  const textBlock = message.content.find((b) => b.type === "text");
  if (!textBlock) throw new Error("model returned no text output");
  return JSON.parse(textBlock.text);
}

// Extract a structured price change from one email. `email` = { from, fromName, subject, body }.
export async function extractPriceChange(email) {
  const payload = [
    "FROM: " + (email.fromName ? email.fromName + " <" + email.from + ">" : email.from),
    "SUBJECT: " + (email.subject || ""),
    "",
    "BODY:",
    (email.body || "").slice(0, 12000),
  ].join("\n");

  const response = await client().messages.create({
    model: MODEL,
    max_tokens: 4000,
    thinking: { type: "adaptive" },
    output_config: { effort: "medium", format: { type: "json_schema", schema: EXTRACT_SCHEMA } },
    system: EXTRACT_SYSTEM,
    messages: [{ role: "user", content: payload }],
  });

  if (response.stop_reason === "refusal" || response.stop_reason === "max_tokens") {
    return { is_price_change: false, vendor_name: "", effective_date: "", confidence: 0, snippet: "Automated extraction was unavailable.", items: [] };
  }
  return extractJson(response);
}

// Normalize an extraction result into the shape the UI/DB expects, and work out
// whether it's complete enough to act on or needs the buyer to get clarification.
export function reviewGaps(items, ex) {
  const missing = [];
  if (!items.length) {
    missing.push("No item codes or prices found — email mentions a price change but nothing is itemized.");
  } else {
    items.forEach((it, i) => {
      const label = it.skuName || ("item " + (i + 1));
      if (!it.upc) missing.push('Missing item code (UPC) for "' + label + '".');
      if (!it.toCost) missing.push('Missing new price for "' + label + '".');
    });
  }
  if (!ex.effective_date) missing.push("No effective date stated.");
  if (!ex.vendor_name) missing.push("Vendor not identified.");
  return missing;
}
function toPending(email, ex) {
  const domain = (email.from || "").split("@")[1] || "";
  const items = (ex.items || []).map((it) => ({
    skuName: it.sku_name, upc: it.upc || "",
    fromCost: Number(it.from_cost) || 0, toCost: Number(it.to_cost) || 0,
  }));
  const missing = reviewGaps(items, ex);
  const needsReview = missing.length > 0 || (ex.confidence || 0) < 70;
  return {
    message_id: email.messageId || (email.from + "|" + email.subject + "|" + email.date),
    vendor_domain: domain,
    vendor_name: ex.vendor_name || "",
    from_name: email.fromName || "",
    from_email: email.from || "",
    subject: email.subject || "",
    received_at: email.date || new Date().toISOString(),
    snippet: ex.snippet || "",
    effective_date: ex.effective_date || "",
    confidence: Math.round(ex.confidence || 0),
    items,
    needs_review: needsReview ? 1 : 0,
    missing,
  };
}

// Pull matching emails from the mailbox and extract price changes.
// Returns { scanned, matched, captured: [pending...] }.
export async function syncEmails({ domains = [], keywords = [], sinceDays = 30, maxExtract = 25, knownIds = [] } = {}) {
  if (!imapConfigured()) throw new Error("IMAP not configured");
  const doms = domains.map((d) => d.toLowerCase().trim()).filter(Boolean);
  const keys = keywords.map((k) => k.toLowerCase().trim()).filter(Boolean);
  const known = new Set(knownIds);

  const imap = new ImapFlow({
    host: process.env.IMAP_HOST,
    port: Number(process.env.IMAP_PORT) || 993,
    secure: (process.env.IMAP_SECURE || "true") !== "false",
    auth: { user: process.env.IMAP_USER, pass: process.env.IMAP_PASSWORD },
    logger: false,
  });

  const captured = [];
  let scanned = 0, matched = 0;
  await imap.connect();
  const lock = await imap.getMailboxLock("INBOX");
  try {
    const since = new Date(Date.now() - sinceDays * 86400000);
    for await (const msg of imap.fetch({ since }, { envelope: true, source: true })) {
      scanned++;
      const from = msg.envelope.from && msg.envelope.from[0];
      const fromAddr = from ? (from.address || "").toLowerCase() : "";
      const domain = fromAddr.split("@")[1] || "";
      if (!doms.some((d) => domain === d || domain.endsWith("." + d))) continue;

      const parsed = await simpleParser(msg.source);
      const bodyText = parsed.text || (parsed.html ? String(parsed.html).replace(/<[^>]+>/g, " ") : "");
      const hay = ((msg.envelope.subject || "") + " " + bodyText).toLowerCase();
      if (keys.length && !keys.some((k) => hay.includes(k))) continue;
      matched++;
      // Already captured on a prior sync — don't pay to re-extract.
      if (msg.envelope.messageId && known.has(msg.envelope.messageId)) continue;
      if (captured.length >= maxExtract) continue;

      const email = {
        from: fromAddr,
        fromName: from ? from.name || "" : "",
        subject: msg.envelope.subject || "",
        body: bodyText,
        date: (msg.envelope.date || new Date()).toISOString(),
        messageId: msg.envelope.messageId || null,
      };
      try {
        const ex = await extractPriceChange(email);
        // Capture anything the model reads as a price change — even incomplete
        // ones — so gaps surface as "needs review" rather than being dropped.
        if (ex.is_price_change) captured.push(toPending(email, ex));
      } catch (e) {
        // skip a single bad extraction, keep going
      }
    }
  } finally {
    lock.release();
    await imap.logout().catch(() => {});
  }
  return { scanned, matched, captured };
}
