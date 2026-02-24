import { useEffect, useState } from 'react'
import axios from 'axios'
import MealForm from './components/MealForm'
import NutritionDashboard from './components/NutritionDashboard'
import './App.css'

function App() {
  const [meals, setMeals] = useState([])
  const [view, setView] = useState('food') // 'home' | 'food'

  const addMeal = (meal) => {
    setMeals([...meals, { ...meal, timestamp: new Date().toLocaleTimeString() }])
  }

  // Removes a meal from the list by its position
  const deleteMeal = (index) => {
    setMeals(meals.filter((_, i) => i !== index))
  }

  // Replaces a meal at a given position with updated data
  const updateMeal = (index, updatedMeal) => {
    setMeals(meals.map((meal, i) => i === index ? { ...meal, ...updatedMeal } : meal))
  }

  return (
    <div className="app-root">
      <aside className="app-sidebar">
        <h2>Fit.io</h2>
        <nav className="app-nav">
          <button className={`app-nav-btn ${view === 'home' ? 'active' : ''}`} onClick={() => setView('home')}>Home</button>
          <button className={`app-nav-btn ${view === 'food' ? 'active' : ''}`} onClick={() => setView('food')}>Food</button>
          <button className={`app-nav-btn ${view === 'register' ? 'active' : ''}`} onClick={() => setView('register')}>Register</button>
          <button className={`app-nav-btn ${view === 'login' ? 'active' : ''}`} onClick={() => setView('login')}>Login</button>
        </nav>
      </aside>

      <main className="app-main">
        {view === 'home' && (
          <div className="app-home-box">
            <h1>Fit.io Project Foundation</h1>
            <p>Backend Status: <strong>{status}</strong></p>
            <p>Initialized by: <strong>Knowledge Neupane</strong></p>
          </div>
        )}

        {view === 'food' && (
          <div className="nutrition-dashboard">
            <div className="nutrition-panel">
              <MealForm onAddMeal={addMeal} />
            </div>
            <NutritionDashboard meals={meals} onDeleteMeal={deleteMeal} onUpdateMeal={updateMeal} />
          </div>
        )}

        {view === 'register' && <Register />}
        {view === 'login' && <Login />}
      </main>
    </div>
  )
}

export default App
