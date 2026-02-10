import React from "react";
import Topbar from "../components/Topbar.jsx";
import StatCard from "../components/StatCard.jsx";
import SectionCard from "../components/SectionCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import api from "../services/api.js";

const recentAdmissions = [
  { id: 1, student: "Amina Kariuki", grade: "Form 1", status: "Complete" },
  { id: 2, student: "Brian Okello", grade: "Form 2", status: "Pending" },
  { id: 3, student: "Linda Wachira", grade: "Form 3", status: "Complete" }
];

export default function AdminDashboard() {
  const handleDownload = async () => {
    try {
      const response = await api.get("/reports/entrance/pdf", { responseType: "blob" });
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "entrance-report.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download report", error);
    }
  };

  return (
    <div className="space-y-8">
      <Topbar
        title="School Master Overview"
        subtitle="Full visibility into entrance compliance, fees, and student wellbeing."
      />

      <div className="grid md:grid-cols-3 gap-4">
        <StatCard label="Total Students" value="428" helper="+12 this term" accent="teal" />
        <StatCard label="Compliance Rate" value="92%" helper="+4%" accent="gold" />
        <StatCard label="Outstanding Fees" value="$4,320" helper="19 parents" accent="accent" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard
          title="Entrance Workflow"
          subtitle="Track critical steps for the arriving cohort."
          action={
            <button
              onClick={handleDownload}
              className="btn btn-primary"
            >
              Export PDF
            </button>
          }
        >
          <div className="space-y-4 text-sm text-slate-600">
            <div className="flex items-center justify-between">
              <span>Checklist completion</span>
              <span className="font-semibold text-ink">92%</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Financial clearance</span>
              <span className="font-semibold text-ink">87%</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Behavior screening</span>
              <span className="font-semibold text-ink">96%</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Recent Admissions" subtitle="Latest students checked in this week.">
          <DataTable
            columns={[
              { key: "student", label: "Student" },
              { key: "grade", label: "Grade" },
              {
                key: "status",
                label: "Status",
                render: (row) => (
                  <Badge label={row.status} variant={row.status === "Complete" ? "success" : "warning"} />
                )
              }
            ]}
            data={recentAdmissions}
          />
        </SectionCard>
      </div>
    </div>
  );
}
