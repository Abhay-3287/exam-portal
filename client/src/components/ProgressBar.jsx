export default function ProgressBar({ value }) {
  return (
    <div className="progress-track" aria-label={`Progress ${value}%`}>
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
