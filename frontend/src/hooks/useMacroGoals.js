import { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '')

export default function useMacroGoals() {
    const [goals, setGoals] = useState(null)
    const [loading, setLoading] = useState(true)

    const fetchGoals = () => {
        const token = localStorage.getItem('authToken')
        setLoading(true)
        if (!API_BASE) {
            console.error('VITE_API_URL is not configured; cannot fetch macro goals.')
            setLoading(false)
            return
        }
        axios.get(`${API_BASE}/api/macros/goals`, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => setGoals(res.data))
        .catch(err => console.error('Failed to fetch macro goals', err))
        .finally(() => setLoading(false))
    }

    useEffect(() => { fetchGoals() }, [])

    const saveGoals = (data) => {
        const token = localStorage.getItem('authToken')
        if (!API_BASE) {
            return Promise.reject(new Error('VITE_API_URL is not configured'))
        }
        return axios.put(`${API_BASE}/api/macros/goals`, data, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => {
            setGoals(res.data)
            return res.data
        })
    }

    return { goals, saveGoals, loading, refetch: fetchGoals }
}
