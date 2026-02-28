import { useEffect, useState } from 'react';
import axios from 'axios';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MealForm from './components/MealForm';
import NutritionDashboard from './components/NutritionDashboard';
import Register from './components/Register';
import Login from './components/Login';
import MainLayout from './components/MainLayout';
import AuthLayout from './components/AuthLayout';
import Home from './pages/Home';
import Food from './pages/Food';
import Activity from './pages/Activity';
import Profile from './pages/Profile';
import WorkoutForm from "./components/WorkoutForm";
import './App.css';

function App() {
  const [status, setStatus] = useState('Connecting to Flask...');
  const [meals, setMeals] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // check if token is stored
    const token = localStorage.getItem('authToken');
    if (token) {
      setIsAuthenticated(true);
    }

    axios
      .get('http://localhost:5000/api/status')
      .then(res => setStatus(res.data.message))
      .catch(() => setStatus('Flask is not running or CORS is blocked ❌'));
  }, []);

  const addMeal = (meal) => {
    setMeals([...meals, { ...meal, timestamp: new Date().toLocaleTimeString() }]);
  };

  const deleteMeal = (index) => {
    setMeals(meals.filter((_, i) => i !== index));
  };

  const updateMeal = (index, updatedMeal) => {
    setMeals(meals.map((m, i) => (i === index ? { ...m, ...updatedMeal } : m)));
  };

  return (
    <BrowserRouter>
      <Routes>
        {!isAuthenticated ? (
          <Route element={<AuthLayout />}>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Route>
        ) : (
          <>
            <Route path="/" element={<MainLayout setIsAuthenticated={setIsAuthenticated} />}>
              <Route index element={<Home status={status} />} />
              <Route
                path="food"
                element={
                  <Food
                    meals={meals}
                    onAddMeal={addMeal}
                    onDeleteMeal={deleteMeal}
                    onUpdateMeal={updateMeal}
                  />
                }
              />
              <Route path="activity" element={<Activity />} />
              <Route path="profile" element={<Profile />} />
              <Route path="workouts" element={<WorkoutForm token={localStorage.getItem('authToken')} />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
