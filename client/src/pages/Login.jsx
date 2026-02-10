import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

const DEMO_USERS = {
  ADMIN: "admin@boarding.edu",
  PREFECT: "prefect@boarding.edu",
  PARENT: "grace.njeri@example.com"
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    setEmail(DEMO_USERS[role]);
    setPassword(role === "PARENT" ? "Parent123!" : role === "PREFECT" ? "Prefect123!" : "Admin123!");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-4xl w-full grid md:grid-cols-[1.1fr_0.9fr] gap-6">
        <div className="glass-panel card-border rounded-3xl p-8 shadow-lift">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Boarding School</p>
          <h1 className="text-3xl font-semibold text-ink mt-2">Student Management System</h1>
          <p className="text-sm text-slate-500 mt-3">
            Track entrance compliance, financial requirements, and student wellbeing in one secure platform.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Email</label>
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-ink/20"
                placeholder="you@school.edu"
                required
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Password</label>
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-ink/20"
                placeholder="••••••••"
                required
              />
            </div>
            {error ? <p className="text-sm text-rose-600">{error}</p> : null}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full py-3"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
        <div className="glass-panel card-border rounded-3xl p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-ink">Demo access</h2>
          <p className="text-sm text-slate-500 mt-2">
            Use seeded accounts to preview each role's dashboard.
          </p>
          <div className="mt-6 space-y-3">
            <button
              onClick={() => fillDemo("ADMIN")}
              className="btn btn-secondary w-full justify-start px-4 py-3"
            >
              <p className="text-sm font-semibold text-ink">School Master</p>
              <p className="text-xs text-slate-500">admin@boarding.edu</p>
            </button>
            <button
              onClick={() => fillDemo("PREFECT")}
              className="btn btn-secondary w-full justify-start px-4 py-3"
            >
              <p className="text-sm font-semibold text-ink">School Prefect</p>
              <p className="text-xs text-slate-500">prefect@boarding.edu</p>
            </button>
            <button
              onClick={() => fillDemo("PARENT")}
              className="btn btn-secondary w-full justify-start px-4 py-3"
            >
              <p className="text-sm font-semibold text-ink">Parent</p>
              <p className="text-xs text-slate-500">grace.njeri@example.com</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
