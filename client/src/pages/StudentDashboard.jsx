import { Clock, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import MetricCard from "../components/MetricCard.jsx";
import ProgressBar from "../components/ProgressBar.jsx";

export default function StudentDashboard() {
  const [progress, setProgress] = useState([]);
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    Promise.all([api("/courses/student/progress"), api("/exams"), api("/exams/student/submissions")])
      .then(([progressData, examData, submissionData]) => {
        setProgress(progressData);
        setExams(examData);
        setSubmissions(submissionData);
      });
  }, []);

  return (
    <section className="page-stack">
      <div className="metrics-grid">
        <MetricCard label="Enrolled Courses" value={progress.length} tone="blue" />
        <MetricCard label="Available Exams" value={exams.length} tone="orange" />
        <MetricCard label="Completed Exams" value={submissions.length} tone="green" />
      </div>
      <section className="split-grid">
        <section className="panel">
          <h2>Learning Progress</h2>
          <div className="item-list">
            {progress.map((item) => (
              <article className="list-item" key={item.id}>
                <strong>{item.course.title}</strong>
                <span>{item.completedLessons}/{item.totalLessons} lessons complete</span>
                <ProgressBar value={item.percentage} />
              </article>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>Exam Engine</h2>
          <div className="item-list">
            {exams.map((exam) => (
              <article className="list-item action-row" key={exam._id}>
                <div>
                  <strong>{exam.title}</strong>
                  <span><Clock size={15} /> {exam.durationMinutes} min - {exam.questions.length} questions</span>
                </div>
                <Link className="icon-button" to={`/exam/${exam._id}`} title="Start exam"><Play size={18} /></Link>
              </article>
            ))}
          </div>
        </section>
      </section>
    </section>
  );
}
