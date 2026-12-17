
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  MessageSquare,
  Ticket,
  Users,
  Settings,
  Headset,
  Bell,
  Search,
  LogOut,
  PlusCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./MainLayout.css";

const navigation = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
    allowedRoles: ["customer", "agent", "admin"],
  },
  {
    name: "Complaints",
    path: "/complaints",
    icon: MessageSquare,
    allowedRoles: ["customer", "agent", "admin"],
  },
  {
    name: "Submit Complaint",
    path: "/complaints/new",
    icon: PlusCircle,
    allowedRoles: ["customer", "admin"],
  },
  {
    name: "Tickets",
    path: "/tickets",
    icon: Ticket,
    allowedRoles: ["customer", "agent", "admin"],
  },
  {
    name: "Customers",
    path: "/customers",
    icon: Users,
    allowedRoles: ["agent", "admin"],
  },
];

function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const initials = user?.full_name
    ? user.full_name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  const visibleNavigation = navigation.filter(({ allowedRoles }) =>
    allowedRoles.includes(user?.role)
  );

  const roleName = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "User";

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Headset size={22} />
          </div>
          <span>ResolveAI</span>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {visibleNavigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={name}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            <Settings size={19} />
            <span>Settings</span>
          </NavLink>

          <div className="profile">
            <div className="avatar">{initials}</div>
            <div className="profile-info">
              <strong>{user?.full_name || "User"}</strong>
              <small>{roleName} Workspace</small>
            </div>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="search-box">
            <Search size={18} />
            <input placeholder="Search complaints, tickets..." />
          </div>

          <div className="topbar-actions">
            <button className="icon-button" aria-label="Notifications">
              <Bell size={20} />
            </button>
            <div className="topbar-avatar">{initials}</div>
          </div>
        </header>

        <section className="page-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default MainLayout;
