import React from "react";
import Topbar from "../components/Topbar.jsx";
import StatCard from "../components/StatCard.jsx";
import SectionCard from "../components/SectionCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";

const checklist = [
  { id: 1, item: "School uniform", status: "Submitted" },
  { id: 2, item: "Shoes", status: "Missing" },
  { id: 3, item: "Mattress", status: "Submitted" }
];

export default function ParentDashboard() {
  return (
    <div className="space-y-8">
      <Topbar
        title="Parent Overview"
        subtitle="Stay informed about entrance compliance and finances for your student." 
      />

      <div className="grid md:grid-cols-3 gap-4">
        <StatCard label="Pocket Money" value="$120" helper="Balance" accent="teal" />
        <StatCard label="Checklist Status" value="80%" helper="2 items missing" accent="accent" />
        <StatCard label="Fees Outstanding" value="$35" helper="2 payments" accent="gold" />
      </div>

      <SectionCard title="Entrance Checklist" subtitle="Items still pending confirmation.">
        <DataTable
          columns={[
            { key: "item", label: "Item" },
            {
              key: "status",
              label: "Status",
              render: (row) => (
                <Badge label={row.status} variant={row.status === "Submitted" ? "success" : "danger"} />
              )
            }
          ]}
          data={checklist}
        />
      </SectionCard>
    </div>
  );
}
