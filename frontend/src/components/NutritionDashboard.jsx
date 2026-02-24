import { useState, useEffect } from 'react'

const API_BASE = 'http://localhost:5000'

const DAILY_GOALS = {
    calories: 2000,
    protein: 150,
    carbs: 200,
    fats: 65
}

function NutritionDashboard({ meals, onDeleteMeal, onUpdateMeal }) {
    const todayStr = new Date().toISOString().slice(0, 10)
    const [selectedDate, setSelectedDate] = useState(todayStr)
    const [apiTotals, setApiTotals] = useState(null)

    const [editIndex, setEditIndex] = useState(null)
    const [editData, setEditData] = useState({})

    const isToday = selectedDate === todayStr

    useEffect(() => {
        if (isToday) {
            setApiTotals(null)
            return
        }
        fetch(`${API_BASE}/api/meals/daily-totals?date=${selectedDate}`)
            .then((res) => {
                if (!res.ok) throw new Error('Request failed')
                return res.json()
            })
            .then((data) => {
                setApiTotals({
                    calories: Number(data.calories ?? data.total_calories ?? 0),
                    protein: Number(data.protein ?? 0),
                    carbs: Number(data.carbs ?? 0),
                    fats: Number(data.fat ?? data.fats ?? 0)
                })
            })
            .catch(() => setApiTotals({ calories: 0, protein: 0, carbs: 0, fats: 0 }))
    }, [selectedDate, isToday])

    const totals = isToday
        ? meals.reduce(
            (acc, meal) => ({
                calories: acc.calories + Number(meal.calories),
                protein: acc.protein + Number(meal.protein),
                carbs: acc.carbs + Number(meal.carbs),
                fats: acc.fats + Number(meal.fats)
            }),
            { calories: 0, protein: 0, carbs: 0, fats: 0 }
        )
        : (apiTotals ?? { calories: 0, protein: 0, carbs: 0, fats: 0 })

    const getPercent = (actual, goal) => Math.min(Math.round((actual / goal) * 100), 100)

    const getColor = (actual, goal) => {
        const pct = (actual / goal) * 100
        if (pct >= 75) return '#F44336'
        if (pct >= 50) return '#FFC107'
        return '#4CAF50'
    }

    const macros = [
        { key: 'calories', label: 'Calories', unit: 'kcal' },
        { key: 'protein', label: 'Protein', unit: 'g' },
        { key: 'carbs', label: 'Carbs', unit: 'g' },
        { key: 'fats', label: 'Fats', unit: 'g' }
    ]

    return (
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
                {macros.map(({ key, label, unit }) => (
                    <div key={key} className="nutrition-card">
                        <div className="nutrition-card-label">{label}</div>
                        <div className="nutrition-card-value">
                            {totals[key]}<span className="unit"> {unit}</span>
                        </div>
                        <div className="progress-track">
                            <div
                                className="progress-bar"
                                style={{
                                    width: `${getPercent(totals[key], DAILY_GOALS[key])}%`,
                                    background: getColor(totals[key], DAILY_GOALS[key])
                                }}
                            />
                        </div>
                        <div className="goal-label">
                            Goal: {DAILY_GOALS[key]} {unit} — {getPercent(totals[key], DAILY_GOALS[key])}%
                        </div>
                    </div>
                ))}
            </div>
            {isToday && (
                <>
                    <h3>Meals Logged Today</h3>
                    {meals.length === 0 ? (
                        <p>No meals logged yet.</p>
                    ) : (
                        <ul className="meal-list">
                            {meals.map((meal, index) => (
                                <li key={index} className="meal-item">
                                    {editIndex === index ? (
                                        <div className="meal-edit-form">
                                            <input type="text" value={editData.food_name} onChange={(e) => setEditData({ ...editData, food_name: e.target.value })} />
                                            <input type="number" value={editData.calories} onChange={(e) => setEditData({ ...editData, calories: e.target.value })} />
                                            <input type="number" value={editData.protein} onChange={(e) => setEditData({ ...editData, protein: e.target.value })} />
                                            <input type="number" value={editData.carbs} onChange={(e) => setEditData({ ...editData, carbs: e.target.value })} />
                                            <input type="number" value={editData.fats} onChange={(e) => setEditData({ ...editData, fats: e.target.value })} />
                                            <button onClick={() => { onUpdateMeal(index, editData); setEditIndex(null)}}>Save</button>
                                            <button onClick={() => setEditIndex(null)}>Cancel</button>
                                        </div>
                                    ) : (
                                        <div className="meal-row">
                                            <div className="meal-info">
                                                <strong>{meal.food_name}</strong>
                                                <span className="meal-macros">{meal.calories} cal | P: {meal.protein}g | C: {meal.carbs}g | F: {meal.fats}g</span>
                                                <span className="meal-time">{meal.timestamp}</span>
                                            </div>
                                            <div className="meal-actions">
                                                <button onClick={() => { setEditIndex(index); setEditData({ ...meal }) }}>Edit</button>
                                                <button onClick={() => onDeleteMeal(index)}>Delete</button>
                                            </div>
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}

            {!isToday && (
                <p className="past-date-note">Viewing past date — totals fetched from server. Individual meals not available.</p>
            )}
        </div>
    )
}

export default NutritionDashboard
