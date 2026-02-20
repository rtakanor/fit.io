import { useState } from 'react'

function MealForm() {
    // Tracks the value of each input field as the user types
    const [formData, setFormData] = useState({
        food_name: '',
        calories: '',
        protein: '',
        carbs: '',
        fats: ''
    })

    const [errors, setErrors] = useState({})

    // Dynamically updates the correct field using the input's name attribute
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const validate = () => {
        const newErrors = {}
        if (!formData.food_name.trim()) newErrors.food_name = 'Food name is required'
        if (!formData.calories || formData.calories <= 0) newErrors.calories = 'Calories must be greater than 0'
        if (!formData.protein || formData.protein < 0) newErrors.protein = 'Protein must be 0 or greater'
        if (!formData.carbs || formData.carbs < 0) newErrors.carbs = 'Carbs must be 0 or greater'
        if (!formData.fats || formData.fats < 0) newErrors.fats = 'Fats must be 0 or greater'

        return newErrors
    }

    // Prevents page refesh, runs validation, and stops submission if there are errors
    const handleSubmit = (e) => {
        e.preventDefault()
        const newErrors = validate()
        setErrors(newErrors)
        if (Object.keys(newErrors).length > 0) return
        // If validation passes, you would typically send formData to the backend here
        console.log('Submitting meal:', formData)
    }

    return (
        <div>
            <h2>Log a Meal</h2>
            <form onSubmit={handleSubmit} noValidate>
                <div>
                    <label>Food Name</label>
                    <input type="text" name="food_name" value={formData.food_name} onChange={handleChange} />
                    {errors.food_name && <span style={{color: 'red'}}>{errors.food_name}</span>}
                </div>
                <div>
                    <label>Calories</label>
                    <input type="number" name="calories" value={formData.calories} onChange={handleChange} />
                    {errors.calories && <span style={{color: 'red'}}>{errors.calories}</span>}
                </div>
                <div>
                    <label>Protein (g)</label>
                    <input type="number" name="protein" value={formData.protein} onChange={handleChange} />
                    {errors.protein && <span style={{color: 'red'}}>{errors.protein}</span>}
                </div>
                <div>
                    <label>Carbs (g)</label>
                    <input type="number" name="carbs" value={formData.carbs} onChange={handleChange} />
                    {errors.carbs && <span style={{color: 'red'}}>{errors.carbs}</span>}
                </div>
                <div>
                    <label>Fats (g)</label>
                    <input type="number" name="fats" value={formData.fats} onChange={handleChange} />
                    {errors.fats && <span style={{color: 'red'}}>{errors.fats}</span>}
                </div>
                <button type="submit">Log Meal</button>
            </form>
        </div>
    )
}

export default MealForm;