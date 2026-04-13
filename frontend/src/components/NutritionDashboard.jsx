import { useState } from 'react'
import './NutritionDashboard.css'
import useMacroGoals from '../hooks/useMacroGoals'
import MacroGoalsForm from './MacroGoalsForm'

function NutritionDashboard({ meals, onDeleteMeal, onUpdateMeal }) {
    const todayStr = new Date().toLocaleDateString('en-CA')
    const [selectedDate, setSelectedDate] = useState(todayStr)

    const [editIndex, setEditIndex] = useState(null)
    const [editData, setEditData] = useState({})

    const filteredMeals = meals.filter(meal => meal.date && meal.date.startsWith(selectedDate))

    const { goals, refetch } = useMacroGoals()
    const [showGoalsForm, setShowGoalsForm] = useState(false)
    const activeGoals = goals || { calories: 2000, protein: 150, carbs: 200, fats: 65 }

    const totals = filteredMeals.reduce(
        (acc, meal) => ({
            calories: acc.calories + Number(meal.calories),
            protein: acc.protein + Number(meal.protein),
            carbs: acc.carbs + Number(meal.carbs),
            fats: acc.fats + Number(meal.fats)
        }),
        { calories: 0, protein: 0, carbs: 0, fats: 0 }
    )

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
            <div className="nutrition-goals-header">
                <button
                    type="button"
                    className="nutrition-set-goals-btn"
                    onClick={() => setShowGoalsForm(s => !s)}
                >
                    {showGoalsForm ? 'Hide Goals' : 'Set Goals'}
                </button>
            </div>
            {showGoalsForm && <MacroGoalsForm onSave={refetch} onClose={() => setShowGoalsForm(false)} />}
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
                                    width: `${getPercent(totals[key], activeGoals[key])}%`,
                                    background: getColor(totals[key], activeGoals[key])
                                }}
                            />
                        </div>
                        <div className="goal-label">
                            Goal: {activeGoals[key]} {unit} — {getPercent(totals[key], activeGoals[key])}%
                        </div>
                    </div>
                ))}
            </div>
            <h3>Meals Logged on {selectedDate}</h3>
            {filteredMeals.length === 0 ? (
                <p>No meals logged for this date.</p>
            ) : (
                <ul className="meal-list">
                    {filteredMeals.map((meal, index) => (
                        <li key={index} className="meal-item">
                            {editIndex === index ? (
                                <div className="meal-edit-form">
                                    <input type="text" value={editData.food_name} onChange={(e) => setEditData({ ...editData, food_name: e.target.value })} />
                                    <input type="number" value={editData.calories} onChange={(e) => setEditData({ ...editData, calories: e.target.value })} />
                                    <input type="number" value={editData.protein} onChange={(e) => setEditData({ ...editData, protein: e.target.value })} />
                                    <input type="number" value={editData.carbs} onChange={(e) => setEditData({ ...editData, carbs: e.target.value })} />
                                    <input type="number" value={editData.fats} onChange={(e) => setEditData({ ...editData, fats: e.target.value })} />
                                    <button onClick={() => { onUpdateMeal(meal.id, editData); setEditIndex(null) }}>Save</button>
                                    <button onClick={() => setEditIndex(null)}>Cancel</button>
                                </div>
                            ) : (
                                <div className="meal-row">
                                    <div className="meal-info">
                                        <strong>{meal.food_name}</strong>
                                        <span className="meal-macros">{meal.calories} cal | P: {meal.protein}g | C: {meal.carbs}g | F: {meal.fats}g</span>
                                        <span className="meal-time">{meal.date}</span>
                                    </div>
                                    <div className="meal-actions">
                                        <button onClick={() => { setEditIndex(index); setEditData({ ...meal }) }}>Edit</button>
                                        <button onClick={() => onDeleteMeal(meal.id)}>Delete</button>
                                    </div>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export default NutritionDashboard
