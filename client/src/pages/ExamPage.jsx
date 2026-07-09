import { ArrowLeft, Send } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client.js";

function formatTime(seconds) {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60).toString().padStart(2, "0");
  const secs = (safe % 60).toString().padStart(2, "0");
  return `${minutes}:${secs}`;
}

export default function ExamPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [answers, setAnswers] = useState({});
  const [remaining, setRemaining] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/exams/${id}/start`, { method: "POST" })
      .then((data) => {
        setSession(data);
        setRemaining(Math.floor((new Date(data.endsAt) - Date.now()) / 1000));
      })
      .catch((err) => setError(err.message));
  }, [id]);

  const payload = useMemo(() => {
    if (!session) return [];
    return session.exam.questions.map((question) => ({
      question: question._id,
      selectedOption: answers[question._id] ?? null
    }));
  }, [answers, session]);

  const submitExam = useCallback(async () => {
    if (!session || result) return;
    try {
      const data = await api(`/exams/${id}/submit`, {
        method: "POST",
        body: JSON.stringify({ startedAt: session.startedAt, answers: payload })
      });
      setResult(data);
    } catch (err) {
      setError(err.message);
    }
  }, [id, payload, result, session]);

  useEffect(() => {
    if (!session || result) return undefined;
    const timer = setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          clearInterval(timer);
          submitExam();
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [session, result, submitExam]);

  if (error) {
    return (
      <main className="exam-screen">
        <section className="exam-card">
          <p className="error">{error}</p>
          <button className="primary-button" onClick={() => navigate("/student")}>Back to dashboard</button>
        </section>
      </main>
    );
  }

  if (!session) return <main className="exam-screen"><section className="exam-card">Starting exam...</section></main>;

  return (
    <main className="exam-screen">
      <section className="exam-card">
        <header className="exam-header">
          <Link to="/student" className="ghost-link"><ArrowLeft size={18} /> Dashboard</Link>
          <div>
            <p className="eyebrow">Timed MCQ Exam</p>
            <h1>{session.exam.title}</h1>
          </div>
          <strong className={remaining < 60 ? "timer danger" : "timer"}>{formatTime(remaining)}</strong>
        </header>

        {result ? (
          <section className="result-panel">
            <h2>{result.passed ? "Passed" : "Submitted"}</h2>
            <strong>{result.percentage}%</strong>
            <p>Score: {result.score}/{result.totalPoints} - {result.timedOut ? "Submitted after time" : "Submitted on time"}</p>
            <Link className="primary-button" to="/reports">View report</Link>
          </section>
        ) : (
          <>
            <div className="question-stack">
              {session.exam.questions.map((question, index) => (
                <article className="question-card" key={question._id}>
                  <h2>{index + 1}. {question.prompt}</h2>
                  <div className="option-grid">
                    {question.options.map((option, optionIndex) => (
                      <button
                        type="button"
                        key={option}
                        className={answers[question._id] === optionIndex ? "option selected" : "option"}
                        onClick={() => setAnswers({ ...answers, [question._id]: optionIndex })}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
            <button className="primary-button submit-button" onClick={submitExam}><Send size={18} /> Submit exam</button>
          </>
        )}
      </section>
    </main>
  );
}
