import { Ruler } from 'lucide-react'
import useBodyStats from '../hooks/useBodyStats'
import { cmToFeetInches, kgToLbs } from '../utils/unitConversion'
import './BodyStatsWidget.css'

const ACTIVITY_LABELS = {
    sedentary: 'Sedentary',
    light: 'Lightly Active',
    moderate: 'Moderately Active',
    active: 'Active',
    very_active: 'Very Active'
}

export default function BodyStatsWidget() {
    const { profile, stats, setStats, editingStats, setEditingStats, hasStats, saveError, handleStatsSave, handleCancelEdit } = useBodyStats()

    return (
    <section className="profile-glass body-stats-section">
        <div className="profile-section-head">
            <Ruler size={18} className="profile-section-head__icon" />
            <h2 className="profile-section-head__title">Body Stats</h2>
            {hasStats && !editingStats && (
                <button type="button" className="body-stats-edit-btn" onClick={() => setEditingStats(true)}>
                    Edit
                </button>
            )}
        </div>

        {hasStats && !editingStats ? (
            <div className="profile-info-grid profile-info-grid--tight">
                {profile.height && (
                    <div className="profile-info-card profile-info-card--inline">
                        <span className="profile-info-card__label">Height</span>
                        <p className="profile-info-card__value"> {cmToFeetInches(profile.height)} ({profile.height} cm) </p>
                    </div>
                )}
                {profile.weight && (
                    <div className="profile-info-card profile-info-card--inline">
                        <span className="profile-info-card__label">Weight</span>
                        <p className="profile-info-card__value"> {kgToLbs(profile.weight)} lbs ({profile.weight} kg) </p>
                    </div>
                )}
                {profile.age && (
                    <div className="profile-info-card profile-info-card--inline">
                        <span className="profile-info-card__label">Age</span>
                        <p className="profile-info-card__value">{profile.age} yrs</p>
                    </div>
                )}
                {profile.sex && (
                    <div className="profile-info-card profile-info-card--inline">
                        <span className="profile-info-card__label">Sex</span>
                        <p className="profile-info-card__value">{profile.sex.charAt(0).toUpperCase() +
                            profile.sex.slice(1)}</p>
                    </div>
                )}
                {profile.activity_level && (
                    <div className="profile-info-card profile-info-card--inline">
                        <span className="profile-info-card__label">Activity Level</span>
                        <p className="profile-info-card__value">{ACTIVITY_LABELS[profile.activity_level] ??
                            profile.activity_level}</p>
                    </div>
                )}
            </div>
        ) : (
            <form className="body-stats-form" onSubmit={handleStatsSave}>
                <div className="body-stats-grid">
                    <label className="body-stats-label">
                        Height
                        <div className="body-stats-height-row">
                        <input
                            type="number"
                            className="body-stats-input"
                            placeholder="ft"
                            value={stats.feet}
                            onChange={e => setStats(s => ({ ...s, feet: e.target.value }))}
                        />
                        <input
                            type="number"
                            className="body-stats-input"
                            placeholder="in"
                            value={stats.inches}
                            onChange={e => setStats(s => ({ ...s, inches: e.target.value }))}
                        />
                        </div>
                    </label>
                    <label className="body-stats-label">
                        Weight (lbs)
                        <input
                            type="number"
                            className="body-stats-input"
                            value={stats.lbs}
                            onChange={e => setStats(s => ({ ...s, lbs: e.target.value }))}
                        />
                    </label>
                    <label className="body-stats-label">
                        Age
                        <input
                            type="number"
                            className="body-stats-input"
                            value={stats.age}
                            onChange={e => setStats(s => ({ ...s, age: e.target.value }))}
                        />
                    </label>
                    <label className="body-stats-label">
                        Sex
                        <select
                            className="body-stats-input"
                            value={stats.sex}
                            onChange={e => setStats(s => ({ ...s, sex: e.target.value }))}
                        >
                            <option value="">Select</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                        </select>
                    </label>
                    <label className="body-stats-label">
                        Activity Level
                        <select
                            className="body-stats-input"
                            value={stats.activity_level}
                            onChange={e => setStats(s => ({ ...s, activity_level: e.target.value }))}
                        >
                            <option value="">Select</option>
                            <option value="sedentary">Sedentary</option>
                            <option value="light">Lightly Active</option>
                            <option value="moderate">Moderately Active</option>
                            <option value="active">Active</option>
                            <option value="very_active">Very Active</option>
                        </select>
                    </label>
                </div>
                {saveError && <p className="body-stats-error">{saveError}</p>}
                <div className="body-stats-actions">
                    <button type="submit" className="body-stats-save-btn">Save Stats</button>
                    {hasStats && (
                        <button type="button" className="profile-btn-ghost" 
                            onClick={handleCancelEdit}>Cancel</button>
                    )}
                </div>
            </form>
        )}
    </section>
)
}
