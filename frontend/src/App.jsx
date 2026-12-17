
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./components/common/ProtectedRoute";
import RoleProtectedRoute from "./components/common/RoleProtectedRoute";

import MainLayout from "./components/layout/MainLayout";

import Dashboard from "./pages/Dashboard";
import SubmitComplaint from "./pages/SubmitComplaint";
import Complaints from "./pages/Complaints";
import ComplaintDetails from "./pages/ComplaintDetails";
import Tickets from "./pages/Tickets";
import Customers from "./pages/Customers";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Settings from "./pages/Settings";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* All authenticated users */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              {/* Settings: accessible to all roles */}
              <Route path="/settings" element={<Settings />} />

              {/* Dashboard: Customer, Agent, Admin */}
              <Route element={
                <RoleProtectedRoute
                  allowedRoles={["customer", "agent", "admin"]}
                />
              }>
                <Route path="/" element={<Dashboard />} />
              </Route>

              {/* Submit complaint: Customer, Admin */}
              <Route element={
                <RoleProtectedRoute
                  allowedRoles={["customer", "admin"]}
                />
              }>
                <Route
                  path="/complaints/new"
                  element={<SubmitComplaint />}
                />
              </Route>

              {/* Complaints: Customer, Agent, Admin */}
              <Route element={
                <RoleProtectedRoute
                  allowedRoles={["customer", "agent", "admin"]}
                />
              }>
                <Route path="/complaints" element={<Complaints />} />
                <Route
                  path="/complaints/:id"
                  element={<ComplaintDetails />}
                />
              </Route>

              {/* Tickets: Customer, Agent, Admin */}
              <Route element={
                <RoleProtectedRoute
                  allowedRoles={["customer", "agent", "admin"]}
                />
              }>
                <Route path="/tickets" element={<Tickets />} />
              </Route>

              {/* Customers: Agent, Admin */}
              <Route element={
                <RoleProtectedRoute
                  allowedRoles={["agent", "admin"]}
                />
              }>
                <Route path="/customers" element={<Customers />} />
              </Route>

            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
