import { useState, useEffect } from 'react'
import axios from 'axios'

export default function useMacroGoals() {
    const [goals, setGoals] = useState(null)
    const [loading, setLoading] = useState(true)

    const fetchGoals = () => {
        const token = localStorage.getItem('authToken')
        setLoading(true)
        axios.get('http://localhost:5000/api/macros/goals', {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => setGoals(res.data))
        .catch(err => console.error('Failed to fetch macro goals', err))
        .finally(() => setLoading(false))
    }

    useEffect(() => { fetchGoals() }, [])

    const saveGoals = (data) => {
        const token = localStorage.getItem('authToken')
        return axios.put('http://localhost:5000/api/macros/goals', data, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => {
            setGoals(res.data)
            return res.data
        })
    }

    return { goals, saveGoals, loading, refetch: fetchGoals }
}
