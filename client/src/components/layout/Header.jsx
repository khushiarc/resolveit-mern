import { Menu, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <button
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div>
          <h2>Workspace</h2>
          <p>Manage your support activities</p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-user">
          <div className="header-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="header-user-details">
            <strong>{user?.name || "User"}</strong>
            <span>{user?.role === "agent" ? "Agent" : "Customer"}</span>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
          title="Log out"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
