import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import ProgressBar from "../components/ProgressBar.jsx";
import { useAuth } from "../state/AuthContext.jsx";

export default function ReportsPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api(user.role === "student" ? "/reports/student" : "/reports/overview").then(setData);
  }, [user.role]);

  if (!data) return <section className="panel">Loading reports...</section>;

  if (user.role === "student") {
    return (
      <section className="page-stack">
        <section className="panel">
          <h2>My Exam Results</h2>
          <div className="table">
            <div className="table-row table-head"><span>Exam</span><span>Course</span><span>Score</span><span>Status</span></div>
            {data.submissions.map((item) => (
              <div className="table-row" key={item._id}>
                <span>{item.exam.title}</span><span>{item.course.title}</span><span>{item.percentage}%</span><span>{item.passed ? "Passed" : "Needs review"}</span>
              </div>
            ))}
          </div>
        </section>
      </section>
    );
  }

  return (
    <section className="page-stack">
      <section className="panel">
        <h2>Exam Analytics</h2>
        <div className="table">
          <div className="table-row table-head"><span>Exam</span><span>Attempts</span><span>Average</span><span>Pass Rate</span></div>
          {data.examAnalytics.map((exam) => (
            <div className="table-row" key={exam.examId}>
              <span>{exam.title}</span><span>{exam.attempts}</span><span>{exam.average}%</span><span>{exam.passRate}%</span>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Student Progress</h2>
        <div className="item-list">
          {data.courseProgress.map((item, index) => (
            <article className="list-item" key={`${item.student._id}-${index}`}>
              <strong>{item.student.name} - {item.course}</strong>
              <span>{item.completedLessons}/{item.totalLessons} lessons</span>
              <ProgressBar value={item.percentage} />
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
