import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./WorkoutHistory.css";

export default function WorkoutHistory() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem("authToken");

  // -------------------------------
  // FETCH WORKOUT HISTORY
  // -------------------------------
  useEffect(() => {
    const fetchWorkouts = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/workouts/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) {
          throw new Error(`Failed to fetch (${res.status})`);
        }

        const data = await res.json();
        setWorkouts(data.workouts || []);
      } catch (err) {
        setError(err.message || "Failed to load workouts");
      } finally {
        setLoading(false);
      }
    };

    fetchWorkouts();
  }, []);

  // -------------------------------
  // STATES
  // -------------------------------
  if (loading) return <div className="history-page">Loading workout history...</div>;

  if (error)
    return (
      <div className="history-page error">
        {error}
      </div>
    );

  // -------------------------------
  // UI
  // -------------------------------
  return (
    <div className="history-page">
      <h1 className="history-title">Workout History</h1>

      {workouts.length === 0 ? (
        <p className="history-empty">No completed workouts yet.</p>
      ) : (
        <div className="history-list">
          {workouts.map((w) => (
            <div
              key={w.id}
              className="history-card"
              onClick={() => navigate(`/workouts/${w.id}`)}
            >
              <h3 className="history-name">
                {w.name || `Workout #${w.id}`}
              </h3>

              <p className="history-date">
                {formatDate(w.date)}
              </p>

              {w.duration && (
                <p className="history-duration">
                  {w.duration} min
                </p>
              )}

              {w.notes && (
                <p className="history-notes">
                  {w.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// -------------------------------
// HELPERS
// -------------------------------
function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime())
    ? dateStr
    : d.toLocaleString();
}