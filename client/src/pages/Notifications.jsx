import React from "react";
import Topbar from "../components/Topbar.jsx";
import SectionCard from "../components/SectionCard.jsx";

const notifications = [
  {
    id: 1,
    title: "Checklist issue",
    message: "Shoes marked missing for Amina Kariuki.",
    time: "10 minutes ago"
  },
  {
    id: 2,
    title: "Payment pending",
    message: "Transport ticket fee unpaid for Brian Okello.",
    time: "Yesterday"
  }
];

export default function Notifications() {
  return (
    <div className="space-y-8">
      <Topbar
        title="Notifications"
        subtitle="Alerts about missing items, unpaid fees, and student updates."
      />

      <SectionCard title="Latest Alerts" subtitle="Most recent messages sent to you.">
        <div className="space-y-4">
          {notifications.map((note) => (
            <div key={note.id} className="p-4 rounded-2xl bg-white/80 border border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-ink">{note.title}</h4>
                <span className="text-xs text-slate-400">{note.time}</span>
              </div>
              <p className="text-sm text-slate-600 mt-2">{note.message}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
