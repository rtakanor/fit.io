import { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL;
const ALL_BADGES = [
    {
        code: 'FIRST_WORKOUT',
        name: 'First Workout',
        description: 'Log your first workout.',
        requirement: 'Log 1 workout'
    },
    {
        code: 'TEN_WORKOUTS',
        name: 'Ten Workouts',
        description: 'Log ten total workouts.',
        requirement: 'Log 10 workouts'
    },
    {
        code: 'THREE_DAY_STREAK',
        name: 'Three Day Streak',
        description: 'Keep your streak going for three days.',
        requirement: 'Reach a 3-day streak'
    },
    {
        code: 'SEVEN_DAY_STREAK',
        name: 'Seven Day Streak',
        description: 'Stay consistent for a full week.',
        requirement: 'Reach a 7-day streak'
    }
];

function Achievements() {
    const [earnedBadges, setEarnedBadges] = useState([]);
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

                const badgeData = Array.isArray(res.data) ? res.data : res.data.badges || [];
                setEarnedBadges(badgeData);
            } catch (err) {
                console.error('Failed to fetch badges:', err);
                setError('Failed to load achievements.');
            } finally {
                setLoading(false);
            }
        };

        fetchBadges();
    }, []);

    const earnedCodes = earnedBadges.map((badge) => badge.code);

    const lockedBadges = ALL_BADGES.filter(
        (badge) => !earnedCodes.includes(badge.code)
    );

    return (
        <div className="achievements-page">
            <h1>Achievements</h1>
            <p className="achievements-subtitle">
                Track the badges you have earned and see what you can unlock next.
            </p>

            {loading && <p>Loading achievements...</p>}

            {error && <p className="achievements-error">{error}</p>}

            {!loading && !error && (
                <>
                    <section className="achievements-section">
                        <h2>Earned Badges</h2>

                        {earnedBadges.length === 0 ? (
                            <div className="achievements-empty">
                                <h3>No badges earned yet</h3>
                                <p>
                                    Start logging workouts and building streaks to unlock achievements.
                                </p>
                            </div>
                        ) : (
                            <div className="badges-grid">
                                {earnedBadges.map((badge) => (
                                    <div key={badge.code} className="badge-card earned">
                                        <div className="badge-icon">🏅</div>
                                        <h3>{badge.name}</h3>
                                        <p>{badge.description}</p>
                                        <span className="badge-code">{badge.code}</span>
                                        {badge.awarded_at && (
                                            <small className="badge-date">
                                                Earned: {new Date(badge.awarded_at).toLocaleString()}
                                            </small>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="achievements-section">
                        <h2>Locked Badges</h2>

                        {lockedBadges.length === 0 ? (
                            <div className="achievements-empty">
                                <h3>All badges unlocked</h3>
                                <p>You have earned every available badge. Great work!</p>
                            </div>
                        ) : (
                            <div className="badges-grid">
                                {lockedBadges.map((badge) => (
                                    <div key={badge.code} className="badge-card locked">
                                        <div className="badge-icon locked-icon">🔒</div>
                                        <h3>{badge.name}</h3>
                                        <p>{badge.description}</p>
                                        <span className="badge-requirement">
                                            Requirement: {badge.requirement}
                                        </span>
                                        <span className="badge-code">{badge.code}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}

export default Achievements;