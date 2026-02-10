import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../components/Topbar.jsx";
import SectionCard from "../components/SectionCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import Modal from "../components/Modal.jsx";
import StudentSearchSelect from "../components/StudentSearchSelect.jsx";
import api from "../services/api.js";
import { useAuth } from "../contexts/AuthContext.jsx";

const EMPTY_ITEM = {
  name: "",
  category: "General",
  required: true
};

const STATUS_LABELS = {
  SUBMITTED: "Submitted",
  MISSING: "Missing",
  INCOMPLETE: "Incomplete"
};

const STATUS_VARIANTS = {
  SUBMITTED: "success",
  MISSING: "danger",
  INCOMPLETE: "warning"
};

export default function Checklist() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [checklist, setChecklist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [itemForm, setItemForm] = useState(EMPTY_ITEM);
  const [savingItem, setSavingItem] = useState(false);

  const visibleStudents = useMemo(() => {
    if (user?.role === "PARENT") return students;
    return students.filter(
      (student) => student.enrollmentStatus === "APPROVED" || !student.enrollmentStatus
    );
  }, [students, user]);

  const loadItems = async () => {
    try {
      const { data } = await api.get("/checklists/items");
      setItems(data.items || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load checklist items");
    }
  };

  const loadStudents = async () => {
    try {
      const { data } = await api.get("/students");
      setStudents(data.students || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load students");
    }
  };

  const loadChecklist = async (studentId) => {
    if (!studentId) return;
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/checklists/students/${studentId}`);
      setChecklist(data.checklist || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load student checklist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([loadItems(), loadStudents()]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (visibleStudents.length && !visibleStudents.find((s) => s._id === selectedStudentId)) {
      setSelectedStudentId(visibleStudents[0]._id);
    }
  }, [visibleStudents, selectedStudentId]);

  useEffect(() => {
    if (selectedStudentId) {
      loadChecklist(selectedStudentId);
    }
  }, [selectedStudentId]);

  const itemRows = useMemo(() => {
    return items.map((item) => ({
      id: item._id,
      item: item.name,
      category: item.category,
      required: item.required,
      status: item.active ? "Active" : "Inactive"
    }));
  }, [items]);

  const checklistRows = useMemo(() => {
    return checklist.map((entry) => ({
      id: entry._id,
      itemId: entry.itemId?._id,
      item: entry.itemId?.name || "Unknown",
      category: entry.itemId?.category || "General",
      status: entry.status
    }));
  }, [checklist]);

  const handleStatusChange = async (itemId, status) => {
    if (!selectedStudentId || !itemId) return;
    setChecklist((prev) =>
      prev.map((entry) =>
        entry.itemId?._id === itemId ? { ...entry, status } : entry
      )
    );
    try {
      await api.patch(`/checklists/students/${selectedStudentId}/items/${itemId}`, { status });
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to update checklist");
      loadChecklist(selectedStudentId);
    }
  };

  const handleCreateItem = async (event) => {
    event.preventDefault();
    setSavingItem(true);
    setError("");
    try {
      await api.post("/checklists/items", itemForm);
      setItemModalOpen(false);
      setItemForm(EMPTY_ITEM);
      await loadItems();
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to create checklist item");
    } finally {
      setSavingItem(false);
    }
  };

  return (
    <div className="space-y-8">
      <Topbar
        title="Entrance Checklist"
        subtitle="Define required items and monitor student submissions."
        actions={
          user?.role !== "PARENT" ? (
            <button
              onClick={() => setItemModalOpen(true)}
              className="btn btn-primary"
            >
              Add Item
            </button>
          ) : null
        }
      />

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <SectionCard
        title="Student Requirement Check"
        subtitle="Select a student and mark each requirement as brought or missing."
      >
        <div className="mb-4 flex flex-col md:flex-row md:items-center gap-3">
          <div className="w-full md:w-72">
            <StudentSearchSelect
              students={visibleStudents}
              selectedId={selectedStudentId}
              onSelect={setSelectedStudentId}
              placeholder="Search by name or admission"
            />
          </div>
          <p className="text-xs text-slate-500">
            Use OK for items brought and X for items missing.
          </p>
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Loading checklist...</p>
        ) : (
          <DataTable
            columns={[
              { key: "item", label: "Item" },
              { key: "category", label: "Category" },
              {
                key: "status",
                label: "Status",
                render: (row) => (
                  <Badge
                    label={STATUS_LABELS[row.status] || row.status}
                    variant={STATUS_VARIANTS[row.status] || "neutral"}
                  />
                )
              },
              {
                key: "actions",
                label: "Check",
                render: (row) => (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleStatusChange(row.itemId, "SUBMITTED")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                        row.status === "SUBMITTED"
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      }`}
                    >
                      OK
                    </button>
                    <button
                      onClick={() => handleStatusChange(row.itemId, "MISSING")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                        row.status === "MISSING"
                          ? "bg-rose-600 text-white border-rose-600"
                          : "border-rose-200 text-rose-700 hover:bg-rose-50"
                      }`}
                    >
                      X
                    </button>
                    <button
                      onClick={() => handleStatusChange(row.itemId, "INCOMPLETE")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                        row.status === "INCOMPLETE"
                          ? "bg-amber-500 text-white border-amber-500"
                          : "border-amber-200 text-amber-700 hover:bg-amber-50"
                      }`}
                    >
                      Inc
                    </button>
                  </div>
                )
              }
            ]}
            data={checklistRows}
          />
        )}
      </SectionCard>

      <SectionCard title="Checklist Items" subtitle="Items applied to all incoming students.">
        <DataTable
          columns={[
            { key: "item", label: "Item" },
            { key: "category", label: "Category" },
            {
              key: "required",
              label: "Required",
              render: (row) => <Badge label={row.required ? "Required" : "Optional"} variant="info" />
            },
            {
              key: "status",
              label: "Status",
              render: (row) => <Badge label={row.status} variant={row.status === "Active" ? "success" : "neutral"} />
            }
          ]}
          data={itemRows}
        />
      </SectionCard>

      <Modal
        open={itemModalOpen}
        title="Add Checklist Item"
        subtitle="Add a new requirement for all students."
        onClose={() => setItemModalOpen(false)}
        actions={
          <>
            <button
              onClick={() => setItemModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateItem}
              disabled={savingItem}
              className="btn btn-primary"
            >
              {savingItem ? "Saving..." : "Create Item"}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateItem} className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Item name</label>
            <input
              value={itemForm.name}
              onChange={(event) => setItemForm((prev) => ({ ...prev, name: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              required
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Category</label>
            <input
              value={itemForm.category}
              onChange={(event) => setItemForm((prev) => ({ ...prev, category: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              id="required"
              type="checkbox"
              checked={itemForm.required}
              onChange={(event) => setItemForm((prev) => ({ ...prev, required: event.target.checked }))}
            />
            <label htmlFor="required" className="text-sm text-slate-600">
              Required for entrance
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
}
