import { useState, useEffect } from 'react';
import axios from 'axios';

const StreakCard = () => {
    const [streakData, setStreakData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        axios.get("http://localhost:5000/api/user/streak", {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => {
            setStreakData(res.data);
            setLoading(false);
        })
        .catch(() => {
            setError('Could not load streak data.');
            setLoading(false);
        });
    }, []);

    if (loading) return <p style={{ color: 'var(--fitio-text-muted)' }}>Loading streak...</p>;
    if (error) return <p style={{ color: '#f87171' }}>{error}</p>;

    return (
        <div className="streak-card">
            <h2>Your Stats</h2>
            <div className="streak-stats">
                <div className="streak-stat">
                    <p className="streak-stat-value">{streakData.current_streak}</p>
                    <p className="streak-stat-label">Current Streak</p>
                </div>
                <div className="streak-stat">
                    <p className="streak-stat-value">{streakData.longest_streak}</p>
                    <p className="streak-stat-label">Longest Streak</p>
                </div>
                <div className="streak-stat">
                    <p className="streak-stat-value">{streakData.total_points}</p>
                    <p className="streak-stat-label">Total Points</p>
                </div>
            </div>
        </div>
    );
};

export default StreakCard;