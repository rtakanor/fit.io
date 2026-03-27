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

    if (loading) {
        return (
        <div className="dashboard-panel">
            <h2 className="section-title">Your Stats</h2>   {/*returns not only loading text but also section of panel title */}
            <div className="stat-grid">
                <div className="stat-card skeleton"></div>
                <div className="stat-card skeleton"></div> {/* simulation of loading card for better visuals*/}
                <div className="stat-card skeleton"></div>
                </div>
        </div>
        );
    }



    if (error) {
        return (
        <div className="dashboard-panel">
            <h2 className="section-title">Your Stats</h2>
            <p style={{ color: '#f87171' }}>{error}</p>
        </div>
        );
    }

    return (
        <div className="dashboard-panel">
            <h2 className="section-title">Your Stats</h2>
            <div className="stat-grid">
                <div className="stat-card">
                    <p className="stat-number">{streakData.current_streak}</p>
                    <p className="stat-label">Current Streak</p>
                    </div>
                <div className="stat-card">
                    <p className="stat-number">{streakData.longest_streak}</p>
                    <p className="stat-label">Longest Streak</p>
                    </div>
                <div className="stat-card">
                    <p className="stat-number">{streakData.total_points}</p>
                    <p className="stat-label">Total Points</p>
                    </div>
            </div>
        </div>
    );
};

export default StreakCard;