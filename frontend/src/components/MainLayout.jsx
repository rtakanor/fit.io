import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const MainLayout = ({setIsAuthenticated}) => { //receives now if it is authenticated or not
  return (
    <div className="app-layout">
      <Sidebar setIsAuthenticated={setIsAuthenticated}/>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
