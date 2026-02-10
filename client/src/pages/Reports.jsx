import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../components/Topbar.jsx";
import SectionCard from "../components/SectionCard.jsx";
import StatCard from "../components/StatCard.jsx";
import api from "../services/api.js";

export default function Reports() {
  const [entranceStats, setEntranceStats] = useState(null);
  const [missingItems, setMissingItems] = useState([]);
  const [financialSummary, setFinancialSummary] = useState([]);
  const [behaviorStats, setBehaviorStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = async () => {
    setLoading(true);
    setError("");
    try {
      const [entrance, missing, financial, behavior] = await Promise.all([
        api.get("/reports/entrance"),
        api.get("/reports/missing-items"),
        api.get("/reports/financial-summary"),
        api.get("/reports/behavior")
      ]);

      setEntranceStats(entrance.data);
      setMissingItems(missing.data.missingItems || []);
      setFinancialSummary(financial.data.summary || []);
      setBehaviorStats(behavior.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const complianceRate = useMemo(() => {
    if (!entranceStats) return 0;
    const totalChecks = entranceStats.totalStudents * entranceStats.totalChecklistItems;
    return totalChecks ? Math.round((entranceStats.totalSubmitted / totalChecks) * 100) : 0;
  }, [entranceStats]);

  const feesCollected = useMemo(() => {
    const paid = financialSummary.find((item) => item._id === "PAID");
    return paid?.total || 0;
  }, [financialSummary]);

  const behaviorAlerts = useMemo(() => {
    return behaviorStats?.totalRecords || 0;
  }, [behaviorStats]);

  const downloadPdf = async () => {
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
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to download report");
    }
  };

  return (
    <div className="space-y-8">
      <Topbar
        title="Reports & Analytics"
        subtitle="Generate entrance compliance, finance, and behavior reports."
        actions={
          <button onClick={downloadPdf} className="btn btn-primary">
            Download PDF
          </button>
        }
      />

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <div className="grid md:grid-cols-3 gap-4">
        <StatCard
          label="Checklist Compliance"
          value={loading ? "-" : `${complianceRate}%`}
          helper="This term"
          accent="teal"
        />
        <StatCard
          label="Fees Collected"
          value={loading ? "-" : `$${feesCollected.toLocaleString()}`}
          helper="Total paid"
          accent="gold"
        />
        <StatCard
          label="Behavior Alerts"
          value={loading ? "-" : `${behaviorAlerts}`}
          helper="Records logged"
          accent="accent"
        />
      </div>

      <SectionCard
        title="Insights"
        subtitle="Most common missing items and payment bottlenecks."
      >
        {loading ? (
          <p className="text-sm text-slate-500">Loading insights...</p>
        ) : (
          <ul className="list-disc ml-5 space-y-3 text-sm text-slate-600">
            <li>
              Most common missing items: {missingItems.map((item) => item.name).join(", ") || "-"}.
            </li>
            <li>Checklist missing count: {entranceStats?.totalMissing || 0}.</li>
            <li>Behavior average rating: {behaviorStats?.averageRating?.toFixed(1) || 0}.</li>
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
