import {useState, useEffect} from 'react';
import axios from 'axios';

const XPWidget = () => {
    const [xpData, setXpData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        axios.get("http://localhost:5000/api/xp/", {
            headers: { Authorization: `Bearer ${token}`}
        })
        .then(res => {
            setXpData(res.data);
            setLoading(false);
        })
        .catch(() => {
            setError('Failed to load XP data');
            setLoading(false);
        })
    }, []);

    if (loading) return <p style={{color: 'var(--color-text-muted)' }}>Loading XP...</p>;
    if (error) return <p style={{ color: '#f87171' }}>{error}</p>;

    return (
        <div className="dashboard-panel">
            <h2 className="section-title">Level {xpData.level}</h2>
            <p className= "muted-text">{xpData.total_xp} XP total</p>
            <div className="xp-bar-container">
                <div
                    className="xp-bar-fill"
                    style={{ width: `${xpData.progress_percentage}%` }}
                    />
                </div>
                <p className="muted-text">{xpData.xp_to_next_level} XP to next level</p>
        </div>
    );
};

export default XPWidget;