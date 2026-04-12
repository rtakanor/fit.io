// SRP — This hook owns all streak data fetching so StreakCard only handles rendering.                                
import { useState, useEffect } from 'react';
import axios from 'axios';

const useStreak = () => {
    const [streakData, setStreakData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        axios.get(`${import.meta.env.VITE_API_URL}/api/user/streak`, {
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

    return { streakData, loading, error };
};

export default useStreak;