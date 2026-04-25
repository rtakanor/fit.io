import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Coffee, Activity, User, LogOut, BookOpen, Dumbbell, Menu, X, Trophy, CalendarDays } from 'lucide-react';
import axios from 'axios';

const Sidebar = ({ setIsAuthenticated }) => {
  //state to know if the sidebar in the mobile is opened
  const [isOpen, setIsOpen] = useState(false);

  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const accessToken = localStorage.getItem('authToken');
      const refreshToken = localStorage.getItem('refreshToken');

    // tell the backend to invalidate the refresh token
      if (accessToken && refreshToken) {
        await axios.post(`${import.meta.env.VITE_API_URL}/api/logout`, // endpoint to handle logout and token invalidation
          { refresh_token: refreshToken }, // send the refresh token in the body to invalidate it on the backend
          { headers: { Authorization: `Bearer ${accessToken}` } } 
        );
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // always clear localStorage and redirect, even if the request fails
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
      setIsAuthenticated(false);
      setIsOpen(false);
      navigate('/login');
    }
  };

 //function to re use to close the sidebar that will be used later
  const closeSidebar = () => {
    setIsOpen(false);
  };

  return (
    <>

      {/* display panel button that will only be shown in mobile with CSS*/}
      <button
        className="mobile-menu-button"
        onClick={() => setIsOpen(true)}
        aria-label="Open menu"
      >
        <Menu size={22} />

      </button>

      {/* Overlay darker when sidebar is opened*/}
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        ></div>
      )}

      {/* main Sidebar */}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-top">
          <div className="sidebar-brand">Fit.io</div>

          <button
            className="sidebar-close-button"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* main nav */}
        <nav className="sidebar-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? 'sidebar-link active' : 'sidebar-link'
            }
            onClick={closeSidebar}
          >
            <Home size={20} /> Home
          </NavLink>

          <NavLink to="/food"
            className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
            onClick={closeSidebar} >
            <Coffee size={20} /> Food
          </NavLink>

          <NavLink                                                                                                              
            to="/meal-plan"                                                             
            className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}                                     
            onClick={closeSidebar}>                                                                                                                     
            <CalendarDays size={20} /> Meal Plan                                                                              
          </NavLink>

          {/*<NavLink to="/activity" 
        className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
        onClick={closeSidebar}>
          <Activity size={20} /> Activity

        </NavLink> */}
          <NavLink to="/profile"
            className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
            onClick={closeSidebar}>

            <User size={20} /> Profile
          </NavLink>

          <NavLink
            to="/achievements"
            className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
            onClick={closeSidebar}
          >
            <Trophy size={20} /> Achievements
          </NavLink>

          <NavLink to="/workouts"
            className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
            onClick={closeSidebar}>

            <Dumbbell size={20} /> Workout History
          </NavLink>
          
          <NavLink
          to="/session"
          className={({ isActive}) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
          onClick={closeSidebar}
        >
          <Activity size={20} /> Workout Session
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
    </>
  );
};

export default Sidebar;
