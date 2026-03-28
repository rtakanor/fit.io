import { useState, useEffect } from 'react'
import './RecentFoods.css'

const API_BASE = 'http://localhost:5000'

/**
 * RecentFoods Component
 * 
 * Displays recently and frequently logged foods for quick re-logging.
 * Allows users to one-click log previously eaten foods with saved macros.
 * 
 * Props:
 *   onSelectFood: Callback function when user clicks a food
 *                 Receives food object with: food_name, calories, protein, carbs, fats
 *   limit: Number of foods to display (default: 8)
 */
function RecentFoods({ onSelectFood, limit = 8 }) {
    const [foods, setFoods] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchRecentFoods = async () => {
            try {
                const token = localStorage.getItem('authToken')
                if (!token) {
                    setError('Authentication required')
                    setLoading(false)
                    return
                }

                const response = await fetch(
                    `${API_BASE}/api/meals/recent-foods?limit=${limit}`,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    }
                )

                if (!response.ok) {
                    throw new Error('Failed to fetch recent foods')
                }

                const data = await response.json()
                setFoods(data.recent_foods || [])
                setError(null)
            } catch (err) {
                console.error('Error fetching recent foods:', err)
                setError('Could not load recent foods')
                setFoods([])
            } finally {
                setLoading(false)
            }
        }

        fetchRecentFoods()
    }, [limit])

    const handleFoodClick = (food) => {
        // Format food data to match form field names
        const formattedFood = {
            food_name: food.food_name,
            calories: food.calories,
            protein: food.protein,
            carbs: food.carbs,
            fats: food.fats
        }
        onSelectFood(formattedFood)
    }

    if (loading) {
        return (
            <div className="recent-foods">
                <h3>Recent Foods</h3>
                <div className="foods-loading">Loading...</div>
            </div>
        )
    }

    if (foods.length === 0) {
        return (
            <div className="recent-foods">
                <h3>Recent Foods</h3>
                {error ? (
                    <p className="error-message">{error}</p>
                ) : (
                    <p className="no-foods">No recent foods yet. Log your first meal!</p>
                )}
            </div>
        )
    }

    return (
        <div className="recent-foods">
            <h3>Recent Foods</h3>
            {error && <p className="error-message">{error}</p>}
            <div className="foods-grid">
                {foods.map((food) => (
                    <button
                        key={food.id}
                        className="food-item"
                        onClick={() => handleFoodClick(food)}
                        title={`${food.food_name}\n${food.calories}cal | P: ${food.protein}g | C: ${food.carbs}g | F: ${food.fats}g`}
                    >
                        <div className="food-name">{food.food_name}</div>
                        <div className="food-macros">
                            <span className="macro-badge">{Math.round(food.calories)}cal</span>
                            <span className="macro-badge macro-protein">P: {Math.round(food.protein)}g</span>
                        </div>
                        <div className="food-frequency">
                            Logged {food.frequency_count} time{food.frequency_count !== 1 ? 's' : ''}
                        </div>
                    </button>
                ))}
            </div>
        </div>
    )
}

export default RecentFoods
