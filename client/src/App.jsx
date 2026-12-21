import { Navigate, Outlet, Route, Routes } from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";

import DashboardLayout from "./components/layout/DashboardLayout";
import DashboardPage from "./pages/dashboard/DashboardPage";

import TicketListPage from "./pages/tickets/TicketListPage";

import CreateTicketPage from "./pages/tickets/CreateTicketPage";
import TicketDetailsPage from "./pages/tickets/TicketDetailsPage";

import EditTicketPage from "./pages/tickets/EditTicketPage";

const PublicOnlyRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="auth-loading">Loading ResolveIT...</div>;
  }

  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
};

const DashboardPlaceholder = () => {
  const { user, logout } = useAuth();

  return (
    <main className="dashboard-placeholder">
      <div>
        <span className="brand-mark">R</span>
        <h1>Welcome to ResolveIT, {user?.name}!</h1>
        <p>You are signed in as a {user?.role}.</p>
        <p>Your dashboard will be available in Stage 7C.</p>
        <button className="auth-submit" onClick={logout}>
          Log out
        </button>
      </div>
    </main>
  );
};

function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/tickets" element={<TicketListPage />} />
          <Route
            path="/tickets/assigned"
            element={<TicketListPage assignedOnly />}
          />
          <Route path="/tickets/new" element={<CreateTicketPage />} />
          <Route path="/tickets/:id" element={<TicketDetailsPage />} />
          <Route path="/tickets/:id/edit" element={<EditTicketPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
