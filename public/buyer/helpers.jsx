/* Shared helpers + atoms → window */
(function () {
  const { useState } = React;

  const money = (n, dp = 0) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const money2 = (n) => money(n, 2);
  const kmoney = (n) => {
    if (Math.abs(n) >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
    if (Math.abs(n) >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
    return money(n);
  };
  const pct = (n, dp = 1) => (n > 0 ? "+" : "") + n.toFixed(dp) + "%";
  const fmtDate = (s) => {
    const d = new Date(s + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };
  const daysUntil = (s) => {
    const d = new Date(s + "T00:00:00"), now = new Date("2026-05-30T00:00:00");
    return Math.round((d - now) / 86400000);
  };

  function heatClass(d) {
    if (d <= 5) return "heat-crit";
    if (d <= 10) return "heat-low";
    if (d <= 45) return "heat-ok";
    return "heat-over";
  }
  function HeatCell({ days }) {
    const label = days >= 999 ? "—" : days + "d";
    return <span className={"heat " + heatClass(days)}>{label}</span>;
  }

  function VendorChip({ vendor, size = 34 }) {
    return (
      <span className="logo-chip" style={{ background: vendor.color, width: size, height: size }}>
        {vendor.short}
      </span>
    );
  }

  function Pill({ kind = "neutral", dot, children }) {
    return (
      <span className={"pill pill-" + kind}>
        {dot && <span className="pdot" style={{ background: "currentColor" }} />}
        {children}
      </span>
    );
  }

  // tiny trend bars from an array of numbers
  function Trend({ vals, color }) {
    const max = Math.max(...vals, 1);
    return (
      <span className="trend">
        {vals.map((v, i) => (
          <i key={i} style={{ height: Math.max(3, (v / max) * 22) + "px", background: color || "var(--accent)", opacity: 0.45 + (i / vals.length) * 0.55 }} />
        ))}
      </span>
    );
  }

  function Chk({ on }) {
    return <span className={"chk" + (on ? " on" : "")}>{on && <window.Icon name="check" size={12} />}</span>;
  }

  function Stepper({ value, onChange, step = 1, min = 0 }) {
    return (
      <span className="stepper" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => onChange(Math.max(min, value - step))}>−</button>
        <input className="tnum" value={value} onChange={(e) => { const v = parseInt(e.target.value.replace(/\D/g, "")) || 0; onChange(v); }} />
        <button onClick={() => onChange(value + step)}>+</button>
      </span>
    );
  }

  Object.assign(window, {
    fmt: { money, money2, kmoney, pct, fmtDate, daysUntil, heatClass },
    HeatCell, VendorChip, Pill, Trend, Chk, Stepper,
  });
})();
