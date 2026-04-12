import { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL;
function Achievements() {
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBadges = async () => {
      const token = localStorage.getItem('authToken');

      if (!token) {
        setError('You must be logged in to view achievements.');
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get(`${API_BASE}/api/badges/`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setBadges(res.data || []);
      } catch (err) {
        console.error('Failed to fetch badges:', err);
        setError('Failed to load achievements.');
      } finally {
        setLoading(false);
      }
    };

    fetchBadges();
  }, []);

  return (
    <div className="achievements-page">
      <h1>Achievements</h1>
      <p className="achievements-subtitle">
        View all badges you have earned so far.
      </p>

      {loading && <p>Loading achievements...</p>}

      {error && <p className="achievements-error">{error}</p>}

      {!loading && !error && badges.length === 0 && (
        <div className="achievements-empty">
          <h3>No badges earned yet</h3>
          <p>Start logging workouts and building streaks to unlock achievements.</p>
        </div>
      )}

      {!loading && !error && badges.length > 0 && (
        <div className="badges-grid">
          {badges.map((badge) => (
            <div key={badge.code} className="badge-card">
              <div className="badge-icon">🏅</div>
              <h3>{badge.name}</h3>
              <p>{badge.description}</p>
              <span className="badge-code">{badge.code}</span>
              <small className="badge-date">
                Earned: {new Date(badge.awarded_at).toLocaleString()}
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Achievements;