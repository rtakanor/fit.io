import { useState } from 'react';
import { useMealPlan } from '../hooks/useMealPlan';
import './MealPlan.css';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MEAL_ORDER = ['breakfast', 'lunch', 'dinner', 'snack'];

const MealPlan = () => {
const [preferences, setPreferences] = useState('');
const [showShoppingList, setShowShoppingList] = useState(false);

const {
    loading,
    error,
    plan,
    selectedDayIndex,
    setSelectedDayIndex,
    shoppingList,
    shoppingListLoading,
    generatePlan,
    fetchShoppingList,
    loggedMealType,
    logMeal,
} = useMealPlan();

function handleGenerate() {
    setShowShoppingList(false);
    generatePlan(preferences.trim() || null);
}

function handleShoppingListToggle() {
    if (!showShoppingList && !shoppingList) {
    fetchShoppingList();
    }
    setShowShoppingList(prev => !prev);
}

const days = plan?.plan?.days ?? [];
const selectedDay = days[selectedDayIndex];
const meals = selectedDay
    ? MEAL_ORDER.map(type => selectedDay.meals.find(m => m.meal_type === type)).filter(Boolean)
    : [];

return (
    <div className="meal-plan-page">
    <div className="dashboard-panel meal-plan-header">
        <h1 className="section-title">Weekly Meal Plan</h1>
        <p className="muted-text">
        Generate a personalized 7-day meal plan based on your macro goals.
        </p>
    </div>

    <div className="dashboard-panel meal-plan-generate">
        <label className="meal-plan-label" htmlFor="preferences">
        Dietary preferences{' '}
        <span className="meal-plan-label-hint">(optional)</span>
        </label>
        <input
        id="preferences"
        className="meal-plan-input"
        type="text"
        placeholder="e.g. vegetarian, no nuts, gluten-free"
        value={preferences}
        onChange={e => setPreferences(e.target.value)}
        disabled={loading}
        />
        <button
        className="meal-plan-generate-btn"
        onClick={handleGenerate}
        disabled={loading}
        >
        {loading ? 'Generating…' : plan ? 'Regenerate Plan' : 'Generate Plan'}
        </button>
    </div>

    {loading && (
        <div className="meal-plan-loading">
        <div className="meal-plan-spinner" />
        <p className="meal-plan-loading-text">AI is building your 7-day meal plan…</p>
        <p className="meal-plan-loading-hint">This may take up to 30 seconds.</p>
        </div>
    )}

    {error && !loading && (
        <div className="meal-plan-error">{error}</div>
    )}

    {plan && !loading && (
        <>
        <div className="meal-plan-day-tabs">
            {DAY_LABELS.map((label, i) => (
            <button
                key={label}
                className={`meal-plan-day-tab ${selectedDayIndex === i ? 'active' : ''}`}
                onClick={() => setSelectedDayIndex(i)}>
                {label}
            </button>
            ))}
        </div>

        <div className="meal-plan-cards">
            {meals.map(meal => (
            <div key={meal.meal_type} className="meal-plan-card fitio-glass">
                <span className={`meal-plan-badge meal-plan-badge--${meal.meal_type}`}>
                {meal.meal_type.charAt(0).toUpperCase() + meal.meal_type.slice(1)}
                </span>
                <h3 className="meal-plan-card-name">{meal.name}</h3>
                <div className="meal-plan-macros">
                <div className="meal-plan-macro meal-plan-macro--cal">
                    <span className="meal-plan-macro-val">{meal.calories}</span>
                    <span className="meal-plan-macro-label">kcal</span>
                </div>
                <div className="meal-plan-macro meal-plan-macro--p">
                    <span className="meal-plan-macro-val">{meal.protein}g</span>
                    <span className="meal-plan-macro-label">protein</span>
                </div>
                <div className="meal-plan-macro meal-plan-macro--c">
                    <span className="meal-plan-macro-val">{meal.carbs}g</span>
                    <span className="meal-plan-macro-label">carbs</span>
                </div>
                <div className="meal-plan-macro meal-plan-macro--f">
                    <span className="meal-plan-macro-val">{meal.fats}g</span>
                    <span className="meal-plan-macro-label">fats</span>
                </div>
                </div>
                {meal.ingredients?.length > 0 && (
                <ul className="meal-plan-ingredients">
                    {meal.ingredients.map((ing, idx) => (
                    <li key={idx} className="meal-plan-ingredient-item">
                        {ing.quantity} {ing.unit} {ing.name}
                    </li>
                    ))}
                </ul>
                )}                                                                                                        
                <button
                    className="meal-plan-log-btn"
                    onClick={() => logMeal(meal)}
                    disabled={loggedMealType === meal.meal_type}>
                    {loggedMealType === meal.meal_type ? 'Logged!' : 'Add to Food Log'}
                </button>
            </div>
            ))}                                                                                                           
        </div>                                                                                                          
        <div className="meal-plan-shopping-section">
            <button
            className="meal-plan-shopping-btn"
            onClick={handleShoppingListToggle}
            disabled={shoppingListLoading}
            >
            {shoppingListLoading
                ? 'Loading…'
                : showShoppingList
                ? 'Hide Shopping List'
                : 'View Shopping List'}
            </button>

            {showShoppingList && shoppingList && (
            <div className="meal-plan-shopping-list fitio-glass">
                <div className="meal-plan-shopping-header">
                <h2 className="meal-plan-shopping-title">Shopping List</h2>
                <p className="muted-text">All ingredients for your 7-day plan, combined.</p>
                <button className="meal-plan-print-btn" onClick={() => window.print()}>
                    Print Shopping List
                </button>
                </div>
                <ul className="meal-plan-shopping-items">
                {[...shoppingList]
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((item, idx) => (
                    <li key={idx} className="meal-plan-shopping-item">
                        <span className="meal-plan-shopping-qty">
                        {item.quantity % 1 === 0
                            ? item.quantity
                            : item.quantity.toFixed(1)}{' '}
                        {item.unit}
                        </span>
                        <span className="meal-plan-shopping-name">{item.name}</span>
                    </li>
                    ))}
                </ul>
            </div>
            )}
        </div>
        </>
        )}
    </div>
);
};

export default MealPlan;
