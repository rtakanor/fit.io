// Hardcoded daily goals until backend supports user-defined targets
const DAILY_GOALS = {
    calories: 2000,
    protein: 150,
    carbs: 200,
    fats: 65
}

function NutritionDashboard({ meals }) {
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
        </div>
    )
}

export default NutritionDashboard
