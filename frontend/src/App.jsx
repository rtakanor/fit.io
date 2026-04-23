import { useEffect, useState } from 'react';
import axios from 'axios';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Register from './components/Register';
import Login from './components/Login';
import MainLayout from './components/MainLayout';
import AuthLayout from './components/AuthLayout';
import Home from './pages/Home';
import Food from './pages/Food';
import Activity from './pages/Activity';
import Profile from './pages/Profile';
import WorkoutForm from "./components/WorkoutForm";
import WorkoutTemplates from "./components/WorkoutTemplates";
import WorkoutDetails from "./pages/WorkoutDetails";
import './App.css';
import Achievements from './pages/Achievements';
import WorkoutSession from "./components/WorkoutSession";
import MealPlan from './pages/MealPlan';

function App() {
  const [status, setStatus] = useState('Connecting to Flask...');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

useEffect(() => {
  // check if token is stored
  console.log(import.meta.env.VITE_API_URL);
  const token = localStorage.getItem('authToken');
  if (token) {
    setIsAuthenticated(true); // we have a token so we mark as authenticated
  }


  axios
    .get('${import.meta.env.VITE_API_URL}/api/status')
    .then(res => setStatus(res.data.message))
    .catch(() => setStatus('Flask is not running or CORS is blocked ❌'));

  // cleanup interceptor when component unmounts
}, []);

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
              <Route path="food" element={<Food />} />
              <Route path="meal-plan" element={<MealPlan />} />
              <Route path="activity" element={<Activity />} />
              <Route path="achievements" element={<Achievements />} />
              <Route path="profile" element={<Profile setIsAuthenticated={setIsAuthenticated} />} />
              <Route path="workouts" element={<WorkoutForm token={localStorage.getItem('authToken')} />} />
              <Route path="templates" element={<WorkoutTemplates />} />
              <Route path="workouts/:id" element={<WorkoutDetails />} />
              <Route path ="session" element={<WorkoutSession />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
