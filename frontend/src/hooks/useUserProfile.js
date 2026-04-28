import { useState, useEffect } from 'react'                                                                           
import axios from 'axios'                                                                                             
                                                                                                                    
const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '')

export default function useUserProfile() {                                                                            
    const [profile, setProfile] = useState(null)                                                                    
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem('authToken')
        if (!API_BASE) {
            console.error('VITE_API_URL is not configured; cannot fetch user profile.')
            setLoading(false)
            return
        }
        axios.get(`${API_BASE}/api/profile/stats`, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => setProfile(res.data))
        .catch(err => console.error('Failed to fetch user profile', err))
        .finally(() => setLoading(false))
    }, [])

    const saveProfile = (data) => {
        const token = localStorage.getItem('authToken')
        if (!API_BASE) {
            return Promise.reject(new Error('VITE_API_URL is not configured'))
        }
        return axios.put(`${API_BASE}/api/profile/stats`, data, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => {
            setProfile(res.data)
            return res.data
        })
    }

    return { profile, saveProfile, loading }
}
