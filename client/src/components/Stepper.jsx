import React from "react";
import clsx from "clsx";

export default function Stepper({ steps, currentStep }) {
  return (
    <div className="flex items-center gap-3">
      {steps.map((step, index) => {
        const isActive = index === currentStep;
        const isComplete = index < currentStep;
        return (
          <div key={step} className="flex items-center gap-2">
            <div
              className={clsx(
                "h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold border",
                isComplete
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : isActive
                    ? "bg-ink text-white border-ink"
                    : "bg-white text-slate-400 border-slate-200"
              )}
            >
              {isComplete ? "✓" : index + 1}
            </div>
            <span className={clsx("text-xs font-semibold", isActive ? "text-ink" : "text-slate-400")}>
              {step}
            </span>
            {index < steps.length - 1 ? (
              <div className="hidden md:block w-8 h-px bg-slate-200" />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
