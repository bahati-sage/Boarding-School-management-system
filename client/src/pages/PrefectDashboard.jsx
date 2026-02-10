import React from "react";
import Topbar from "../components/Topbar.jsx";
import StatCard from "../components/StatCard.jsx";
import SectionCard from "../components/SectionCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";

const inspections = [
  { id: 1, student: "Amina Kariuki", itemsMissing: 2, behavior: "Good" },
  { id: 2, student: "Brian Okello", itemsMissing: 4, behavior: "Needs follow-up" },
  { id: 3, student: "Linda Wachira", itemsMissing: 1, behavior: "Excellent" }
];

export default function PrefectDashboard() {
  return (
    <div className="space-y-8">
      <Topbar
        title="Prefect Command Center"
        subtitle="Monitor entrance inspections, financial clearance, and behavior notes in real time."
      />

      <div className="grid md:grid-cols-3 gap-4">
        <StatCard label="Items Checked" value="1,240" helper="Today" accent="teal" />
        <StatCard label="Pending Items" value="86" helper="12 students" accent="accent" />
        <StatCard label="Fees Outstanding" value="$2,180" helper="8 families" accent="gold" />
      </div>

      <SectionCard title="Entrance Inspections" subtitle="Students who require attention or follow-up.">
        <DataTable
          columns={[
            { key: "student", label: "Student" },
            {
              key: "itemsMissing",
              label: "Missing Items",
              render: (row) => <span className="font-semibold text-ink">{row.itemsMissing}</span>
            },
            {
              key: "behavior",
              label: "Behavior",
              render: (row) => (
                <Badge label={row.behavior} variant={row.behavior === "Excellent" ? "success" : "warning"} />
              )
            }
          ]}
          data={inspections}
        />
      </SectionCard>
    </div>
  );
}
