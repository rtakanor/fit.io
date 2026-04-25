import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./WorkoutSession.css";

export default function WorkoutSession() {
    const [workouts, setWorkouts] = useState([]);
    const [selectedWorkout, setSelectedWorkout] = useState(null);

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const [newSets, setNewSets] = useState({});
    const [newExerciseName, setNewExerciseName] = useState("");

    const navigate = useNavigate();
    const token = localStorage.getItem("authToken");

    // -------------------------------
    // FETCH ACTIVE WORKOUTS (LIST)
    // -------------------------------
    const fetchActiveWorkouts = async () => {
        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_URL}/api/workouts/active`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            const data = await res.json();
            setWorkouts(data.workouts || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // -------------------------------
    // REFRESH SELECTED WORKOUT (IMPORTANT FIX)
    // -------------------------------
    const refreshSelectedWorkout = async (id) => {
        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_URL}/api/workouts/${id}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            const data = await res.json();
            setSelectedWorkout(data);
        } catch (err) {
            console.error("Failed to refresh workout", err);
        }
    };

    // -------------------------------
    // START WORKOUT
    // -------------------------------
    const startWorkout = async () => {
        const name = prompt("Name your workout (optional)");

        await fetch(
            `${import.meta.env.VITE_API_URL}/api/workouts/`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: name || "",
                    notes: "Quick start workout",
                }),
            }
        );

        setMessage("Workout started");
        fetchActiveWorkouts();
    };

    // -------------------------------
    // COMPLETE WORKOUT
    // -------------------------------
    const completeWorkout = async () => {
        await fetch(
            `${import.meta.env.VITE_API_URL}/api/workouts/${selectedWorkout.id}/complete`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        setMessage("Workout completed!");
        setSelectedWorkout(null);
        fetchActiveWorkouts();
    };

    // -------------------------------
    // UPDATE SET
    // -------------------------------
    const updateSet = async (exerciseId, setId, field, value) => {
        setSelectedWorkout((prev) => ({
            ...prev,
            exercises: prev.exercises.map((ex) =>
                ex.id === exerciseId
                    ? {
                          ...ex,
                          sets: ex.sets.map((s) =>
                              s.id === setId
                                  ? { ...s, [field]: value }
                                  : s
                          ),
                      }
                    : ex
            ),
        }));

        await fetch(
            `${import.meta.env.VITE_API_URL}/api/sets/${setId}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ [field]: value }),
            }
        );

        refreshSelectedWorkout(selectedWorkout.id);
    };

    // -------------------------------
    // DELETE SET
    // -------------------------------
    const deleteSet = async (setId) => {
        await fetch(
            `${import.meta.env.VITE_API_URL}/api/sets/${setId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        refreshSelectedWorkout(selectedWorkout.id);
    };

    // -------------------------------
    // ADD EXERCISE
    // -------------------------------
    const addExercise = async () => {
        if (!newExerciseName.trim()) return;

        await fetch(
            `${import.meta.env.VITE_API_URL}/api/exercises/${selectedWorkout.id}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ name: newExerciseName }),
            }
        );

        setNewExerciseName("");
        refreshSelectedWorkout(selectedWorkout.id);
    };

    // -------------------------------
    // ADD SET
    // -------------------------------
    const addSet = async (exerciseId) => {
        const draft = newSets[exerciseId];
        if (!draft?.reps || !draft?.weight) return;

        await fetch(
            `${import.meta.env.VITE_API_URL}/api/sets/${exerciseId}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    reps: draft.reps,
                    weight: draft.weight,
                }),
            }
        );

        setNewSets((prev) => ({
            ...prev,
            [exerciseId]: { reps: "", weight: "" },
        }));

        refreshSelectedWorkout(selectedWorkout.id);
    };

    useEffect(() => {
        fetchActiveWorkouts();
    }, []);

    if (loading) {
        return <div className="session-page">Loading...</div>;
    }

    return (
        <div className="session-page">
            <h1 className="session-heading">Workout Session</h1>

            {/* NAVIGATION */}
            <div className="session-nav">
                <button onClick={startWorkout}>
                    Start Workout
                </button>
                
                <button onClick={() => navigate("/templates")}>
                    Browse Templates
                </button>

                <button onClick={() => navigate("/workouts")}>
                    View Workout Log
                </button>
            </div>

            {message && (
                <div className="session-message">{message}</div>
            )}

            {/* -------------------------------
                WORKOUT LIST VIEW
            -------------------------------- */}
            {!selectedWorkout ? (
                <div className="session-empty">
                    <h2>Active Workouts</h2>

                    {workouts.length === 0 ? (
                        <p>No active workouts</p>
                    ) : (
                        <div className="workout-card-grid">
                        {workouts.map((w) => (
                            <div
                                key={w.id}
                                className="workout-card"
                                onClick={() => refreshSelectedWorkout(w.id)}
                            >
                                <div className="workout-card-title">
                                    {w.name || `Workout #${w.id}`}
                                </div>

                                <div className="workout-card-meta">
                                    <span>Status: in progress</span>
                                    {w.start_time && (
                                        <span>
                                            Started: {new Date(w.start_time).toLocaleString()}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    )}

                </div>
            ) : (
                /* -------------------------------
                    ACTIVE WORKOUT VIEW
                -------------------------------- */
                <div className="session-active">
                    <div className="session-card">
                        <h2>{selectedWorkout.name}</h2>

                        <div className="session-exercises">
                            <h3>Exercises</h3>

                            {selectedWorkout.exercises?.length > 0 ? (
                                selectedWorkout.exercises.map((ex) => (
                                    <div key={ex.id} className="exercise-card">
                                        <h4>{ex.name}</h4>

                                        {ex.sets.map((s) => (
                                            <div key={s.id} className="set-card">
                                                <input
                                                    type="number"
                                                    value={s.reps}
                                                    onChange={(e) =>
                                                        updateSet(
                                                            ex.id,
                                                            s.id,
                                                            "reps",
                                                            e.target.value
                                                        )
                                                    }
                                                />

                                                <input
                                                    type="number"
                                                    value={s.weight}
                                                    onChange={(e) =>
                                                        updateSet(
                                                            ex.id,
                                                            s.id,
                                                            "weight",
                                                            e.target.value
                                                        )
                                                    }
                                                />

                                                <button onClick={() => deleteSet(s.id)}>
                                                    ✕
                                                </button>
                                            </div>
                                        ))}

                                        <div className="add-set-box">
                                            <input
                                                placeholder="Reps"
                                                value={newSets[ex.id]?.reps || ""}
                                                onChange={(e) =>
                                                    setNewSets((prev) => ({
                                                        ...prev,
                                                        [ex.id]: {
                                                            ...prev[ex.id],
                                                            reps: e.target.value,
                                                        },
                                                    }))
                                                }
                                            />

                                            <input
                                                placeholder="Weight"
                                                value={newSets[ex.id]?.weight || ""}
                                                onChange={(e) =>
                                                    setNewSets((prev) => ({
                                                        ...prev,
                                                        [ex.id]: {
                                                            ...prev[ex.id],
                                                            weight: e.target.value,
                                                        },
                                                    }))
                                                }
                                            />

                                            <button onClick={() => addSet(ex.id)}>
                                                Add Set
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p>No exercises yet</p>
                            )}

                            <div className="add-exercise-box">
                                <input
                                    value={newExerciseName}
                                    onChange={(e) =>
                                        setNewExerciseName(e.target.value)
                                    }
                                    placeholder="New exercise"
                                />

                                <button onClick={addExercise}>
                                    + Add
                                </button>
                            </div>
                        </div>

                        <div className="session-actions">
                            <button onClick={completeWorkout}>
                                Complete Workout
                            </button>

                            <button onClick={() => setSelectedWorkout(null)}>
                                Back
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}