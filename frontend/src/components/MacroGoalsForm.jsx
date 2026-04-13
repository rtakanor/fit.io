import useMacroGoalsForm from '../hooks/useMacroGoalsForm'
import './MacroGoalsForm.css'

const GOAL_OPTIONS = [
    { value: 'lose', label: 'Lose Weight' },
    { value: 'maintain', label: 'Maintain Weight' },
    { value: 'gain', label: 'Gain Muscle' }
]

export default function MacroGoalsForm({ onSave, onClose }) {
    const {
        activeTab, setActiveTab,
        form, setForm,
        goal, setGoal,
        calculated,
        canCalculate,
        handleCalculate,
        handleUseCalculated,
        saveError,
        handleSave
    } = useMacroGoalsForm({ onSave, onClose })

    return (
        <div className="macro-goals-form">
            <div className="macro-goals-tabs">
                <button
                    type="button"
                    className={`macro-goals-tab ${activeTab === 'manual' ? 'macro-goals-tab--active' : ''}`}
                    onClick={() => setActiveTab('manual')}>
                    Manual
                </button>
                <button
                    type="button"
                    className={`macro-goals-tab ${activeTab === 'calculator' ? 'macro-goals-tab--active' : ''}`}
                    onClick={() => setActiveTab('calculator')}>
                    Calculator
                </button>
            </div>

            {activeTab === 'manual' ? (
                <div className="macro-goals-inputs">
                    {['calories', 'protein', 'carbs', 'fats'].map(key => (
                        <label key={key} className="macro-goals-label">
                            {key.charAt(0).toUpperCase() + key.slice(1)}
                            {key === 'calories' ? ' (kcal)' : ' (g)'}
                            <input
                                type="number"
                                className="macro-goals-input"
                                value={form[key]}
                                onChange={e => setForm(f => ({ ...f, [key]: Number(e.target.value) }))}/>
                        </label>
                    ))}
                </div>
            ) : (
                <div className="macro-goals-calculator">
                    {canCalculate ? (
                        <>
                            <p className="macro-goals-hint">
                                Using your saved body stats from Profile. Update them there if anything has changed.
                            </p>
                            <label className="macro-goals-label">
                                Goal
                                <select
                                    className="macro-goals-input"
                                    value={goal}
                                    onChange={e => { setGoal(e.target.value); }}>
                                    {GOAL_OPTIONS.map(o => (
                                        <option key={o.value} value={o.value}>{o.label}</option>
                                    ))}
                                </select>
                            </label>
                            <button type="button" className="macro-goals-calc-btn" onClick={handleCalculate}>
                                Calculate
                            </button>
                            {calculated && (
                                <div className="macro-goals-result">
                                    <div className="macro-goals-result-grid">
                                        <span>Calories</span><strong>{calculated.calories} kcal</strong>
                                        <span>Protein</span><strong>{calculated.protein}g</strong>
                                        <span>Carbs</span><strong>{calculated.carbs}g</strong>
                                        <span>Fats</span><strong>{calculated.fats}g</strong>
                                    </div>
                                    <button type="button" className="macro-goals-use-btn" onClick={handleUseCalculated}>
                                        Use these values
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <p className="macro-goals-hint">
                            Fill in your body stats on the Profile page first to use the calculator.
                        </p>
                    )}
                </div>
            )}
            {saveError && <p className="macro-goals-error">{saveError}</p>}
            <div className="macro-goals-actions">
                <button type="button" className="macro-goals-save-btn" onClick={handleSave}>
                    Save Goals
                </button>
                <button type="button" className="macro-goals-cancel-btn" onClick={onClose}>
                    Cancel
                </button>
            </div>
        </div>
    )
}
