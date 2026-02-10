import React from "react";

export default function Modal({ open, title, subtitle, onClose, children, actions }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
      <div className="w-full max-w-lg glass-panel card-border rounded-3xl p-6 shadow-lift">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-ink">{title}</h3>
            {subtitle ? <p className="text-sm text-slate-500 mt-1">{subtitle}</p> : null}
          </div>
          <button onClick={onClose} className="btn btn-outline">
            Close
          </button>
        </div>
        <div className="mt-5 space-y-4">{children}</div>
        {actions ? <div className="mt-6 flex justify-end gap-3">{actions}</div> : null}
      </div>
    </div>
  );
}
