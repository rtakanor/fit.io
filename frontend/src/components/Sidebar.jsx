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
    <aside className="sidebar">
      <div className="sidebar-brand">
        Fit.io
        </div>
        <nav className="sidebar-nav">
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
      <div className="sidebar-footer">
        <button
        onClick={handleLogout}
        className="sidebar-logout"
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
