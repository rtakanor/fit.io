import { useState, useEffect } from 'react'
import useUserProfile from './useUserProfile'
import { feetInchesToCm, lbsToKg, cmToFtIn, kgToLbs } from '../utils/unitConversion'

export default function useBodyStats() {
    const { profile, saveProfile } = useUserProfile()
    const [editingStats, setEditingStats] = useState(false)
    const [stats, setStats] = useState({ feet: '', inches: '', lbs: '', age: '', sex: '', activity_level: '' })
    const [saveError, setSaveError] = useState('')

    useEffect(() => {
        if (profile) {
            const { feet, inches } = cmToFtIn(profile.height)
            setStats({
                feet,
                inches,
                lbs: profile.weight ? String(kgToLbs(profile.weight)) : '',
                age: profile.age ?? '',
                sex: profile.sex ?? '',
                activity_level: profile.activity_level ?? ''
            })
        }
    }, [profile])

    const hasStats = profile && (profile.height || profile.weight || profile.age || profile.sex || profile.activity_level)

    const handleStatsSave = (e) => {
        e.preventDefault()
        setSaveError('')
        saveProfile({
            height: stats.feet || stats.inches ? feetInchesToCm(stats.feet, stats.inches) : null,
            weight: stats.lbs ? lbsToKg(stats.lbs) : null,
            age: stats.age ? Number(stats.age) : null,
            sex: stats.sex || null,
            activity_level: stats.activity_level || null
        })
        .then(() => setEditingStats(false))
        .catch((err) => {
            const data = err?.response?.data
            if (data?.errors && Array.isArray(data.errors)) {
                setSaveError(data.errors.join(' '))
            } else {
                setSaveError(data?.error || 'Failed to save. Please try again.')
            }
        })
    }

    const handleCancelEdit = () => {
        const { feet, inches } = cmToFtIn(profile?.height)
        setSaveError('')
        setStats({
            feet,
            inches,
            lbs: profile?.weight ? String(kgToLbs(profile.weight)) : '',
            age: profile?.age ?? '',
            sex: profile?.sex ?? '',
            activity_level: profile?.activity_level ?? ''
        })
        setEditingStats(false)
    }

    return { profile, stats, setStats, editingStats, setEditingStats, hasStats, saveError, handleStatsSave, handleCancelEdit }
}
