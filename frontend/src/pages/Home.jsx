import StreakCard from '../components/StreakCard';
import XPWidget from '../components/XPWidget';
// Decode the JWT to get the stored username
const token = localStorage.getItem('authToken');
let username = 'there';
try {
  username = JSON.parse(atob(token.split('.')[1])).username;
} catch (e) {}

const Home = ({ status = 'Connecting to Flask...' }) => {
  return (
<div
  style={{
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
    padding: '2rem',
  }}
  >      
  <div className="dashboard-panel">
        <h1 className = "section-title">Welcome back, {username}!</h1>
        <p className="muted-text"> 
          Backend Status: <strong>{status}</strong>
          </p>
      </div>
      
      <StreakCard />
      <XPWidget />
      <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gap: '1.5rem',
        }}>
          <div className="card">
            <h2 className="section-title">Calories</h2>
            <p className="muted-text">Coming soon…</p>
            </div>
        <div className="card">
          <h2 className="section-title">Workouts</h2>
          <p className="muted-text">Coming soon…</p>
          </div>
      </div>
    </div>
  );
};

export default Home;
