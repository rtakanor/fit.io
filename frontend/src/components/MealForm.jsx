import { useState, useEffect } from 'react'
import RecentFoods from './RecentFoods'
import './MealForm.css'

/**
 * @typedef {Object} VisionMealPrefill
 * @property {string} food_name
 * @property {number} calories
 * @property {number} protein
 * @property {number} carbs
 * @property {number} fats
 */

/**
 * @param {Object} props
 * @param {Function} props.onAddMeal
 * @param {Object|null} [props.visionPrefill]
 * @param {number} [props.visionPrefillNonce]
 * @param {number} [props.formResetNonce] — increment to clear the form (e.g. user clicked "Not what you're eating?").
 */
function MealForm({ onAddMeal, savingMeal,visionPrefill = null, visionPrefillNonce = 0, formResetNonce = 0 }) {
    const [formData, setFormData] = useState({
        food_name: '',
        calories: '',
        protein: '',
        carbs: '',
        fats: ''
    })

    const [errors, setErrors] = useState({})
    const [xpEarned, setXpEarned] = useState(0)
    const [levelUp, setLevelUp] = useState(null)
    const [newBadges, setNewBadges] = useState([])
    const [successMessage, setSuccessMessage] = useState("")

    useEffect(() => {
        if (!visionPrefill || visionPrefillNonce < 1) return
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sync form when parent passes CV prefill
        setFormData({
            food_name: visionPrefill.food_name ?? '',
            calories: visionPrefill.calories != null ? String(visionPrefill.calories) : '',
            protein: visionPrefill.protein != null ? String(visionPrefill.protein) : '',
            carbs: visionPrefill.carbs != null ? String(visionPrefill.carbs) : '',
            fats: visionPrefill.fats != null ? String(visionPrefill.fats) : '',
        })
        setErrors({})
    }, [visionPrefill, visionPrefillNonce])

    // Task 9.3: clear manual fields when parent signals override / low-confidence path
    useEffect(() => {
        if (formResetNonce < 1) return
        // eslint-disable-next-line react-hooks/set-state-in-effect -- parent bumps nonce to reset after CV override
        setFormData({ food_name: '', calories: '', protein: '', carbs: '', fats: '' })
        setErrors({})
    }, [formResetNonce])

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    /**
     * Handle when user clicks a recent food
     * Populates form with the food's saved macros
     */
    const handleSelectFood = (food) => {
        setFormData({
            food_name: food.food_name,
            calories: food.calories.toString(),
            protein: food.protein.toString(),
            carbs: food.carbs.toString(),
            fats: food.fats.toString()
        })
        setErrors({})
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

    const handleSubmit = async (e) => {
        e.preventDefault()
        setXpEarned(0) // Reset XP earned on new submission
        setLevelUp(null)
        setNewBadges([])
        setSuccessMessage("")
        const newErrors = validate()
        setErrors(newErrors)
        if (Object.keys(newErrors).length > 0) return
        const mealData = { ...formData }
        const result = await onAddMeal(mealData)

        setSuccessMessage("Meal logged successfully!")
        setXpEarned(result?.xp?.xp_earned || 0)

        const awardedBadges = result?.new_badges || []
        setNewBadges(awardedBadges)

        if (result?.xp?.leveled_up) {
            setLevelUp(result.xp.new_level)
            setTimeout(() => setLevelUp(null), 4000)
        }
        setFormData({ food_name: '', calories: '', protein: '', carbs: '', fats: '' })
        setErrors({})
    }

    return (
        <div className="meal-form">
            <h2>Log a Meal</h2>

            {/* Recent Foods Quick Access Section */}
            <RecentFoods onSelectFood={handleSelectFood} limit={8} />

            <form onSubmit={handleSubmit} noValidate>
                <div className="field">
                    <label>Food Name</label>
                    <input type="text" name="food_name" value={formData.food_name} onChange={handleChange} />
                    {errors.food_name && <span className="error">{errors.food_name}</span>}
                </div>
                <div className="field">
                    <label>Calories</label>
                    <input type="number" name="calories" value={formData.calories} onChange={handleChange} />
                    {errors.calories && <span className="error">{errors.calories}</span>}
                </div>
                <div className="field">
                    <label>Protein (g)</label>
                    <input type="number" name="protein" value={formData.protein} onChange={handleChange} />
                    {errors.protein && <span className="error">{errors.protein}</span>}
                </div>
                <div className="field">
                    <label>Carbs (g)</label>
                    <input type="number" name="carbs" value={formData.carbs} onChange={handleChange} />
                    {errors.carbs && <span className="error">{errors.carbs}</span>}
                </div>
                <div className="field">
                    <label>Fats (g)</label>
                    <input type="number" name="fats" value={formData.fats} onChange={handleChange} />
                    {errors.fats && <span className="error">{errors.fats}</span>}
                </div>
                <button type="submit" disabled={savingMeal}>
                    {savingMeal ? "Saving..." : "Log Meal"}
                </button>
            </form>
            {successMessage && (
                <div className="meal-success-banner">
                    {successMessage}
                </div>
            )}

            {newBadges.length > 0 && (
                <div className="badge-unlock-banner">
                    <p className="badge-unlock-title">New badge unlocked!</p>
                    <div className="badge-unlock-list">
                        {newBadges.map((badge) => (
                            <div key={badge.code} className="badge-unlock-item">
                                <strong>{badge.name}</strong>
                                <span>{badge.description}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {xpEarned > 0 && (<p className="xp-earned">+{xpEarned} XP Earned!</p>)}
            {levelUp && (
                <div className="level-up-popup">
                    Level Up! You reached Level {levelUp}!
                </div>
            )}
        </div>
    )
}

export default MealForm
