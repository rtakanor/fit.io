import { useState } from "react"
import './WorkoutForm.css'

function WorkoutForm({ token }) {
    // Track the values of each input field. Form state
    const [formData, setFormData] = useState({
        notes: "",
        exercise: "",
        tags: "",
        sets: [{ reps: "", weight: "" }]
    })

    // Stores validation errors and then disable submit button as requests load
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [xpEarned, setXpEarned] = useState(0) // State to track XP earned from logging a workout
    const [levelUp, setLevelUp] = useState(null) // State to track if user leveled up from logging a workout
    const [newBadges, setNewBadges] = useState([])
    const [successMessage, setSuccessMessage] = useState("")

    // Updates formData with our fields
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    // Updates a specific set inside the sets array
    const handleSetChange = (index, e) => {
        const newSets = [...formData.sets]
        newSets[index][e.target.name] = e.target.value
        setFormData({
            ...formData,
            sets: newSets
        })
    }

    // Validation for frontend
    const validate = () => {
        const newErrors = {}
        if (!formData.exercise.trim()) newErrors.exercise = "Exercise name is required"

        formData.sets.forEach((s, idx) => {
            if (!s.reps || Number(s.reps) <= 0) newErrors[`reps_${idx}`] = "Reps must be greater than 0"
            if (s.weight === "" || Number(s.weight) < 0) newErrors[`weight_${idx}`] = "Weight must be greater than or equal to 0"
        })

        return newErrors
    }

    // Prevents page refesh, runs validation, and stops submission if there are errors
    const handleSubmit = async (e) => {
        e.preventDefault()

        setXpEarned(0) // Reset XP banner on new submission
        setLevelUp(null)
        setNewBadges([])
        setSuccessMessage("")

        // Check if token exists
        if (!token) {
            alert("You must be logged in to log a workout.")
            return
        }

        const newErrors = validate()
        setErrors(newErrors)
        if (Object.keys(newErrors).length > 0) return

        // Turns off Loading state (disables button while loading)
        setLoading(true)

        // Connects with DB
        try {
            // create workout
            const workoutRes = await fetch(`${import.meta.env.VITE_API_URL}/api/workouts/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    // Sends JWT token so backend knows who the user is
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ notes: formData.notes })
            })


            if (!workoutRes.ok) throw new Error("Failed to create workout")
            const workoutData = await workoutRes.json()
            const workoutID = workoutData.workout.id

            // Create Exercise
            const exerciseRes = await fetch(`${import.meta.env.VITE_API_URL}/api/exercises/${workoutID}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ name: formData.exercise, tags: formData.tags })
            })

            if (!exerciseRes.ok) throw new Error("Failed to create exercise")
            const exerciseData = await exerciseRes.json()
            const exerciseID = exerciseData.exercise.id

            // Create Sets
            for (let s of formData.sets) {
                const setRes = await fetch(`${import.meta.env.VITE_API_URL}/api/sets/${exerciseID}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ reps: Number(s.reps), weight: Number(s.weight) })
                })

                if (!setRes.ok) throw new Error("Failed to create set")
            }

            setSuccessMessage("Workout logged successfully!")
            setXpEarned(workoutData?.xp?.xp_earned || 0) // Award XP for logging a workout

            const awardedBadges = workoutData?.new_badges || []
            setNewBadges(awardedBadges)

            const xpResult = workoutData?.xp
            if (xpResult?.leveled_up) {
                setLevelUp(xpResult.new_level)
                setTimeout(() => setLevelUp(null), 4000) // Clear level up message after 4 seconds
            }
            // Reset form
            setFormData({
                notes: "",
                exercise: "",
                tags: "",
                sets: [{ reps: "", weight: "" }]
            })
            setErrors({})
        } catch (err) {
            console.error(err)
            alert("Error submitting workout. Check console for details")
        } finally {
            setLoading(false)
        }
    }

    // JSX form
    return (
        <div className="form-panel">
            <h2 className="form-section-title">Log a Workout</h2>
            <form onSubmit={handleSubmit} noValidate className="workout-form">
                <div className="field">
                    <label>Notes</label>
                    <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                    />
                </div>

                <div className="field">
                    <label>Exercise Name</label>
                    <input
                        type="text"
                        name="exercise"
                        value={formData.exercise}
                        onChange={handleChange}
                    />
                    {errors.exercise && <span className="workout-form-error">{errors.exercise}</span>}
                </div>

                <div className="field">
                    <label>Tags</label>
                    <input
                        type="text"
                        name="tags"
                        value={formData.tags}
                        onChange={handleChange}
                    />
                </div>

                <div className="workout-sets">
                    <p className="workout-sets-label">Set 1</p>
                    <div className="form-row">
                        <div className="field">
                            <label>Reps</label>
                            <input
                                type="number"
                                name="reps"
                                value={formData.sets[0].reps}
                                onChange={(e) => handleSetChange(0, e)}
                            />
                            {errors[`reps_0`] && <span className="workout-form-error">{errors[`reps_0`]}</span>}
                        </div>
                        <div className="field">
                            <label>Weight (lb)</label>
                            <input
                                type="number"
                                name="weight"
                                value={formData.sets[0].weight}
                                onChange={(e) => handleSetChange(0, e)}
                            />
                            {errors[`weight_0`] && <span className="workout-form-error">{errors[`weight_0`]}</span>}
                        </div>
                    </div>
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? "Submitting..." : "Log Workout"}
                </button>
            </form>

            {successMessage && (
                <div className="workout-success-banner">
                    {successMessage}
                </div>
            )}

            {newBadges.length > 0 && (
                <div className="badge-unlock-banner">
                    <p className="badge-unlock-title">New badge unlocked!</p>
                    <div className="badge-unlock-list">
                        {newBadges.map((badge) => (
                            <div key={badge.code} className="badge-unlock-item">
                                <strong>{badge.name}</strong>
                                <span>{badge.description}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {xpEarned > 0 && (<p className="xp-earned">+{xpEarned} XP Earned!</p>)}
            {levelUp && (
                <div className="level-up-popup">
                    Level Up! You reached Level {levelUp}!
                </div>
            )}
        </div>
    )
}

export default WorkoutForm