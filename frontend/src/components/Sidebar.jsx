import { NavLink , useNavigate } from 'react-router-dom';
import { Home, Coffee, Activity, User, LogOut, Dumbbell } from 'lucide-react';


const Sidebar = ({setIsAuthenticated}) => {

  const navigate = useNavigate();
  const handleLogout = () => {  //remove item function token from localstorage
    localStorage.removeItem('authToken');
    setIsAuthenticated(false);
    navigate('/login');
  };

  const linkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#fff',
    fontWeight: isActive ? 700 : 400,
    textDecoration: 'none',
    padding: '0.5rem 0',
  });

  return (
    <aside
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '16rem',
        height: '100vh',
        backgroundColor: '#0a0c12',
        color: '#fff',
        padding: '2rem',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ marginBottom: '2rem', fontSize: '1.5rem', fontWeight: '700' }}>
        Fit.io
      </div>
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <NavLink to="/" style={linkStyle} end>
          <Home size={20} /> Home
        </NavLink>
        <NavLink to="/food" style={linkStyle}>
          <Coffee size={20} /> Food
        </NavLink>
        <NavLink to="/activity" style={linkStyle}>
          <Activity size={20} /> Activity
        </NavLink>
        <NavLink to="/profile" style={linkStyle}>
          <User size={20} /> Profile
        </NavLink>
        <NavLink to="/workouts" style={linkStyle}>
          <Dumbbell size={20} /> Workouts
        </NavLink>
      </nav>
      <div style={{ marginTop: 'auto' }}>
        <button
          onClick= {handleLogout}
          style={{
            background: 'none',
            border: 'none',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            cursor: 'pointer',
          }}
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
