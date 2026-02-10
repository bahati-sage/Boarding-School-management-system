import React, { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { NAV_ITEMS } from "../constants/navigation.js";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const items = useMemo(() => NAV_ITEMS[user?.role] || [], [user]);

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-white/80 backdrop-blur border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
        <div className="h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-ink text-white flex items-center justify-center font-semibold">
              BS
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Boarding School</p>
              <h2 className="text-sm font-semibold text-ink">Student Management</h2>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-2">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-xl text-xs font-semibold transition ${
                    isActive ? "bg-ink text-white" : "text-slate-600 hover:bg-slate-50"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden md:block text-right">
              <p className="text-xs text-slate-400">{user?.role}</p>
              <p className="text-sm font-semibold text-ink">{user?.name}</p>
            </div>
            <button onClick={logout} className="btn btn-outline hidden md:inline-flex">
              Sign out
            </button>
            <button
              onClick={() => setOpen((prev) => !prev)}
              className="md:hidden btn btn-outline"
              aria-label="Toggle menu"
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </div>

      {open ? (
        <div className="md:hidden border-t border-slate-100 bg-white/95">
          <div className="px-4 py-4 space-y-2">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2 rounded-xl text-sm font-semibold transition ${
                    isActive ? "bg-ink text-white" : "text-slate-600 hover:bg-slate-50"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-400">{user?.role}</p>
              <p className="text-sm font-semibold text-ink">{user?.name}</p>
              <button onClick={logout} className="btn btn-outline w-full mt-3">
                Sign out
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
