import { useState } from "react"
import axios from 'axios'
import './WorkoutForm.css'

function WorkoutForm({ token }) {
    // Track the values of each input field. Form state
    const [formData, setFormData] = useState({
        notes: "",
        exercise: "",
        tags: "",
        sets: [{reps: "", weight: ""}]
    })

    // Stores validation errors and then disable submit button as requests load
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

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

    // Adds a new empty set to the form
    const addSet = () => {
        setFormData({
            ...formData,
            sets: [...formData.sets, { reps: "", weight: ""}]
        })
    }

    // Removes a specific set from the form
    const removeSet = (index) => {
        const newSets = [...formData.sets]
        newSets.splice(index, 1)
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
            if (!s.reps || Number(s.reps) <=0) newErrors[`reps_${idx}`] = "Reps must be greater than 0"
            if (s.weight === "" || Number(s.weight) < 0) newErrors[`weight_${idx}`] = "Weight must be greater than or equal to 0"
        })

        return newErrors
    }

    // Prevents page refesh, runs validation, and stops submission if there are errors
    const handleSubmit = async (e) => {
        e.preventDefault()
        const newErrors = validate()
        setErrors(newErrors)
        if (Object.keys(newErrors).length > 0) return

        // Turns off Loading state (disables button while loading)
        setLoading(true)

        // Connects with DB
        try{
        // create workout
        const workoutRes = await fetch("/api/workouts/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                // Sends JWT token so backend knows who the user is
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ notes: formData.notes })
        })
        

        if(!workoutRes.ok) throw new Error("Failed to create workout")
        const workoutData = await workoutRes.json()
        const workoutID = workoutData.workout.id

        // Create Exercise
        const exerciseRes = await fetch(`/api/exercises/${workoutID}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ name: formData.exercise, tags: formData.tags })
        })

        if(!exerciseRes.ok) throw new Error("Failed to create exercise")
        const exerciseData = await exerciseRes.json()
        const exerciseID = exerciseData.exercise.id

        // Create Sets
        for (let s of formData.sets) {
            const setRes = await fetch(`/api/sets/${exerciseID}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ reps: Number(s.reps), weight: Number(s.weight) })
        })

        if (!setRes.ok) throw new Error("Failed to create set")
        }
        
        alert("Workout logged successfully!")
        // Reset form
        setFormData({
            notes: "",
            exercise: "",
            tags: "",
            sets: [{ reps: "", weight: ""}]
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
    <div>
        <h2>Log a Workout</h2>
        <form onSubmit={handleSubmit} noValidate>
            <div>
                <label>Notes</label>
                <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    className="form-input"
                />
            </div>

            <div>
                <label>Exercise Name</label>
                <input
                type="text"
                name="exercise"
                value={formData.exercise}
                onChange={handleChange}
                className="form-input"
                />
                {errors.exercise && <span style={{ color: "red"}}>{errors.exercise}</span>}
            </div>

            <div>
                <label>Tags</label>
                <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                className="form-input"
                />
            </div>

            {formData.sets.map((s, idx) => (
                <div key={idx} className="set-container">
                    <div>
                        <label>Reps</label>
                        <input
                        type="number"
                        name="reps"
                        value={s.reps}
                        onChange={(e) => handleSetChange(idx, e)}
                        className="form-input"
                    />
                    {errors[`reps_${idx}`] && <span className="error-message">{errors[`reps_${idx}`]}</span>}
                    </div>
                    <div>
                        <label>Weight</label>
                        <input
                        type="number"
                        name="weight"
                        value={s.weight}
                        onChange={(e) => handleSetChange(idx, e)}
                        className="form-input"
                    />
                    {errors[`weight_${idx}`] && <span className="error-message">{errors[`weight_${idx}`]}</span>}
                    </div>

                    {formData.sets.length > 1 && (
                        <button type="button" onClick={() => removeSet(idx)}>Remove Set</button>
                    )}
                </div>
            ))}

            <button type="button" onClick={addSet}>Add Set</button>
            <button type="submit" disabled={loading}>
                {loading ? "Submitting..." : "Log Workout" }
            </button>
        </form>
    </div>
    )
}

export default WorkoutForm