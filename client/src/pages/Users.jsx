import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../components/Topbar.jsx";
import SectionCard from "../components/SectionCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import Modal from "../components/Modal.jsx";
import api from "../services/api.js";

const EMPTY_FORM = {
  name: "",
  email: "",
  password: "",
  role: "PARENT",
  phone: ""
};

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/users");
      setUsers(data.users || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const rows = useMemo(() => {
    return users.map((user) => ({
      id: user._id,
      name: user.name,
      role: user.role,
      status: user.status === "active" ? "Active" : "Disabled"
    }));
  }, [users]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/users", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        phone: form.phone.trim() || undefined
      });
      setModalOpen(false);
      setForm(EMPTY_FORM);
      await loadUsers();
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to create user");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <Topbar
        title="User Management"
        subtitle="Create and manage prefects, parents, and admin accounts."
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="btn btn-primary"
          >
            Invite User
          </button>
        }
      />

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <SectionCard title="User Accounts" subtitle="Role-based access across the system.">
        {loading ? (
          <p className="text-sm text-slate-500">Loading users...</p>
        ) : (
          <DataTable
            columns={[
              { key: "name", label: "Name" },
              { key: "role", label: "Role" },
              {
                key: "status",
                label: "Status",
                render: (row) => <Badge label={row.status} variant={row.status === "Active" ? "success" : "neutral"} />
              }
            ]}
            data={rows}
          />
        )}
      </SectionCard>

      <Modal
        open={modalOpen}
        title="Invite User"
        subtitle="Create a new role-based account."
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
              {saving ? "Saving..." : "Create User"}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Name</label>
            <input
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              required
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              required
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              required
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Role</label>
              <select
                value={form.role}
                onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              >
                <option value="ADMIN">Admin</option>
                <option value="PREFECT">Prefect</option>
                <option value="PARENT">Parent</option>
              </select>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Phone</label>
              <input
                value={form.phone}
                onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
