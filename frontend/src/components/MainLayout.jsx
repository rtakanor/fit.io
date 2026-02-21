import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const MainLayout = () => {
  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif' }}>
      <Sidebar />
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
