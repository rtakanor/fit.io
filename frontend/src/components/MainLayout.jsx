import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const MainLayout = ({setIsAuthenticated}) => { //receives now if it is authenticated or not
  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif' }}>
      <Sidebar setIsAuthenticated={setIsAuthenticated}/>
      <main
        style={{
          flex: 1,
          backgroundColor: '#1f2127',
          padding: '2rem',
          boxSizing: 'border-box',
          overflowY: 'auto',
        }}
      >
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
