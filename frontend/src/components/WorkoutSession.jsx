import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./WorkoutSession.css";

export default function WorkoutSession() {
    const [workout, setWorkout] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const navigate = useNavigate();
    const token = localStorage.getItem("authToken");

    // Fetch active workout
    const fetchActiveWorkout = async () => {
        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_URL}/api/workouts/active`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }   
            );

            const data = await res.json();

            if (data.workout) {
                setWorkout(data.workout);
            } else {
                setWorkout(null);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Start new workout
    const startWorkout = async() => {
        const res = await fetch(
            `${import.meta.env.VITE_API_URL}/api/workouts/`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ notes: "Quick start workout"}),
            }
        );

        const data = await res.json();
        setWorkout(data.workout);
        setMessage("Workout started");
    };

    //Complete workout
    const completeWorkout = async () => {
        const res = await fetch(
            `${import.meta.env.VITE_API_URL}/api/workouts/${workout.id}/complete`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        const data = await res.json();
        setMessage(data.message || "Workout completed!");

        // reset UI
        setWorkout(null);
    };

    useEffect(() => {
        fetchActiveWorkout();
    }, []);

    // UI
    if (loading) {
        return <div className="session-page">Loading...</div>;
    }

    return (
        <div className="session-page">
            <h1 className="session-heading">Workout Session</h1>
            
            {message && (
                <div className="session-message">{message}</div>
            )}

            {!workout ? (
                <div className="session-empty">
                    <p>No active workout</p>

                    <div className="session-actions-grid">

                    <button
                        className="session-start-btn" onClick={startWorkout}>
                            Start Workout
                        </button>

                    <button
                        className="session-secondary-btn" onClick={() => navigate("/workouts")}>
                            View Past Workouts (coming soon)
                        </button>

                    <button 
                        className="session-secondary-btn" onClick={() => navigate("/templates")}>
                            Start from Template
                        </button>

                        <button 
                           className="session-secondary-btn"
                           disabled
                        >
                            Resume Workout (coming soon)
                        </button>
                    </div>
                </div>
            ) : (
                <div className="session-active">
                    <div className="session-card">
                        <h2>Workout #{workout.id}</h2>
                        <div className="session-status">
                            {workout.status === "in-progress" && "Active Workout"}
                            {workout.status === "completed" && "Completed"} 
                        </div>

                        <div className="session-actions">
                            <button
                                className="session-complete-btn"
                                onClick={completeWorkout}
                            >
                                    Complete Workout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}