import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../components/Topbar.jsx";
import SectionCard from "../components/SectionCard.jsx";
import StatCard from "../components/StatCard.jsx";
import Badge from "../components/Badge.jsx";
import api from "../services/api.js";

function ChartFrame({ ticks, children }) {
  return (
    <div className="grid grid-cols-[44px_1fr] gap-3">
      <div className="flex flex-col justify-between text-xs text-slate-400">
        {ticks.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>
      <div className="relative h-44 rounded-2xl bg-white/70 border border-slate-100">
        <div className="absolute inset-0 grid grid-rows-6">
          {ticks.map((tick, index) => (
            <div key={`${tick}-${index}`} className="border-b border-slate-100" />
          ))}
        </div>
        <div className="absolute inset-0 px-4 pb-4 pt-3">{children}</div>
      </div>
    </div>
  );
}

function BarChart({ items }) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);
  const tickMax = Math.max(10, Math.ceil(maxValue / 5) * 5);
  const ticks = Array.from({ length: 6 }, (_, index) => tickMax - index * (tickMax / 5));

  return (
    <div>
      <ChartFrame ticks={ticks}>
        <div className="h-full flex items-end gap-4">
          {items.map((item) => (
            <div key={item.label} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex items-end h-full">
                <div
                  className={`w-full rounded-t-xl ${item.color}`}
                  style={{ height: `${Math.round((item.value / tickMax) * 100)}%` }}
                  title={`${item.label}: ${item.value}`}
                />
              </div>
              <span className="text-xs text-slate-500 font-semibold">{item.label}</span>
            </div>
          ))}
        </div>
      </ChartFrame>
    </div>
  );
}

function ProgressBar({ label, value, max, color = "bg-emerald-500" }) {
  const percent = max ? Math.round((value / max) * 100) : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-slate-100">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default function Analytics() {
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
      setError(err?.response?.data?.message || "Unable to load analytics");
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

  const behaviorAverage = useMemo(() => {
    return behaviorStats?.averageRating ? Number(behaviorStats.averageRating.toFixed(1)) : 0;
  }, [behaviorStats]);

  const checklistBars = useMemo(() => {
    if (!entranceStats) return [];
    return [
      { label: "Submitted", value: entranceStats.totalSubmitted || 0, color: "bg-emerald-500" },
      { label: "Missing", value: entranceStats.totalMissing || 0, color: "bg-rose-500" },
      { label: "Incomplete", value: entranceStats.totalIncomplete || 0, color: "bg-amber-400" }
    ];
  }, [entranceStats]);

  const financeBars = useMemo(() => {
    const byStatus = { PAID: 0, PARTIAL: 0, UNPAID: 0 };
    financialSummary.forEach((item) => {
      byStatus[item._id] = item.count || 0;
    });
    return [
      { label: "Paid", value: byStatus.PAID, color: "bg-emerald-500" },
      { label: "Partial", value: byStatus.PARTIAL, color: "bg-amber-400" },
      { label: "Unpaid", value: byStatus.UNPAID, color: "bg-rose-500" }
    ];
  }, [financialSummary]);

  return (
    <div className="space-y-8">
      <Topbar
        title="Analytics"
        subtitle="System-wide performance, compliance, and financial insights."
      />

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <div className="grid md:grid-cols-3 gap-4">
        <StatCard
          label="Compliance Rate"
          value={loading ? "-" : `${complianceRate}%`}
          helper="Entrance checklist"
          accent="teal"
        />
        <StatCard
          label="Fees Collected"
          value={loading ? "-" : `$${feesCollected.toLocaleString()}`}
          helper="Paid total"
          accent="gold"
        />
        <StatCard
          label="Avg Behavior"
          value={loading ? "-" : `${behaviorAverage}/5`}
          helper="Observations"
          accent="accent"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard title="Entrance Compliance" subtitle="Checklist status across all students.">
          {loading ? <p className="text-sm text-slate-500">Loading chart...</p> : <BarChart items={checklistBars} />}
          {entranceStats ? (
            <div className="mt-4 space-y-3">
              <ProgressBar
                label="Checklist completion"
                value={entranceStats.totalSubmitted}
                max={
                  entranceStats.totalStudents *
                  (entranceStats.totalChecklistItems || 1)
                }
                color="bg-emerald-500"
              />
            </div>
          ) : null}
        </SectionCard>

        <SectionCard title="Financial Coverage" subtitle="Payment status distribution.">
          {loading ? <p className="text-sm text-slate-500">Loading chart...</p> : <BarChart items={financeBars} />}
        </SectionCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard title="Most Missing Items" subtitle="Top checklist gaps to address.">
          {loading ? (
            <p className="text-sm text-slate-500">Loading items...</p>
          ) : (
            <div className="space-y-3">
              {missingItems.length ? (
                missingItems.map((item) => (
                  <div key={item.itemId} className="flex items-center justify-between">
                    <p className="text-sm text-ink">{item.name}</p>
                    <Badge label={`${item.count} missing`} variant="warning" />
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No missing items reported.</p>
              )}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Behavior Signals" subtitle="Most frequent behavior tags.">
          {loading ? (
            <p className="text-sm text-slate-500">Loading behavior analytics...</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {behaviorStats?.topTags?.length ? (
                behaviorStats.topTags.map((tag) => (
                  <span key={tag._id} className="tag">
                    {tag._id} · {tag.count}
                  </span>
                ))
              ) : (
                <p className="text-sm text-slate-500">No tags recorded yet.</p>
              )}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
