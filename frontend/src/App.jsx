import { useEffect, useState } from 'react'
import axios from 'axios'
import MealForm from './components/MealForm'
import NutritionDashboard from './components/NutritionDashboard'
import Register from './components/Register'
import Login from './components/Login'



function App() {
  const [status, setStatus] = useState("Connecting to Flask...")
  const [meals, setMeals] = useState([])
  const [showRegister, setShowRegister] = useState(false) //register current state
  const [showLogin, setShowLogin] = useState(false) //login current state


  // Holds all meals logged today; passed to MealForm to capture new entries and to NutritionDashboard to compute totals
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

  useEffect(() => {
    // Calling the Flask API that we built
    axios.get('http://localhost:5000/api/status')
      .then(res => setStatus(res.data.message))
      .catch(err => setStatus("Flask is not running or CORS is blocked ❌"));
  }, [])


  if (showRegister) {
    return (
    <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'sans-serif' }}>
      <button onClick={() => setShowRegister(false)} style={{ marginBottom: '20px' }}>
        Back
        </button>
        <Register />
      </div>
    )
}

  if (showLogin) {
    return (
      <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'sans-serif' }}>
        <button onClick={() => setShowLogin(false)} style={{ marginBottom: '20px' }}>
          Back
        </button>
        <Login />
      </div>
    )
  }


  return (
    <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'sans-serif' }}>
      <h1>Fit.io Project Foundation</h1>

      <button onClick={() => setShowRegister(true)} style={{ marginBottom: '20px' }}>
        Test Register Page
        </button>

      <button onClick={() => setShowLogin(true)} style={{ marginBottom: '20px' }}>
        Test Login Page
      </button>

      <div style={{ padding: '20px', border: '2px solid #4CAF50', display: 'inline-block', borderRadius: '10px' }}>
        <p>Backend Status: <strong>{status}</strong></p>
      </div>
      <p style={{ marginTop: '20px' }}>Initialized by: <strong>Knowledge Neupane</strong></p>
      <MealForm onAddMeal={addMeal} />
      <NutritionDashboard meals={meals} onDeleteMeal={deleteMeal} onUpdateMeal={updateMeal} />
    </div>
  )
}

export default App