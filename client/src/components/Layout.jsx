import { BarChart3, BookOpen, GraduationCap, LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";

export default function Layout() {
  const { user, logout } = useAuth();
  const home = user.role === "admin" ? "/admin" : user.role === "instructor" ? "/instructor" : "/student";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand brand-block">
          <span className="brand-mark"><GraduationCap size={24} /></span>
          <span>
            LearnExam
            <small>Course and exam suite</small>
          </span>
        </div>
        <nav>
          <NavLink to={home}><LayoutDashboard size={18} /> Dashboard</NavLink>
          <NavLink to="/courses"><BookOpen size={18} /> Courses</NavLink>
          <NavLink to="/reports"><BarChart3 size={18} /> Reports</NavLink>
        </nav>
        <div className="sidebar-note">
          <ShieldCheck size={18} />
          <span>Secure role access</span>
        </div>
        <button className="ghost-button" onClick={logout}><LogOut size={18} /> Sign out</button>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">{user.role}</p>
            <h1>Welcome, {user.name}</h1>
          </div>
          <div className="user-chip">
            <span>{user.name.slice(0, 1).toUpperCase()}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
