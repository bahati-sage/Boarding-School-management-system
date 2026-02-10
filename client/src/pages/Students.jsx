import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../components/Topbar.jsx";
import SectionCard from "../components/SectionCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import Modal from "../components/Modal.jsx";
import Stepper from "../components/Stepper.jsx";
import api from "../services/api.js";
import { useAuth } from "../contexts/AuthContext.jsx";

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  admissionNo: "",
  grade: "",
  dorm: "",
  gender: "O",
  dateOfBirth: ""
};

const STEPS = ["Basic", "Admission", "Additional"];

const STATUS_LABELS = {
  APPROVED: "Approved",
  PENDING: "Pending approval",
  REJECTED: "Rejected"
};

const STATUS_VARIANTS = {
  APPROVED: "success",
  PENDING: "warning",
  REJECTED: "danger"
};

export default function Students() {
  const { user } = useAuth();
  const canCreate = ["ADMIN", "PREFECT", "PARENT"].includes(user?.role || "");
  const canApprove = ["ADMIN", "PREFECT"].includes(user?.role || "");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentStep, setCurrentStep] = useState(0);

  const loadStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/students");
      setStudents(data.students || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const tableData = useMemo(() => {
    return students.map((student) => {
      return {
        id: student._id,
        admissionNo: student.admissionNo,
        name: `${student.firstName} ${student.lastName}`,
        grade: student.grade,
        dorm: student.dorm || "-",
        enrollmentStatus: student.enrollmentStatus || "APPROVED"
      };
    });
  }, [students]);

  const filteredRows = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return tableData;
    return tableData.filter((row) => {
      return (
        row.name.toLowerCase().includes(term) ||
        row.admissionNo?.toLowerCase().includes(term) ||
        row.grade?.toLowerCase().includes(term) ||
        row.dorm?.toLowerCase().includes(term)
      );
    });
  }, [tableData, searchTerm]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const resetWizard = () => {
    setCurrentStep(0);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        admissionNo: form.admissionNo.trim(),
        grade: form.grade.trim(),
        dorm: form.dorm.trim() || undefined,
        gender: form.gender,
        dateOfBirth: form.dateOfBirth || undefined
      };
      await api.post("/students", payload);
      setIsModalOpen(false);
      resetWizard();
      setNotice(
        user?.role === "PARENT"
          ? "Student submitted for approval. A prefect must approve before activation."
          : "Student added successfully."
      );
      await loadStudents();
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to add student");
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async (studentId) => {
    setError("");
    try {
      await api.patch(`/students/${studentId}/approve`);
      await loadStudents();
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to approve student");
    }
  };

  const pendingCount = students.filter((student) => student.enrollmentStatus === "PENDING").length;

  const canContinue = useMemo(() => {
    if (currentStep === 0) {
      return form.firstName.trim() && form.lastName.trim();
    }
    if (currentStep === 1) {
      return form.admissionNo.trim() && form.grade.trim();
    }
    return true;
  }, [currentStep, form]);

  return (
    <div className="space-y-8">
      <Topbar
        title="Students"
        subtitle="Search and manage student profiles, guardians, and compliance records."
        actions={
          canCreate ? (
            <button
              onClick={() => {
                setIsModalOpen(true);
                resetWizard();
              }}
              className="btn btn-primary"
            >
              Add Student
            </button>
          ) : null
        }
      />

      <SectionCard title="Student Registry" subtitle="Active students and entrance status overview.">
        <div className="mb-4 flex flex-col md:flex-row md:items-center gap-3">
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by name, admission number, grade"
            className="w-full md:w-80"
          />
          {canApprove && pendingCount > 0 ? (
            <p className="text-xs text-amber-600">Pending approvals: {pendingCount}</p>
          ) : null}
        </div>

        {notice ? <p className="text-sm text-emerald-600 mb-3">{notice}</p> : null}
        {error ? <p className="text-sm text-rose-600 mb-3">{error}</p> : null}
        {loading ? (
          <p className="text-sm text-slate-500">Loading students...</p>
        ) : (
          <DataTable
            columns={[
              { key: "admissionNo", label: "Admission" },
              { key: "name", label: "Student" },
              { key: "grade", label: "Grade" },
              { key: "dorm", label: "Dorm" },
              {
                key: "status",
                label: "Status",
                render: (row) => (
                  <Badge
                    label={STATUS_LABELS[row.enrollmentStatus] || row.enrollmentStatus}
                    variant={STATUS_VARIANTS[row.enrollmentStatus] || "neutral"}
                  />
                )
              },
              {
                key: "action",
                label: "Action",
                render: (row) => (
                  <button
                    onClick={() => handleApprove(row.id)}
                    disabled={!canApprove || row.enrollmentStatus !== "PENDING"}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                      row.enrollmentStatus === "PENDING" && canApprove
                        ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        : "border-slate-200 text-slate-400"
                    }`}
                  >
                    Approve
                  </button>
                )
              }
            ]}
            data={filteredRows}
          />
        )}
      </SectionCard>

      <Modal
        open={isModalOpen}
        title="Add New Student"
        subtitle={
          user?.role === "PARENT"
            ? "Submit student details for prefect approval."
            : "Enter core student details to create their profile."
        }
        onClose={() => setIsModalOpen(false)}
        actions={
          <>
            <button
              onClick={() => setIsModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            {currentStep > 0 ? (
              <button
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className="btn btn-secondary"
              >
                Back
              </button>
            ) : null}
            {currentStep < STEPS.length - 1 ? (
              <button
                onClick={() => setCurrentStep((prev) => prev + 1)}
                disabled={!canContinue}
                className={`btn ${canContinue ? "btn-primary" : "bg-slate-200 text-slate-400"}`}
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={saving || !canContinue}
                className="btn btn-primary"
              >
                {saving ? "Saving..." : "Create Student"}
              </button>
            )}
          </>
        }
      >
        <div className="mb-6">
          <Stepper steps={STEPS} currentStep={currentStep} />
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {currentStep === 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">First name</label>
                <input
                  value={form.firstName}
                  onChange={handleChange("firstName")}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
                  required
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Last name</label>
                <input
                  value={form.lastName}
                  onChange={handleChange("lastName")}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
                  required
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Gender</label>
                <select
                  value={form.gender}
                  onChange={handleChange("gender")}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
                >
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                  <option value="O">Other</option>
                </select>
              </div>
            </div>
          ) : null}

          {currentStep === 1 ? (
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Admission no</label>
                <input
                  value={form.admissionNo}
                  onChange={handleChange("admissionNo")}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
                  required
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Grade</label>
                <input
                  value={form.grade}
                  onChange={handleChange("grade")}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
                  required
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Dorm</label>
                <input
                  value={form.dorm}
                  onChange={handleChange("dorm")}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
                />
              </div>
            </div>
          ) : null}

          {currentStep === 2 ? (
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Date of birth</label>
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={handleChange("dateOfBirth")}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              />
            </div>
          ) : null}
        </form>
      </Modal>
    </div>
  );
}
