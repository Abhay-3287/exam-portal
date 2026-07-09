import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { useAuth } from "../state/AuthContext.jsx";

export default function CoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => { api("/courses").then(setCourses); }, []);

  async function enroll(courseId) {
    await api(`/courses/${courseId}/enroll`, { method: "POST" });
    setMessage("Enrollment completed");
  }

  async function completeLesson(courseId, lessonId) {
    await api(`/courses/${courseId}/lessons/${lessonId}/complete`, { method: "POST" });
    setMessage("Lesson marked complete");
  }

  return (
    <section className="page-stack">
      <div className="section-title">
        <h2>Courses</h2>
        {message && <span className="success">{message}</span>}
      </div>
      <div className="course-grid">
        {courses.map((course) => (
          <article className="course-card" key={course._id}>
            <div>
              <span className="pill">{course.category}</span>
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <span className="muted">{course.level} - {course.lessons.length} lessons - {course.instructor?.name}</span>
            </div>
            {user.role === "student" && <button className="primary-button" onClick={() => enroll(course._id)}>Enroll</button>}
            <div className="lesson-list">
              {course.lessons.map((lesson) => (
                <div className="lesson-row" key={lesson._id}>
                  <div>
                    <strong>{lesson.title}</strong>
                    <span>{lesson.durationMinutes} minutes</span>
                  </div>
                  {user.role === "student" && (
                    <button className="icon-button" title="Complete lesson" onClick={() => completeLesson(course._id, lesson._id)}>
                      <CheckCircle2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
