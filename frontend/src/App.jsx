import { useEffect, useState } from 'react';
import axios from 'axios';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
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
import WorkoutHistory from "./components/WorkoutHistory";

function PageTransition({ children, pageKey }) { //used to wrap pages with the given children and apply a fade-in animation when the route changes
  return (<div key={pageKey} className="page-transition">{children}</div>);
}


function AppRoutes({ status, isAuthenticated, setIsAuthenticated }) { // this component is created to get the current location using useLocation and pass it to Routes, which allows us to trigger animations on route changes in the PageTransition component
  const location = useLocation(); // get current location for route-based animations

  return <Routes location={location}>
        {!isAuthenticated ? (
          <Route element={<AuthLayout />}>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route
            path="/login"
            element={
            <PageTransition pageKey={location.pathname}>
              <Login setIsAuthenticated={setIsAuthenticated} />
              </PageTransition>
          }
          />
            <Route
            path="/register"
            element={
            <PageTransition pageKey={location.pathname}>
              <Register />
              </PageTransition>
            }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Route>
        ) : (
          <>
            <Route path="/" element={<MainLayout setIsAuthenticated={setIsAuthenticated} />}>
              <Route index element={<PageTransition pageKey={location.pathname}> 
                <Home status={status} /></PageTransition>} />
              <Route path="food" element={<PageTransition pageKey={location.pathname}><Food /></PageTransition>} />
              <Route path="activity" element={<PageTransition pageKey={location.pathname}><Activity /></PageTransition>} />
              <Route path="meal-plan" element={<PageTransition pageKey={location.pathname}><MealPlan /></PageTransition>} />
              <Route path="achievements" element={<PageTransition pageKey={location.pathname}><Achievements /></PageTransition>} />
              <Route path="profile" element={<PageTransition pageKey={location.pathname}><Profile setIsAuthenticated={setIsAuthenticated} /></PageTransition>} />
              <Route path="workouts" element={<PageTransition pageKey={location.pathname}><WorkoutForm token={localStorage.getItem('authToken')} /></PageTransition>} />
              <Route path="templates" element={<PageTransition pageKey={location.pathname}><WorkoutTemplates /></PageTransition>} />
              <Route path="workouts/:id" element={<PageTransition pageKey={location.pathname}><WorkoutDetails /></PageTransition>} />
              <Route path="session" element={<PageTransition pageKey={location.pathname}><WorkoutSession /></PageTransition>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
  </Routes>; // render routes with the current location to enable animations
}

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


  axios.get(`${import.meta.env.VITE_API_URL}/api/status`)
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
              <Route path="workouts" element={<WorkoutHistory />} />
              <Route path="workouts/new" element={<WorkoutForm />} />
              <Route path="workouts/:id" element={<WorkoutDetails />} />
              <Route path="templates" element={<WorkoutTemplates />} />
              <Route path="session" element={<WorkoutSession />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
