import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../components/Topbar.jsx";
import SectionCard from "../components/SectionCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import Modal from "../components/Modal.jsx";
import StudentSearchSelect from "../components/StudentSearchSelect.jsx";
import api from "../services/api.js";
import { useAuth } from "../contexts/AuthContext.jsx";

const EMPTY_RECORD = {
  rating: "3",
  tags: "",
  notes: ""
};

export default function Behavior() {
  const { user } = useAuth();
  const canEdit = user?.role !== "PARENT";
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_RECORD);
  const [saving, setSaving] = useState(false);

  const visibleStudents = useMemo(() => {
    if (user?.role === "PARENT") return students;
    return students.filter(
      (student) => student.enrollmentStatus === "APPROVED" || !student.enrollmentStatus
    );
  }, [students, user]);

  const loadStudents = async () => {
    try {
      const { data } = await api.get("/students");
      setStudents(data.students || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load students");
    }
  };

  const loadRecords = async (studentId) => {
    if (!studentId) return;
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/behavior/students/${studentId}`);
      setRecords(data.records || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load behavior records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (visibleStudents.length && !visibleStudents.find((s) => s._id === selectedStudentId)) {
      setSelectedStudentId(visibleStudents[0]._id);
    }
  }, [visibleStudents, selectedStudentId]);

  useEffect(() => {
    if (selectedStudentId) {
      loadRecords(selectedStudentId);
    }
  }, [selectedStudentId]);

  const rows = useMemo(() => {
    return records.map((record) => ({
      id: record._id,
      rating: `${record.rating}/5`,
      notes: record.notes || "-",
      tags: record.tags?.length ? record.tags.join(", ") : "-"
    }));
  }, [records]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedStudentId) return;
    setSaving(true);
    setError("");
    try {
      const payload = {
        rating: Number(form.rating),
        notes: form.notes.trim(),
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      };
      await api.post(`/behavior/students/${selectedStudentId}`, payload);
      setModalOpen(false);
      setForm(EMPTY_RECORD);
      await loadRecords(selectedStudentId);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to add record");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <Topbar
        title="Behavior Records"
        subtitle="Capture entrance behavior observations and follow-up actions."
        actions={
          canEdit ? (
            <button
              onClick={() => setModalOpen(true)}
              className="btn btn-primary"
            >
              Add Record
            </button>
          ) : null
        }
      />

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <SectionCard title="Entrance Observations" subtitle="Behavior notes recorded by the prefect team.">
        <div className="mb-4 flex flex-col md:flex-row md:items-center gap-3">
          <div className="w-full md:w-72">
            <StudentSearchSelect
              students={visibleStudents}
              selectedId={selectedStudentId}
              onSelect={setSelectedStudentId}
              placeholder="Search student"
            />
          </div>
          <p className="text-xs text-slate-500">Select a student to view records.</p>
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Loading behavior records...</p>
        ) : (
          <DataTable
            columns={[
              { key: "rating", label: "Rating" },
              {
                key: "notes",
                label: "Notes",
                render: (row) => <Badge label={row.notes} variant="info" />
              },
              { key: "tags", label: "Tags" }
            ]}
            data={rows}
          />
        )}
      </SectionCard>

      <Modal
        open={modalOpen}
        title="Add Behavior Record"
        subtitle="Log entrance behavior and notes for this student."
        onClose={() => setModalOpen(false)}
        actions={
          <>
            <button
              onClick={() => setModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="btn btn-primary"
            >
              {saving ? "Saving..." : "Save Record"}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Rating</label>
            <select
              value={form.rating}
              onChange={(event) => setForm((prev) => ({ ...prev, rating: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Tags</label>
            <input
              value={form.tags}
              onChange={(event) => setForm((prev) => ({ ...prev, tags: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              placeholder="Prepared, Polite"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Notes</label>
            <textarea
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              rows="3"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
