import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { NAV_ITEMS } from "../constants/navigation.js";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const items = NAV_ITEMS[user?.role] || [];

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 gap-6 p-6 glass-panel shadow-soft rounded-3xl lg:sticky lg:top-24 h-fit">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Boarding School</p>
        <h2 className="text-2xl font-semibold text-ink">Student Management</h2>
      </div>
      <nav className="flex flex-col gap-2">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `px-4 py-2 rounded-xl text-sm font-medium transition ${
                isActive
                  ? "bg-ink text-white shadow-soft"
                  : "text-slate-600 hover:bg-white/70"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto border-t border-slate-200 pt-4">
        <p className="text-sm font-medium text-ink">{user?.name}</p>
        <p className="text-xs text-slate-500">{user?.role}</p>
        <button onClick={logout} className="mt-3 btn btn-muted">
          Sign out
        </button>
      </div>
    </aside>
  );
}
