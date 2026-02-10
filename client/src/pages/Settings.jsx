import React from "react";
import Topbar from "../components/Topbar.jsx";
import SectionCard from "../components/SectionCard.jsx";

export default function Settings() {
  return (
    <div className="space-y-8">
      <Topbar
        title="School Settings"
        subtitle="Configure academic terms, entrance policies, and notification rules."
      />

      <SectionCard title="Policy Controls" subtitle="School-wide configurations managed by the School Master.">
        <div className="space-y-4 text-sm text-slate-600">
          <div className="flex items-center justify-between">
            <span>Automatic checklist reminders</span>
            <span className="font-semibold text-ink">Enabled</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Entrance inspection window</span>
            <span className="font-semibold text-ink">07:00 - 18:00</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Preferred report format</span>
            <span className="font-semibold text-ink">PDF</span>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
