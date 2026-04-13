import { useState, useEffect, useRef } from 'react'
import useMacroGoals from './useMacroGoals'
import useUserProfile from './useUserProfile'
import { calculateMacros } from '../utils/macroCalculator'

export default function useMacroGoalsForm({ onSave, onClose }) {
    const { goals, saveGoals } = useMacroGoals()
    const { profile } = useUserProfile()
    const [activeTab, setActiveTab] = useState('manual')
    const [form, setForm] = useState({ calories: 2000, protein: 150, carbs: 200, fats: 65 })
    const [goal, setGoal] = useState('maintain')
    const [calculated, setCalculated] = useState(null)
    const initialized = useRef(false)
    const [saveError, setSaveError] = useState('')

    useEffect(() => {
        if (goals && !initialized.current) {
            initialized.current = true
            setForm({
                calories: goals.calories,
                protein: goals.protein,
                carbs: goals.carbs,
                fats: goals.fats
            })
        }
    }, [goals])

    const canCalculate = profile?.height && profile?.weight && profile?.age && profile?.sex && profile?.activity_level

    const handleCalculate = () => {
        const result = calculateMacros(
            profile.height, profile.weight, profile.age,
            profile.sex, profile.activity_level, goal
        )
        setCalculated(result)
    }

    const handleUseCalculated = () => {
        setForm(calculated)
        setActiveTab('manual')
        setCalculated(null)
    }

    const handleSave = () => {
        setSaveError('')
        saveGoals(form)
        .then(() => {
            onSave()
            onClose()
        })
        .catch(() => setSaveError('Failed to save goals. Please try again.'))
    }

    return {
        activeTab, setActiveTab,
        form, setForm,
        goal, setGoal,
        calculated,
        canCalculate,
        handleCalculate,
        handleUseCalculated,
        saveError,
        handleSave
    }
}
