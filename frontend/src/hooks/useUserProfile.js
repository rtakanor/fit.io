import { useState, useEffect } from 'react'                                                                           
import axios from 'axios'                                                                                             
                                                                                                                    
export default function useUserProfile() {                                                                            
    const [profile, setProfile] = useState(null)                                                                    
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem('authToken')
        axios.get('http://localhost:5000/api/profile/stats', {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => setProfile(res.data))
        .catch(err => console.error('Failed to fetch user profile', err))
        .finally(() => setLoading(false))
    }, [])

    const saveProfile = (data) => {
        const token = localStorage.getItem('authToken')
        return axios.put('http://localhost:5000/api/profile/stats', data, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => {
            setProfile(res.data)
            return res.data
        })
    }

    return { profile, saveProfile, loading }
}
