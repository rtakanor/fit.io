import { useState } from 'react'
import NutritionDashboard from './components/NutritionDashboard'
import './App.css'

function App() {
  const [meals, setMeals] = useState([])
  const [view, setView] = useState('food') // 'home' | 'food'

  const addMeal = (meal) => {
    setMeals([...meals, { ...meal, timestamp: new Date().toLocaleTimeString() }])
  }

  return (
    <div className="app-root">
      <aside className="app-sidebar">
        <h2>Fit.io</h2>
        <nav className="app-nav">
          <button
            className={`app-nav-btn ${view === 'home' ? 'active' : ''}`}
            onClick={() => setView('home')}
          >
            Home
          </button>
          <button
            className={`app-nav-btn ${view === 'food' ? 'active' : ''}`}
            onClick={() => setView('food')}
          >
            Food
          </button>
        </nav>
      </aside>

      <main className="app-main">
        {view === 'home' && (
          <div className="app-home-box">
            <h1>Fit.io Project Foundation</h1>
            <p>Initialized by: <strong>Knowledge Neupane</strong></p>
          </div>
        )}

        {view === 'food' && (
          <NutritionDashboard onAddMeal={addMeal} />
        )}
      </main>
    </div>
  )
}

export default App
