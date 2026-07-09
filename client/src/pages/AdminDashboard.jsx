import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import MetricCard from "../components/MetricCard.jsx";

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    Promise.all([api("/admin/summary"), api("/admin/users")]).then(([summaryData, userData]) => {
      setSummary(summaryData);
      setUsers(userData);
    });
  }, []);

  return (
    <section className="page-stack">
      <div className="metrics-grid">
        <MetricCard label="Users" value={summary?.users ?? "..."} tone="green" />
        <MetricCard label="Courses" value={summary?.courses ?? "..."} tone="blue" />
        <MetricCard label="Exams" value={summary?.exams ?? "..."} tone="orange" />
        <MetricCard label="Submissions" value={summary?.submissions ?? "..."} tone="red" />
      </div>
      <section className="panel">
        <h2>User Management</h2>
        <div className="table">
          <div className="table-row table-head"><span>Name</span><span>Email</span><span>Role</span><span>Status</span></div>
          {users.map((user) => (
            <div className="table-row" key={user._id}>
              <span>{user.name}</span>
              <span>{user.email}</span>
              <span className="pill">{user.role}</span>
              <span>{user.active ? "Active" : "Disabled"}</span>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}
