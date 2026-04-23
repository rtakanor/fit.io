import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function WorkoutDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("authToken");

  // -------------------------------
  // FETCH WORKOUT
  // -------------------------------
  useEffect(() => {
    const fetchWorkout = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/workouts/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setWorkout(res.data);
      } catch (err) {
        console.error("Failed to load workout:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkout();
  }, [id]);

  // -------------------------------
  // LOADING STATE
  // -------------------------------
  if (loading) return <div>Loading workout...</div>;

  if (!workout) return <div>Workout not found</div>;

  return (
    <div className="workout-session">

      {/* HEADER */}
      <div className="workout-session-header">
        <h1>Active Workout #{id}</h1>

        <div className="session-status">
          Status: {workout.status || "in-progress"}
        </div>
      </div>

      <div className="session-nav>">
        <button onClick={() => navigate("/templates")}>
          Browse Templates
        </button>

        <button onClick={() => navigate("/workouts")}>
          View Workout Log
        </button>
      </div>

      {/* NAVIGATION SHORTCUTS */}
      <div className="session-nav">
        <button onClick={() => navigate("/templates")}>
          Templates
        </button>

        <button onClick={() => navigate("/workouts")}>
          Start New Workout
        </button>
      </div>

      {/* WORKOUT CONTENT */}
      <div className="workout-body">
        <h2>Exercises</h2>

        {workout.exercises?.length > 0 ? (
          workout.exercises.map((ex) => (
            <div key={ex.id}>
              <strong>{ex.name}</strong>

              {ex.sets?.map((s, i) => (
                <div key={i}>
                  {s.reps} reps @ {s.weight} lbs
                </div>
              ))}
            </div>
          ))
        ) : (
          <p>No exercises yet</p>
        )}
      </div>

      {/* ACTION BUTTONS */}
      <div className="session-actions">
        <button>
          + Add Exercise
        </button>

        <button className="finish-btn">
          Finish Workout
        </button>
      </div>
    </div>
  );
}