import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import PrefectDashboard from "./pages/PrefectDashboard.jsx";
import ParentDashboard from "./pages/ParentDashboard.jsx";
import Students from "./pages/Students.jsx";
import Checklist from "./pages/Checklist.jsx";
import Finance from "./pages/Finance.jsx";
import Behavior from "./pages/Behavior.jsx";
import Reports from "./pages/Reports.jsx";
import Analytics from "./pages/Analytics.jsx";
import Notifications from "./pages/Notifications.jsx";
import Users from "./pages/Users.jsx";
import Settings from "./pages/Settings.jsx";

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "ADMIN") return <Navigate to="/admin" replace />;
  if (user.role === "PREFECT") return <Navigate to="/prefect" replace />;
  return <Navigate to="/parent" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/students" element={<Students />} />
          <Route path="/finance" element={<Finance />} />

          <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          <Route element={<ProtectedRoute roles={["PREFECT", "ADMIN"]} />}>
            <Route path="/prefect" element={<PrefectDashboard />} />
            <Route path="/checklist" element={<Checklist />} />
            <Route path="/behavior" element={<Behavior />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/analytics" element={<Analytics />} />
          </Route>

          <Route element={<ProtectedRoute roles={["PARENT"]} />}>
            <Route path="/parent" element={<ParentDashboard />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
