import {useState, useEffect} from 'react';
import axios from 'axios';

const LEVEL_TITLES = [
    "", "Starter", "Mover", "Regular", "Active", "Fit", "Strong", "Athletic", "Elite", "Peak"
];

const ACTIVITY_LABELS = {
    meal: "Meal Tracked",
    workout: "Workout Tracked"
}

const APPENDS = [
    "On track",
    "Staying consistent",
    "Building the habit",
    "Nice work",
    "Making progress",
    "Building momentum",
    "Strong effort",
    "Keeping it going"
];

const hashDate = (dateStr) =>                                                                                         
      dateStr.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0); 

const XPWidget = () => {
    const [xpData, setXpData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [barWidth, setBarWidth] = useState(0);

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

    useEffect(() => {
        if (xpData) {
            setTimeout(() => setBarWidth(xpData.progress_percentage), 100); // Animate bar fill
        }
    }, [xpData]);

    if (loading) return <p style={{color: 'var(--color-text-muted)' }}>Loading XP...</p>;
    if (error) return <p style={{ color: '#f87171' }}>{error}</p>;

    const title = LEVEL_TITLES[xpData.level] || "Peak";

    return (
        <div className="dashboard-panel">
            <h2 className="section-title">Level {xpData.level} · {title}</h2>
            <p className= "muted-text">{xpData.total_xp} XP total</p>
            <div className="xp-bar-container">
                <div
                    className="xp-bar-fill"
                    style={{ width: `${barWidth}%` }}
                    />
                </div>
                <p className="muted-text">{xpData.xp_to_next_level} XP to next level</p>
            
            {xpData.recent_history.length > 0 && (
                <div className="xp-history">
                    <p className="xp-history-title">Recent Activity</p>
                    {xpData.recent_history.map((entry, index) => (
                        <div key={index} className="xp-history-item">                                                                         
                            <span className="xp-history-amount">+{entry.xp_amount} XP</span>                                                  
                            <span>· {ACTIVITY_LABELS[entry.activity_type] || entry.activity_type} · {APPENDS[Math.floor(Math.random() *           
                                    APPENDS.length)]}</span>                                     
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default XPWidget;