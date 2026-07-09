import { BookOpenCheck, Clock3, GraduationCap, LineChart } from "lucide-react";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";

export default function AuthPage() {
  const { user, login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "student@learnexam.test",
    password: "password123",
    role: "student"
  });
  const [error, setError] = useState("");

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-copy">
        <div className="brand auth-hero-brand">
          <span className="brand-mark"><GraduationCap size={24} /></span>
          <span>LearnExam</span>
        </div>
        <h1>Teach, test, and track progress from one workspace.</h1>
        <div className="auth-highlights">
          <span><BookOpenCheck size={18} /> Course modules</span>
          <span><Clock3 size={18} /> Timed MCQ exams</span>
          <span><LineChart size={18} /> Progress reports</span>
        </div>
      </section>
      <section className="auth-panel">
        <div className="brand auth-brand">
          <span className="brand-mark"><GraduationCap size={24} /></span>
          <span>LearnExam</span>
        </div>
        <h1>Online Course and Exam Platform</h1>
        <p>Role-based learning, timed MCQ exams, progress tracking, and reports.</p>
        <form onSubmit={handleSubmit} className="form">
          <div className="segmented">
            <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Login</button>
            <button type="button" className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Register</button>
          </div>
          {mode === "register" && (
            <>
              <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
              <label>Role
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="student">Student</option>
                  <option value="instructor">Instructor</option>
                </select>
              </label>
            </>
          )}
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          {error && <p className="error">{error}</p>}
          <button className="primary-button wide-button" type="submit">{mode === "login" ? "Sign in" : "Create account"}</button>
        </form>
      </section>
    </main>
  );
}
