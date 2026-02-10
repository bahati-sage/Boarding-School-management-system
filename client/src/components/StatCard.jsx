import React from "react";

const ACCENT_CLASS = {
  accent: "text-accent",
  teal: "text-teal",
  gold: "text-gold"
};

export default function StatCard({ label, value, helper, accent = "accent" }) {
  return (
    <div className="glass-panel card-border rounded-2xl p-5 shadow-soft">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <div className="mt-4 flex items-end justify-between">
        <p className="text-3xl font-semibold text-ink">{value}</p>
        <span className={`text-xs font-semibold ${ACCENT_CLASS[accent] || "text-accent"}`}>
          {helper}
        </span>
      </div>
    </div>
  );
}
