import { useState, useEffect } from 'react'
import MealForm from './MealForm'

const API_BASE = 'http://localhost:5000'

// Fallback when backend isn't running; also used as initial state
const MOCK_TOTALS = {
    calories: 2000,
    protein: 100,
    carbs: 200,
    fat: 65
}

function NutritionDashboard({ onAddMeal }) {
    const [selectedDate, setSelectedDate] = useState(() => {
        const d = new Date()
        return d.toISOString().slice(0, 10)
    })
    const [nutritionTotals, setNutritionTotals] = useState({ ...MOCK_TOTALS })

    useEffect(() => {
        fetch(`${API_BASE}/api/meals/daily-totals?date=${selectedDate}`)
            .then((res) => {
                if (!res.ok) throw new Error('Request failed')
                return res.json()
            })
            .then((data) => {
                setNutritionTotals({
                    calories: Number(data.calories ?? data.total_calories ?? 0),
                    protein: Number(data.protein ?? 0),
                    carbs: Number(data.carbs ?? 0),
                    fat: Number(data.fat ?? data.fats ?? 0)
                })
            })
            .catch(() => {
                setNutritionTotals({ ...MOCK_TOTALS })
            })
    }, [selectedDate])

    const cards = [
        { label: 'Calories', value: nutritionTotals.calories, unit: 'kcal', key: 'calories' },
        { label: 'Protein', value: nutritionTotals.protein, unit: 'g', key: 'protein' },
        { label: 'Carbs', value: nutritionTotals.carbs, unit: 'g', key: 'carbs' },
        { label: 'Fat', value: nutritionTotals.fat, unit: 'g', key: 'fat' }
    ]

    return (
        <div className="nutrition-dashboard">
            <div className="nutrition-panel">
                <MealForm onAddMeal={onAddMeal} />
            </div>

            <div className="nutrition-panel">
                <h2>Daily Nutrition Totals</h2>

                <div className="nutrition-date-wrap">
                    <label htmlFor="nutrition-date">Date</label>
                    <input
                        id="nutrition-date"
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />
                </div>

                <div className="nutrition-cards">
                    {cards.map(({ label, value, unit, key }) => (
                        <div key={key} className="nutrition-card">
                            <div className="nutrition-card-label">{label}</div>
                            <div className="nutrition-card-value">
                                {value}
                                <span className="unit">{unit}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default NutritionDashboard
