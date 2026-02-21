import { useState } from 'react'

// Hardcoded daily goals until backend supports user-defined targets
const DAILY_GOALS = {
    calories: 2000,
    protein: 150,
    carbs: 200,
    fats: 65
}

function NutritionDashboard({ meals, onDeleteMeal, onUpdateMeal }) {
    // Sum each nutrient across all logged meals for the day
    const totals = meals.reduce(
        (acc, meal) => ({
            calories: acc.calories + Number(meal.calories),
            protein: acc.protein + Number(meal.protein),
            carbs: acc.carbs + Number(meal.carbs),
            fats: acc.fats + Number(meal.fats)
        }),
        { calories: 0, protein: 0, carbs: 0, fats: 0 }
    )

    // Tracks which meal row is in edit mode and its current field values
    const [editIndex, setEditIndex] = useState(null)
    const [editData, setEditData] = useState({})

    // Returns progress percentage capped at 100 so bar never overflows
    const getPercent = (actual, goal) => Math.min(Math.round((actual / goal) * 100), 100)

    // Returns red if goal exceeded, yellow if approaching, green if on track 
    const getColor = (actual, goal) => {
        const percent = (actual / goal) * 100
        if (percent >= 100) return '#F44336'
        if (percent >= 75) return '#FFC107'
        return '#4CAF50'
    }

    return (
        <div>
            <h2>Today's Nutrition</h2>
            {['calories', 'protein', 'carbs', 'fats'].map((key) => (
                <div key={key} style={{ marginBottom: '16px' }}>
                    <p>
                        {key.charAt(0).toUpperCase() + key.slice(1)}: {totals[key]} / {DAILY_GOALS[key]}{key !== 'calories' ? 'g' : ''}
                    </p>
                    <div style={{ background: '#eee', borderRadius: '8px', height: '16px', width: '300px', margin: '0 auto' }}>
                        <div style={{
                            width: `${getPercent(totals[key], DAILY_GOALS[key])}%`,
                            background: getColor(totals[key], DAILY_GOALS[key]),
                            height: '100%',
                            borderRadius: '8px'
                        }} />
                    </div>
                </div>
            ))}
            <h3>Meals Logged Today</h3>
            {meals.length === 0 ? (
                <p>No meals logged yet.</p>
            ) : (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    {meals.map((meal, index) => (
                        <li key={index} style={{ marginBottom: '8px', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}>
                            {editIndex === index ? (
                                <div>
                                    <input type="text" value={editData.food_name} onChange={(e) => setEditData({ ...editData, food_name: e.target.value })} />
                                    <input type="number" value={editData.calories} onChange={(e) => setEditData({ ...editData, calories: e.target.value })} />
                                    <input type="number" value={editData.protein} onChange={(e) => setEditData({ ...editData, protein: e.target.value })} />
                                    <input type="number" value={editData.carbs} onChange={(e) => setEditData({ ...editData, carbs: e.target.value })} />
                                    <input type="number" value={editData.fats} onChange={(e) => setEditData({ ...editData, fats: e.target.value })} />
                                    <button onClick={() => { onUpdateMeal(index, editData); setEditIndex(null); }}>Save</button>
                                    <button onClick={() => setEditIndex(null)}>Cancel</button>
                                </div>
                            ) : (
                                <div>
                                    <strong>{meal.food_name}</strong> - {meal.calories} cal | P: {meal.protein}g | C: {meal.carbs}g | F: {meal.fats}g
                                    <span style={{ marginLeft: '8px', color: '#888', fontSize: '0.85em' }}>{meal.timestamp}</span>
                                    <button onClick={() => { setEditIndex(index); setEditData({ ...meal }) }}>Edit</button>
                                    <button onClick={() => onDeleteMeal(index)}>Delete</button>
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
