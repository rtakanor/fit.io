import useStreak from '../hooks/useStreak';
import './StreakCard.css';

const StreakCard = () => {
    const { streakData, loading, error } = useStreak()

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
            </div>
        </div>
    );
};

export default StreakCard;