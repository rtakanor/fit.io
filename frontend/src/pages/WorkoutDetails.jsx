import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./WorkoutDetails.css";

export default function WorkoutDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("authToken");

  // -------------------------------
  // FETCH WORKOUT
  // -------------------------------
  useEffect(() => {
    const fetchWorkout = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/workouts/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setWorkout(res.data.workout || res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load workout");
      } finally {
        setLoading(false);
      }
    };

    fetchWorkout();
  }, [id]);

  // -------------------------------
  // LOADING / ERROR
  // -------------------------------
  if (loading) return <div className="detail-page">Loading workout...</div>;
  if (error) return <div className="detail-page error">{error}</div>;
  if (!workout) return <div className="detail-page">Workout not found</div>;

  // -------------------------------
  // UI
  // -------------------------------
  return (
    <div className="detail-page">
      {/* HEADER */}
      <div className="detail-header">
        <h1>{workout.name || `Workout #${workout.id}`}</h1>

        <div className="detail-status">
          {workout.status === "completed"
            ? "Completed"
            : "In Progress"}
        </div>
      </div>

      {/* NAV */}
      <div className="detail-nav">
        <button onClick={() => navigate("/templates")}>
          Templates
        </button>

        <button onClick={() => navigate("/workouts")}>
          Workout History
        </button>

        <button onClick={() => navigate("/session")}>
          Back to Session
        </button>
      </div>

      {/* EXERCISES */}
      <div className="detail-body">
        {workout.exercises?.length > 0 ? (
          workout.exercises.map((ex) => (
            <div key={ex.id} className="exercise-card">
              <h3>{ex.name}</h3>

              {ex.sets?.length > 0 ? (
                ex.sets.map((s, i) => (
                  <div key={i} className="set-row">
                    <span>{s.reps} reps</span>
                    <span>{s.weight} lbs</span>
                  </div>
                ))
              ) : (
                <p className="no-sets">No sets recorded</p>
              )}
            </div>
          ))
        ) : (
          <p>No exercises in this workout</p>
        )}
      </div>
    </div>
  );
}