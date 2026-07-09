import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import CoursesPage from "./pages/CoursesPage.jsx";
import ExamPage from "./pages/ExamPage.jsx";
import InstructorDashboard from "./pages/InstructorDashboard.jsx";
import ReportsPage from "./pages/ReportsPage.jsx";
import StudentDashboard from "./pages/StudentDashboard.jsx";
import { useAuth } from "./state/AuthContext.jsx";

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "admin") return <Navigate to="/admin" replace />;
  if (user.role === "instructor") return <Navigate to="/instructor" replace />;
  return <Navigate to="/student" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="/" element={<HomeRedirect />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/instructor" element={<InstructorDashboard />} />
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/reports" element={<ReportsPage />} />
      </Route>
      <Route path="/exam/:id" element={<ProtectedRoute role="student"><ExamPage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
