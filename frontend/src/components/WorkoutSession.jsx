import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./WorkoutSession.css";

export default function WorkoutSession() {
    const [workout, setWorkout] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [editingSets, setEditingSets] = useState({});
    const [newSets, setNewSets] = useState({});
    const [newExerciseName, setNewExerciseName] = useState("");

    const navigate = useNavigate();
    const token = localStorage.getItem("authToken");

    // -------------------------------
    // FETCH ACTIVE WORKOUT
    // -------------------------------
    const fetchActiveWorkout = async () => {
        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_URL}/api/workouts/active`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            const data = await res.json();
            setWorkout(data.workout || null);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // -------------------------------
    // START WORKOUT
    // -------------------------------
    const startWorkout = async () => {
        const name = prompt("Name your workout (leave blank for template/default)");
        const res = await fetch(
            `${import.meta.env.VITE_API_URL}/api/workouts/`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ notes: "Quick start workout",
                    name: name || ""
                 }),
            }
        );

        const data = await res.json();
        setWorkout(data.workout);
        setMessage("Workout started");
        fetchActiveWorkout();
    };

    // -------------------------------
    // COMPLETE WORKOUT
    // -------------------------------
    const completeWorkout = async () => {
        const res = await fetch(
            `${import.meta.env.VITE_API_URL}/api/workouts/${workout.id}/complete`,
            {
                method: "PATCH",
                headers: { Authorization: `Bearer ${token}` },
            }
        );

        const data = await res.json();
        setMessage(data.message || "Workout completed!");
        setWorkout(null);
    };

    // -------------------------------
    // UPDATE SET
    // -------------------------------
    const updateSet = async (exerciseId, setId, field, value) => {
    // 1. Update UI instantly (IMPORTANT)
    setWorkout((prev) => ({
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

    // 2. Persist to backend
    try {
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
    } catch (err) {
        console.error("Update failed", err);
    }
    };

    // --------------
    // Update New Set
    // ---------------
    const updateNewSet = (exerciseId, field, value) => {
        setNewSets((prev) => ({
            ...prev,
            [exerciseId]: {
                ...prev[exerciseId],
                [field]: value,
            },
        }));
    };

    // -------------------------------
    // DELETE SET
    // -------------------------------
    const deleteSet = async (setId) => {
        try {
            await fetch(
                `${import.meta.env.VITE_API_URL}/api/sets/${setId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            fetchActiveWorkout();
        } catch (err) {
            console.error("Delete failed", err);
        }
    };

    // -------------------------------
    // ADD EXERCISE
    // -------------------------------
    const addExercise = async () => {
    if (!newExerciseName.trim()) return;

    try {
        await fetch(
            `${import.meta.env.VITE_API_URL}/api/exercises/${workout.id}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ name: newExerciseName }),
            }
        );

        setNewExerciseName(""); // clear input
        fetchActiveWorkout();   // refresh workout
    } catch (err) {
        console.error("Failed to add exercise", err);
    }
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

        // clear input after save
        setNewSets((prev) => ({
            ...prev,
            [exerciseId]: {reps: "", weight: ""},
        }));

        fetchActiveWorkout();
    };

    useEffect(() => {
        fetchActiveWorkout();
    }, []);

    // -------------------------------
    // LOADING
    // -------------------------------
    if (loading) {
        return <div className="session-page">Loading...</div>;
    }

    // -------------------------------
    // UI
    // -------------------------------
    return (
        <div className="session-page">
            <h1 className="session-heading">Workout Session</h1>

            {/* NAVIGATION */}
            <div className="session-nav">
                <button onClick={() => navigate("/templates")}>
                    Browse Templates
                </button>
                <button onClick={() => navigate("/workouts")}>
                    Workout Log
                </button>
            </div>

            {/* MESSAGE */}
            {message && (
                <div className="session-message">{message}</div>
            )}

            {/* -------------------------------
                NO ACTIVE WORKOUT
            -------------------------------- */}
            {!workout ? (
                <div className="session-empty">
                    <p>No active workout</p>

                    <div className="session-actions-grid">
                        <button
                            className="session-start-btn"
                            onClick={startWorkout}
                        >
                            Start Workout
                        </button>

                        <button
                            className="session-secondary-btn"
                            onClick={() => navigate("/templates")}
                        >
                            Start from Template
                        </button>

                        <button
                            className="session-secondary-btn"
                            onClick={() => navigate("/workouts")}
                        >
                            View Past Workouts (coming soon)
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
                /* -------------------------------
                   ACTIVE WORKOUT
                -------------------------------- */
                <div className="session-active">
                    <div className="session-card">
                        <h2>{workout.name || `Workout #${workout.id}`}</h2>

                        <div className="session-status">
                            {workout.status === "in-progress" && "Active Workout"}
                            {workout.status === "completed" && "Completed"}
                        </div>

                        {/* EXERCISES */}
                        <div className="session-exercises">
                            <h3>Exercises</h3>

                            {workout.exercises && workout.exercises.length > 0 ? (
                                workout.exercises.map((ex) => (
                                    <div key={ex.id} className="exercise-card">
                                        <h4>{ex.name}</h4>

                                        {ex.sets && ex.sets.length > 0 ? (
                                            ex.sets.map((s, i) => (
                                                <div key={i} className="set-card">
                                                    <div className="set-input-group">
                                                        <label>Reps</label>
                                                        <input
                                                            type="number"
                                                            value={s.reps}
                                                            onChange={(e) =>
                                                                updateSet(ex.id, s.id, "reps", e.target.value)
                                                            }
                                                        />
                                                    </div>

                                                    <div className="set-input-group">
                                                        <label>Weight</label>
                                                        <input
                                                            type="number"
                                                            value={s.weight}
                                                            onChange={(e) =>
                                                                updateSet(ex.id, s.id, "weight", e.target.value)
                                                            }
                                                        />
                                                    </div>

                                                    <button
                                                        className="set-delete-btn"
                                                        onClick={() => deleteSet(s.id)}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="no-sets">
                                                No sets yet
                                            </p>
                                        )}

                                        <div className="add-set-box">
                                            <input
                                                type="number"
                                                placeholder="Reps"
                                                value={newSets[ex.id]?.reps || ""}
                                                onChange={(e) =>
                                                    updateNewSet(ex.id, "reps", e.target.value)
                                                }
                                            />

                                            <input
                                                type="number"
                                                placeholder="Weight"
                                                value={newSets[ex.id]?.weight || ""}
                                                onChange={(e) =>
                                                    updateNewSet(ex.id, "weight", e.target.value)
                                                }
                                            />

                                            <button onClick={() => addSet(ex.id)}>
                                                Save Set
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p>No exercises yet</p>
                            )}

                            <div className="add-exercise-box">
                                <input
                                    className="set-input"
                                    type="text"
                                    placeholder="New exercise name..."
                                    value={newExerciseName}
                                    onChange={(e) => setNewExerciseName(e.target.value)}
                                />

                                <button onClick={addExercise}>
                                    + Add
                                </button>
                            </div>
                        </div>

                        {/* ACTIONS */}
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