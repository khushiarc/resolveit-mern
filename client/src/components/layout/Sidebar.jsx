import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  ClipboardList,
  UserRound,
  X,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const Sidebar = ({ mobileOpen, onClose }) => {
  const { user } = useAuth();

  const isAgent = user?.role === "agent";

  const links = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    ...(isAgent
      ? [
          {
            label: "All Tickets",
            path: "/tickets",
            icon: ClipboardList,
          },
          {
            label: "Assigned Tickets",
            path: "/tickets/assigned",
            icon: Ticket,
          },
        ]
      : [
          {
            label: "My Tickets",
            path: "/tickets",
            icon: Ticket,
          },
          {
            label: "Create Ticket",
            path: "/tickets/new",
            icon: PlusCircle,
          },
        ]),
  ];

  return (
    <>
      {mobileOpen && (
        <button
          className="sidebar-overlay"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-mark">R</span>
          <span>ResolveIT</span>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {links.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/dashboard" || path === "/tickets"}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user-icon">
            <UserRound size={19} />
          </div>

          <div className="sidebar-user-info">
            <strong>{user?.name || "User"}</strong>
            <span>{isAgent ? "Support Agent" : "Customer"}</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
