import { useState } from "react";

function WorkoutForm({ token }) {
    // Track the values of each input field. Form state
    const [formData, setFormData] = useState({
        notes: "",
        exercise: "",
        tags: "",
        sets: [{reps: "", weight: ""}]
    });

    // Stores validation errors and then disable submit button as requests load
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
}