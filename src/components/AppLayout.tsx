import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, FolderKanban, ListTodo, LogOut, Plus, PanelLeftClose } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import { Button } from "./ui";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const title = location.pathname.startsWith("/projects") ? "Projects" : location.pathname.startsWith("/tasks") ? "Tasks" : "Overview";

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">M</div>{!collapsed && <span>mini<span className="brand-light">task</span></span>}</div>
        <div className="workspace-label">{!collapsed && "WORKSPACE"}</div>
        <nav className="nav-list">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><LayoutDashboard size={18}/>{!collapsed && "Overview"}</NavLink>
          <NavLink to="/projects" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><FolderKanban size={18}/>{!collapsed && "Projects"}</NavLink>
          <NavLink to="/tasks" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><ListTodo size={18}/>{!collapsed && "All tasks"}</NavLink>
        </nav>
        <div className="sidebar-bottom">
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}><PanelLeftClose size={17}/>{!collapsed && "Collapse sidebar"}</button>
          <div className="profile">
            <div className="avatar">{user?.full_name?.slice(0, 1).toUpperCase() || "U"}</div>
            {!collapsed && <div className="profile-info"><strong>{user?.full_name}</strong><span>{user?.email}</span></div>}
            {!collapsed && <button className="icon-btn" title="Log out" onClick={handleLogout}><LogOut size={17}/></button>}
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div><div className="breadcrumb">Workspace <span>/</span> {title}</div><h1>{title}</h1></div>
          <div className="topbar-right"><div className="online-dot"/><span>Workspace active</span><div className="avatar small">{user?.full_name?.slice(0,1).toUpperCase()}</div></div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
