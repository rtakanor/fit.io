import { Outlet } from 'react-router-dom';

const AuthLayout = () => {
  return (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', backgroundColor: '#1f2127' }}>
    <Outlet />
  </div>
);
};

export default AuthLayout;
