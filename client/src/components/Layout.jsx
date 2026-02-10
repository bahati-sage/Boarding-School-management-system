import React from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import Sidebar from "./Sidebar.jsx";

export default function Layout() {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="pt-24 px-3 sm:px-4 pb-6 lg:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
          <Sidebar />
          <div className="flex flex-col gap-8">
            <Outlet />
            <footer className="text-xs text-slate-400 text-center">
              © 2026 Boarding School Systems. All rights reserved.
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
