import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Award, LogOut, Mail, User as UserIcon } from 'lucide-react';
import './Profile.css';
import BodyStatsWidget from '../components/BodyStatsWidget'

const API_BASE = import.meta.env.VITE_API_URL;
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
  const [badges, setBadges] = useState([]);

  const authHeaders = useCallback(() => {
    const token = localStorage.getItem('authToken');
    return token
      ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      : {};
  }, []);

  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError('');
    try {
      const [pRes, bRes] = await Promise.all([
        fetch(`${API_BASE}/api/protected`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/badges/`, { headers: authHeaders() }),
      ]);

      if (pRes.ok) {
        const p = await pRes.json();
        setUsername(p.username || '');
        setEmail(p.sub || '');
      } else {
        setLoadError('Could not load account.');
      }

      if (bRes.ok) {
        const raw = await bRes.json();
        setBadges(Array.isArray(raw) ? raw : []);
      } else {
        setBadges([]);
      }
    } catch {
      setLoadError('Network error loading profile.');
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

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

  if (loading) {
    return (
      <div className="profile-page">
        <p className="profile-loading">Loading profile…</p>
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
          <h1>{username || 'Your profile'}</h1>
          <p>
            Account &amp; rewards
            {loadError ? ` · ${loadError}` : ''}
          </p>
          <p className="profile-header-hint">
            Streaks and XP stay on <strong>Home</strong> so your dashboard stays the single place for
            daily progress.
          </p>
        </div>
      </header>

      <section className="profile-glass fitio-glass profile-badges-section">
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
            {badges.slice(0, 12).map((b) => (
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

      <section className="profile-glass fitio-glass profile-account-panel">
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
          Name and email come from your login. Editable profile fields can plug in here when the API
          supports them.
        </p>
      </section>

      <BodyStatsWidget />
      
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
