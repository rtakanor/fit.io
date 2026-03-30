import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Flame,
  LogOut,
  Mail,
  Sparkles,
  Target,
  TrendingUp,
  User as UserIcon,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import './Profile.css';

const API_BASE = 'http://localhost:5000';

const LEVEL_TITLES = [
  '',
  'Starter',
  'Mover',
  'Regular',
  'Active',
  'Fit',
  'Strong',
  'Athletic',
  'Elite',
  'Peak',
];

function initialsFromName(name) {
  if (!name || typeof name !== 'string') return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const Profile = ({ setIsAuthenticated }) => {
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [xp, setXp] = useState(null);
  const [streak, setStreak] = useState(null);
  const [badges, setBadges] = useState([]);
  const [mealCount, setMealCount] = useState(0);
  const [workoutCount, setWorkoutCount] = useState(0);
  const [today, setToday] = useState({ calories: 0, protein: 0, carbs: 0, fats: 0 });
  const [xpBarWidth, setXpBarWidth] = useState(0);

  const authHeaders = useCallback(() => {
    const token = localStorage.getItem('authToken');
    return token
      ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      : {};
  }, []);

  const loadDashboard = useCallback(async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError('');
    try {
      const [pRes, xRes, sRes, bRes, mRes, wRes, dRes] = await Promise.all([
        fetch(`${API_BASE}/api/protected`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/xp/`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/user/streak`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/badges/`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/meals/`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/workouts/`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/meals/daily-totals`, { headers: authHeaders() }),
      ]);

      if (pRes.ok) {
        const p = await pRes.json();
        setUsername(p.username || '');
        setEmail(p.sub || '');
      } else {
        setLoadError('Could not load account.');
      }

      if (xRes.ok) setXp(await xRes.json());
      else setXp(null);

      if (sRes.ok) setStreak(await sRes.json());
      else setStreak(null);

      if (bRes.ok) {
        const raw = await bRes.json();
        setBadges(Array.isArray(raw) ? raw : []);
      } else setBadges([]);

      if (mRes.ok) {
        const m = await mRes.json();
        setMealCount((m.meals || []).length);
      } else setMealCount(0);

      if (wRes.ok) {
        const w = await wRes.json();
        setWorkoutCount((w.workouts || []).length);
      } else setWorkoutCount(0);

      if (dRes.ok) {
        const d = await dRes.json();
        setToday({
          calories: Number(d.calories) || 0,
          protein: Number(d.protein) || 0,
          carbs: Number(d.carbs) || 0,
          fats: Number(d.fats) || 0,
        });
      }
    } catch {
      setLoadError('Network error loading profile.');
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (xp) {
      const t = setTimeout(() => setXpBarWidth(xp.progress_percentage || 0), 120);
      return () => clearTimeout(t);
    }
    setXpBarWidth(0);
    return undefined;
  }, [xp]);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setIsAuthenticated(false);
    navigate('/login');
  };

  const handleDeleteAccount = async () => {
    try {
      const token = localStorage.getItem('authToken');
      await axios.delete(`${API_BASE}/api/user/delete`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      localStorage.removeItem('authToken');
      setIsAuthenticated(false);
      setShowDeleteModal(false);
      navigate('/login');
    } catch (error) {
      console.error('Error deleting account:', error);
      alert('Could not delete account');
    }
  };

  const level = xp?.level ?? 1;
  const levelTitle = LEVEL_TITLES[level] || `Level ${level}`;
  const totalXp = xp?.total_xp ?? 0;
  const xpToNext = xp?.xp_to_next_level ?? 0;

  if (loading) {
    return (
      <div className="profile-page">
        <p className="profile-loading">Loading your dashboard…</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <header className="profile-header profile-header--hero">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar-glow" aria-hidden />
          <div className="profile-avatar">{initialsFromName(username)}</div>
        </div>
        <div className="profile-header-text">
          <h1>{username || 'Athlete'}</h1>
          <p>
            {levelTitle} · {totalXp.toLocaleString()} XP
            {loadError ? ` · ${loadError}` : ''}
          </p>
          <div className="profile-header__chips">
            <span className="profile-chip">
              <Flame size={14} />
              {streak?.current_streak ?? 0}d streak
            </span>
            <span className="profile-chip profile-chip--muted">
              <Award size={14} />
              {badges.length} badges
            </span>
          </div>
        </div>
      </header>

      <div className="profile-dashboard-grid">
        <div className="profile-dashboard-col">
          <section className="profile-glass profile-card-elevated">
            <div className="profile-section-head">
              <Zap size={18} className="profile-section-head__icon" />
              <h2 className="profile-section-head__title">Level &amp; XP</h2>
            </div>
            <p className="profile-card-lead">
              Level <strong>{level}</strong> — {xpToNext > 0 ? `${xpToNext} XP to next level` : 'Max tier reached'}
            </p>
            <div className="profile-xp-bar-track">
              <div
                className="profile-xp-bar-fill"
                style={{ width: `${Math.min(100, Math.max(0, xpBarWidth))}%` }}
              />
            </div>
            <ul className="profile-mini-stats">
              <li>
                <TrendingUp size={16} />
                <span>Total XP</span>
                <strong>{totalXp.toLocaleString()}</strong>
              </li>
              <li>
                <Target size={16} />
                <span>Workouts logged</span>
                <strong>{workoutCount}</strong>
              </li>
            </ul>
          </section>

          <section className="profile-glass profile-card-elevated">
            <div className="profile-section-head">
              <Flame size={18} className="profile-section-head__icon profile-section-head__icon--fire" />
              <h2 className="profile-section-head__title">Consistency</h2>
            </div>
            <ul className="profile-streak-grid">
              <li>
                <span className="profile-streak-grid__label">Current</span>
                <span className="profile-streak-grid__val">{streak?.current_streak ?? 0}d</span>
              </li>
              <li>
                <span className="profile-streak-grid__label">Best</span>
                <span className="profile-streak-grid__val">{streak?.longest_streak ?? 0}d</span>
              </li>
              <li>
                <span className="profile-streak-grid__label">Points</span>
                <span className="profile-streak-grid__val">{streak?.total_points ?? 0}</span>
              </li>
            </ul>
          </section>
        </div>

        <div className="profile-dashboard-col">
          <section className="profile-glass profile-card-elevated">
            <div className="profile-section-head">
              <UtensilsCrossed size={18} className="profile-section-head__icon" />
              <h2 className="profile-section-head__title">Today&apos;s fuel</h2>
            </div>
            <p className="profile-today-kcal">
              {Math.round(today.calories)}
              <span className="profile-today-kcal__unit"> kcal logged</span>
            </p>
            <div className="profile-macro-row">
              <div className="profile-macro-pill profile-macro-pill--p">
                <span className="profile-macro-pill__l">P</span>
                <span>{Math.round(today.protein)}g</span>
              </div>
              <div className="profile-macro-pill profile-macro-pill--c">
                <span className="profile-macro-pill__l">C</span>
                <span>{Math.round(today.carbs)}g</span>
              </div>
              <div className="profile-macro-pill profile-macro-pill--f">
                <span className="profile-macro-pill__l">F</span>
                <span>{Math.round(today.fats)}g</span>
              </div>
            </div>
            <Link className="profile-inline-link" to="/food">
              Log another meal →
            </Link>
          </section>

          <section className="profile-glass profile-card-elevated">
            <div className="profile-section-head">
              <Sparkles size={18} className="profile-section-head__icon profile-section-head__icon--gold" />
              <h2 className="profile-section-head__title">At a glance</h2>
            </div>
            <div className="profile-glance-grid">
              <div className="profile-glance-cell">
                <span className="profile-glance-cell__label">Meals tracked</span>
                <span className="profile-glance-cell__val">{mealCount}</span>
              </div>
              <div className="profile-glance-cell">
                <span className="profile-glance-cell__label">Workouts</span>
                <span className="profile-glance-cell__val">{workoutCount}</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      <section className="profile-glass profile-badges-section">
        <div className="profile-section-head">
          <Award size={18} className="profile-section-head__icon" />
          <h2 className="profile-section-head__title">Badges</h2>
          <span className="profile-badges-count">{badges.length} earned</span>
        </div>
        {badges.length === 0 ? (
          <p className="profile-badges-empty">
            Complete workouts and log meals to unlock badges — your case starts empty.
          </p>
        ) : (
          <ul className="profile-badges-list">
            {badges.slice(0, 8).map((b) => (
              <li key={`${b.code}-${b.awarded_at}`} className="profile-badge-tile">
                <span className="profile-badge-tile__icon" aria-hidden>
                  🏅
                </span>
                <div className="profile-badge-tile__body">
                  <span className="profile-badge-tile__name">{b.name}</span>
                  <span className="profile-badge-tile__desc">{b.description}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="profile-glass profile-account-panel">
        <div className="profile-section-head">
          <UserIcon size={18} className="profile-section-head__icon" />
          <h2 className="profile-section-head__title">Account</h2>
        </div>
        <div className="profile-info-grid profile-info-grid--tight">
          <div className="profile-info-card profile-info-card--inline">
            <span className="profile-info-card__label">
              <UserIcon size={14} /> Display name
            </span>
            <p className="profile-info-card__value">{username || '—'}</p>
          </div>
          <div className="profile-info-card profile-info-card--inline">
            <span className="profile-info-card__label">
              <Mail size={14} /> Email
            </span>
            <p className="profile-info-card__value">{email || '—'}</p>
          </div>
        </div>
        <p className="profile-account-note">
          Name and email come from your login. Profile goals and avatars can plug in here when the
          API grows.
        </p>
      </section>

      <div className="profile-footer-actions">
        <button type="button" className="profile-btn-logout" onClick={handleLogout}>
          <LogOut size={18} strokeWidth={2} />
          Logout
        </button>
        <button type="button" className="profile-btn-delete" onClick={() => setShowDeleteModal(true)}>
          Delete account…
        </button>
      </div>

      {showDeleteModal && (
        <div
          className="profile-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="profile-modal">
            <h3 id="delete-modal-title">Delete account</h3>
            <p>
              Are you sure you want to permanently delete your account? This cannot be undone.
            </p>
            <div className="profile-modal-actions">
              <button type="button" className="profile-btn-ghost" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button type="button" className="profile-btn-danger-solid" onClick={handleDeleteAccount}>
                Confirm delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
