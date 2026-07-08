/* Pricing engine — pure waterfall compute for the live preview.
   computeWaterfall(item, customer, workflow, ctx) walks the workflow's stages
   left→right, applying the single most-specific matching rule per stage for the
   given customer/product. Attaches to window.PricingEngine. */
(function () {
  const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const money = (n) => "$" + round2(n).toFixed(2);

  // Specificity so one unique rule wins per stage: account/product > product_type > tier > all.
  const SPEC = { account: 3, product: 3, product_type: 2, tier: 1, all: 0 };

  function matchRule(rules, item, customer) {
    let best = null, bestScore = -1;
    for (const r of rules || []) {
      let ok = false;
      if (r.scope_type === "all") ok = true;
      else if (r.scope_type === "tier") ok = customer.tier === r.scope_value;
      else if (r.scope_type === "account") ok = customer.name === r.scope_value || customer.id === r.scope_value;
      else if (r.scope_type === "product") ok = item.id === r.scope_value || item.name === r.scope_value;
      else if (r.scope_type === "product_type") ok = item.productType === r.scope_value;
      if (ok && SPEC[r.scope_type] > bestScore) { best = r; bestScore = SPEC[r.scope_type]; }
    }
    return best;
  }

  function applyOp(price, rule, ctx, item) {
    const v = Number(rule.value) || 0;
    switch (rule.op) {
      case "pct_add": return price * (1 + v / 100);
      case "pct_sub": return price * (1 - v / 100);
      case "amt_add": return price + v;
      case "set": return v;
      case "tax_ref": return price + (((ctx && ctx.taxTable) || {})[item.productType] || 0);
      default: return price;
    }
  }

  function opLabel(op) {
    return { pct_add: "+%", pct_sub: "−%", amt_add: "+$", set: "=$", tax_ref: "tax" }[op] || op;
  }

  function ruleText(r, ctx, item) {
    const scope = r.scope_type === "all" ? "All customers"
      : r.scope_type === "tier" ? "Tier " + r.scope_value
      : r.scope_type === "account" ? r.scope_value
      : r.scope_type === "product_type" ? cap(r.scope_value)
      : r.scope_value;
    const v = Number(r.value) || 0;
    const eff = r.op === "pct_add" ? "+" + v + "%"
      : r.op === "pct_sub" ? "−" + v + "%"
      : r.op === "amt_add" ? "+" + money(v)
      : r.op === "set" ? "= " + money(v)
      : r.op === "tax_ref" ? "+" + money((((ctx && ctx.taxTable) || {})[item && item.productType]) || 0) + " tax"
      : String(v);
    return scope + " " + eff;
  }
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

  // Whether a customer is subject to a promo-tagged stage (eligibility gate).
  function stageAppliesToCustomer(stage, customer) {
    if (stage.tag === "promo" && !customer.promo) return false;
    return true;
  }

  function computeWaterfall(item, customer, workflow, ctx) {
    let price = Number(item.poCost) || 0;
    const steps = [];
    const stages = [...(workflow.stages || [])].sort((a, b) => a.position - b.position);
    for (const s of stages) {
      const before = price;
      let note = "", applied = null;
      if (s.type === "start") {
        price = Number(item.poCost) || 0;
        note = s.source || "PO Cost";
      } else if (s.type === "final") {
        note = "Customer price";
      } else if (!stageAppliesToCustomer(s, customer)) {
        note = "not eligible";
      } else {
        const r = matchRule(s.rules, item, customer);
        if (r) { price = applyOp(price, r, ctx, item); applied = r; note = ruleText(r, ctx, item); }
        else note = "unchanged";
      }
      steps.push({ stageId: s.id, type: s.type, title: s.title, value: round2(price), delta: round2(price - before), note, applied });
    }
    return { steps, final: round2(price) };
  }

  window.PricingEngine = { computeWaterfall, matchRule, applyOp, ruleText, opLabel, round2, money, cap };
})();
