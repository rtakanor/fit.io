import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StreakCard from '../components/StreakCard';
import XPWidget from '../components/XPWidget';
import './Home.css';

const API_BASE = import.meta.env.VITE_API_URL;
function readUsernameFromToken() {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) return 'there';
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.username || 'there';
  } catch {
    return 'there';
  }
}

const Home = ({ status = 'Connecting to Flask...' }) => {
  const [username, setUsername] = useState('there');
  const [mealCount, setMealCount] = useState(0);
  const [workoutCount, setWorkoutCount] = useState(0);
  const [today, setToday] = useState({ calories: 0, protein: 0, carbs: 0, fats: 0 });
  const [statsError, setStatsError] = useState('');

  const authHeaders = useCallback(() => {
    const token = localStorage.getItem('authToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  useEffect(() => {
    setUsername(readUsernameFromToken());
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    let cancelled = false;
    (async () => {
      try {
        const [mRes, wRes, dRes] = await Promise.all([
          fetch(`${API_BASE}/api/meals/`, { headers: authHeaders() }),
          fetch(`${API_BASE}/api/workouts/`, { headers: authHeaders() }),
          fetch(`${API_BASE}/api/meals/daily-totals`, { headers: authHeaders() }),
        ]);
        if (cancelled) return;
        setStatsError('');
        if (mRes.ok) {
          const m = await mRes.json();
          setMealCount((m.meals || []).length);
        }
        if (wRes.ok) {
          const w = await wRes.json();
          setWorkoutCount((w.workouts || []).length);
        }
        if (dRes.ok) {
          const d = await dRes.json();
          setToday({
            calories: Number(d.calories) || 0,
            protein: Number(d.protein) || 0,
            carbs: Number(d.carbs) || 0,
            fats: Number(d.fats) || 0,
          });
        }
      } catch {
        if (!cancelled) setStatsError('Could not load nutrition summary.');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authHeaders]);

  return (
    <div className="home-page">
      <div className="home-hero">
        <div>
          <h1 className="home-hero__title">
            Welcome back, {username} ! 
          </h1>

    <p className="home-hero__subtitle">
      Let’s keep building your streak today.
    </p>
  </div>

  <div className="home-hero__status">
    {status}
  </div>
</div>

    <div className="home-analytics-row">
      <StreakCard />
      <XPWidget />
      </div>

      <div className="home-stats-row">
        <div className="home-stat-card fitio-glass">
          <div className="home-stat-card__head">
            <h2 className="home-stat-card__title">Today&apos;s fuel</h2>
          </div>
          <p className="home-stat-card__hint">Totals from meals logged today.</p>
          {statsError ? (
            <p className="muted-text" style={{ color: '#fca5a5' }}>
              {statsError}
            </p>
          ) : (
            <>
              <p className="home-today-kcal">
                {Math.round(today.calories)}
                <span className="home-today-kcal__unit"> kcal logged</span>
              </p>
              <div className="home-macro-row">
                <div className="home-macro-pill home-macro-pill--p">
                  <span className="home-macro-pill__l">P</span>
                  <span>{Math.round(today.protein)}g</span>
                </div>
                <div className="home-macro-pill home-macro-pill--c">
                  <span className="home-macro-pill__l">C</span>
                  <span>{Math.round(today.carbs)}g</span>
                </div>
                <div className="home-macro-pill home-macro-pill--f">
                  <span className="home-macro-pill__l">F</span>
                  <span>{Math.round(today.fats)}g</span>
                </div>
              </div>
              <Link className="home-inline-link" to="/food">
                Log or edit meals →
              </Link>
            </>
          )}
        </div>

        <div className="home-stat-card fitio-glass">
          <div className="home-stat-card__head">
            <h2 className="home-stat-card__title">At a glance</h2>
          </div>
          <p className="home-stat-card__hint">Lifetime counts on your account.</p>
          <div className="home-glance-grid">
            <div className="home-glance-cell">
              <span className="home-glance-cell__label">Meals tracked</span>
              <span className="home-glance-cell__val">{mealCount}</span>
            </div>
            <div className="home-glance-cell">
              <span className="home-glance-cell__label">Workouts</span>
              <span className="home-glance-cell__val">{workoutCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
