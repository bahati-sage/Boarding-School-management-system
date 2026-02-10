import React from "react";

export default function SectionCard({ title, subtitle, children, action }) {
  return (
    <section className="glass-panel card-border rounded-3xl p-6 shadow-soft">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-ink">{title}</h3>
          {subtitle ? <p className="text-sm text-slate-500 mt-1">{subtitle}</p> : null}
        </div>
        {action ? <div>{action}</div> : null}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
