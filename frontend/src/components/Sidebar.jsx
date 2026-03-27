import { NavLink , useNavigate } from 'react-router-dom';
import { Home, Coffee, Activity, User, LogOut, Dumbbell, BookOpen } from 'lucide-react';


const Sidebar = ({setIsAuthenticated}) => {

  const navigate = useNavigate();
  const handleLogout = () => {  //remove item function token from localstorage
    localStorage.removeItem('authToken');
    setIsAuthenticated(false);
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        Fit.io
        </div>
        <nav className="sidebar-nav">
        <NavLink to="/" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"} end>
          <Home size={20} /> Home
        </NavLink>
        <NavLink to="/food" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
          <Coffee size={20} /> Food
        </NavLink>
        <NavLink to="/activity" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
          <Activity size={20} /> Activity
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
          <User size={20} /> Profile
        </NavLink>
        <NavLink to="/workouts" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
          <Dumbbell size={20} /> Workouts
        </NavLink>
        <NavLink to="/templates" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
          <BookOpen size={20} /> Templates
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
