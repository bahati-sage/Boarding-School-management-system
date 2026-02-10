import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../components/Topbar.jsx";
import SectionCard from "../components/SectionCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import Modal from "../components/Modal.jsx";
import StudentSearchSelect from "../components/StudentSearchSelect.jsx";
import api from "../services/api.js";
import { useAuth } from "../contexts/AuthContext.jsx";

const EMPTY_FEE = {
  name: "",
  amount: "",
  currency: "USD",
  required: true
};

const STATUS_VARIANTS = {
  PAID: "success",
  PARTIAL: "warning",
  UNPAID: "danger"
};

export default function Finance() {
  const { user } = useAuth();
  const isPrivileged = user?.role !== "PARENT";
  const [fees, setFees] = useState([]);
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feeModalOpen, setFeeModalOpen] = useState(false);
  const [feeForm, setFeeForm] = useState(EMPTY_FEE);
  const [savingFee, setSavingFee] = useState(false);

  const visibleStudents = useMemo(() => {
    if (!isPrivileged) return students;
    return students.filter(
      (student) => student.enrollmentStatus === "APPROVED" || !student.enrollmentStatus
    );
  }, [students, isPrivileged]);

  const loadFees = async () => {
    try {
      const { data } = await api.get("/finance/fees");
      setFees(data.fees || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load fees");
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

  const loadPayments = async (studentId) => {
    try {
      if (isPrivileged) {
        const { data } = await api.get("/finance/payments");
        setPayments(data.payments || []);
      } else if (studentId) {
        const { data } = await api.get(`/finance/students/${studentId}`);
        setPayments(data.payments || []);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load payments");
    }
  };

  useEffect(() => {
    Promise.all([loadFees(), loadStudents()]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (visibleStudents.length && !visibleStudents.find((s) => s._id === selectedStudentId)) {
      setSelectedStudentId(visibleStudents[0]._id);
    }
  }, [visibleStudents, selectedStudentId]);

  useEffect(() => {
    if (isPrivileged || selectedStudentId) {
      loadPayments(selectedStudentId);
    }
  }, [isPrivileged, selectedStudentId]);

  const feeRows = useMemo(() => {
    return fees.map((fee) => ({
      id: fee._id,
      name: fee.name,
      amount: `${fee.currency || "USD"} ${fee.amount}`,
      status: fee.active ? "Active" : "Inactive"
    }));
  }, [fees]);

  const studentMap = useMemo(() => {
    return new Map(students.map((student) => [student._id, student]));
  }, [students]);

  const paymentRows = useMemo(() => {
    const filtered = isPrivileged && selectedStudentId
      ? payments.filter((p) => (p.studentId?._id || p.studentId) === selectedStudentId)
      : payments;

    return filtered.map((payment) => {
      const student = payment.studentId;
      const fallbackStudent = studentMap.get(selectedStudentId);
      return {
        id: payment._id,
        studentName: student
          ? `${student.firstName} ${student.lastName}`
          : fallbackStudent
            ? `${fallbackStudent.firstName} ${fallbackStudent.lastName}`
            : "-",
        feeName: payment.feeId?.name || "-",
        status: payment.status,
        feeAmount: payment.feeId?.amount,
        feeId: payment.feeId?._id || payment.feeId,
        studentId: student?._id || payment.studentId || selectedStudentId
      };
    });
  }, [payments, selectedStudentId, studentMap, isPrivileged]);

  const handleMarkPaid = async (row) => {
    if (!row.studentId || !row.feeId) return;
    try {
      await api.patch(`/finance/students/${row.studentId}/fees/${row.feeId}`, {
        amountPaid: row.feeAmount || 0,
        status: "PAID",
        method: "cash"
      });
      await loadPayments(selectedStudentId);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to update payment");
    }
  };

  const handleCreateFee = async (event) => {
    event.preventDefault();
    setSavingFee(true);
    setError("");
    try {
      await api.post("/finance/fees", {
        name: feeForm.name,
        amount: Number(feeForm.amount),
        currency: feeForm.currency,
        required: feeForm.required
      });
      setFeeModalOpen(false);
      setFeeForm(EMPTY_FEE);
      await loadFees();
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to create fee");
    } finally {
      setSavingFee(false);
    }
  };

  return (
    <div className="space-y-8">
      <Topbar
        title="Financial Requirements"
        subtitle="Track required fees, payments, and outstanding balances."
        actions={
          isPrivileged ? (
            <button
              onClick={() => setFeeModalOpen(true)}
              className="btn btn-primary"
            >
              Add Fee
            </button>
          ) : null
        }
      />

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <SectionCard title="Required Fees" subtitle="Configured by the prefect and applied to all students.">
        {loading ? (
          <p className="text-sm text-slate-500">Loading fees...</p>
        ) : (
          <DataTable
            columns={[
              { key: "name", label: "Fee" },
              { key: "amount", label: "Amount" },
              {
                key: "status",
                label: "Status",
                render: (row) => <Badge label={row.status} variant={row.status === "Active" ? "success" : "neutral"} />
              }
            ]}
            data={feeRows}
          />
        )}
      </SectionCard>

      <SectionCard title="Payments" subtitle="Payments logged during entrance week.">
        <div className="mb-4 flex flex-col md:flex-row md:items-center gap-3">
          <div className="w-full md:w-72">
            <StudentSearchSelect
              students={visibleStudents}
              selectedId={selectedStudentId}
              onSelect={setSelectedStudentId}
              placeholder="Search student"
            />
          </div>
          <p className="text-xs text-slate-500">
            {isPrivileged ? "Filter payments by student." : "Viewing your student payments."}
          </p>
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Loading payments...</p>
        ) : (
          <DataTable
            columns={[
              { key: "studentName", label: "Student" },
              { key: "feeName", label: "Fee" },
              {
                key: "status",
                label: "Status",
                render: (row) => <Badge label={row.status} variant={STATUS_VARIANTS[row.status] || "neutral"} />
              },
              {
                key: "action",
                label: "Action",
                render: (row) => (
                  <button
                    onClick={() => handleMarkPaid(row)}
                    disabled={!isPrivileged || row.status === "PAID"}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                      row.status === "PAID"
                        ? "border-slate-200 text-slate-400"
                        : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                    }`}
                  >
                    Mark paid
                  </button>
                )
              }
            ]}
            data={paymentRows}
          />
        )}
      </SectionCard>

      <Modal
        open={feeModalOpen}
        title="Add Fee"
        subtitle="Create a new required payment for all students."
        onClose={() => setFeeModalOpen(false)}
        actions={
          <>
            <button
              onClick={() => setFeeModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateFee}
              disabled={savingFee}
              className="btn btn-primary"
            >
              {savingFee ? "Saving..." : "Create Fee"}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateFee} className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Fee name</label>
            <input
              value={feeForm.name}
              onChange={(event) => setFeeForm((prev) => ({ ...prev, name: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              required
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Amount</label>
              <input
                type="number"
                min="0"
                value={feeForm.amount}
                onChange={(event) => setFeeForm((prev) => ({ ...prev, amount: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
                required
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Currency</label>
              <input
                value={feeForm.currency}
                onChange={(event) => setFeeForm((prev) => ({ ...prev, currency: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="fee-required"
              type="checkbox"
              checked={feeForm.required}
              onChange={(event) => setFeeForm((prev) => ({ ...prev, required: event.target.checked }))}
            />
            <label htmlFor="fee-required" className="text-sm text-slate-600">
              Required for entrance
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
}
