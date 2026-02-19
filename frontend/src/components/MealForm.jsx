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
    // Dynamically updates the correct field using the input's name attribute
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    return (
        <div>
            <h2>Log a Meal</h2>
            <form>
                <div>
                    <label>Food Name</label>
                    <input type="text" name="food_name" />
                </div>
                <div>
                    <label>Calories</label>
                    <input type="number" name="calories" />
                </div>
                <div>
                    <label>Protein (g)</label>
                    <input type="number" name="protein" />
                </div>
                <div>
                    <label>Carbs (g)</label>
                    <input type="number" name="carbs" />
                </div>
                <div>
                    <label>Fats (g)</label>
                    <input type="number" name="fats" />
                </div>
                <button type="submit">Log Meal</button>
            </form>
        </div>
    )
}

export default MealForm;