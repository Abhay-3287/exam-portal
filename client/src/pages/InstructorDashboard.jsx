import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import MetricCard from "../components/MetricCard.jsx";

const emptyCourse = {
  title: "",
  description: "",
  category: "Web Development",
  level: "Beginner",
  published: true,
  lessons: [{ title: "Introduction", content: "Lesson notes", durationMinutes: 20 }]
};

export default function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);
  const [form, setForm] = useState(emptyCourse);

  async function load() {
    const [courseData, examData] = await Promise.all([api("/courses"), api("/exams")]);
    setCourses(courseData);
    setExams(examData);
  }

  useEffect(() => { load(); }, []);

  async function createCourse(event) {
    event.preventDefault();
    await api("/courses", { method: "POST", body: JSON.stringify(form) });
    setForm(emptyCourse);
    load();
  }

  return (
    <section className="page-stack">
      <div className="metrics-grid">
        <MetricCard label="My Courses" value={courses.length} tone="blue" />
        <MetricCard label="My Exams" value={exams.length} tone="green" />
        <MetricCard label="Published" value={courses.filter((course) => course.published).length} tone="orange" />
      </div>
      <section className="split-grid">
        <form className="panel form" onSubmit={createCourse}>
          <h2>Create Course</h2>
          <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
          <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
          <label>Category<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label>
          <button className="primary-button" type="submit"><Plus size={18} /> Add course</button>
        </form>
        <section className="panel">
          <h2>Course List</h2>
          <div className="item-list">
            {courses.map((course) => (
              <article key={course._id} className="list-item">
                <strong>{course.title}</strong>
                <span>{course.lessons.length} lessons - {course.published ? "Published" : "Draft"}</span>
              </article>
            ))}
          </div>
        </section>
      </section>
    </section>
  );
}
