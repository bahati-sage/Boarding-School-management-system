import React from "react";
import clsx from "clsx";

const STYLES = {
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-rose-100 text-rose-700",
  info: "bg-sky-100 text-sky-700",
  neutral: "bg-slate-100 text-slate-600"
};

export default function Badge({ label, variant = "neutral" }) {
  return (
    <span className={clsx("px-3 py-1 rounded-full text-xs font-semibold", STYLES[variant])}>
      {label}
    </span>
  );
}
