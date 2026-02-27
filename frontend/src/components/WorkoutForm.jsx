import { useState } from "react"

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
    const newErrors = {}
    if (!formData.exercise.trim()) newErrors.exercise = "Exercise name is required"

    formData.sets.forEach((s, idx) => {
        if (!s.reps || Number(s.reps) <=0) newErrors[`reps_${idx}`] = "Reps must be greater than 0"
        if (s.weight === "" || Number(s.weight) < 0) newErrors[`weight_${idx}`] = "Weight must be greater than or equal to 0"
    })
}