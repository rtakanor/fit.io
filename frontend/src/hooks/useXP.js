// SRP — This hook owns all XP data fetching so XPWidget only handles rendering.
import {useState, useEffect} from 'react';
import axios from 'axios';

const useXP = () => {
    const [xpData, setXpData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        axios.get(`${import.meta.env.VITE_API_URL}/api/xp/`, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => {
            setXpData(res.data);
            setLoading(false);
        })
        .catch(() => {
            setError('Failed to load XP data');
            setLoading(false);
        });
    }, []);

    return { xpData, loading, error };
};

export default useXP;