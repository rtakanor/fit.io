import StreakCard from '../components/StreakCard';

const Home = ({ status = 'Connecting to Flask...' }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div
        style={{
          background: '#fff',
          borderRadius: '1rem',
          boxShadow: '0 10px 15px rgba(0,0,0,0.3)',
          padding: '2rem',
          maxWidth: '800px',
          margin: '0 auto',
          color: '#000',
        }}
      >
        <h1>Welcome to Fit.io</h1>
        <p style={{ marginTop: '1rem' }}>
          Backend Status: <strong>{status}</strong>
        </p>
      </div>
      
      <StreakCard />

      <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center' }}>
        <div
          style={{
            background: '#fff',
            borderRadius: '1rem',
            padding: '1.5rem',
            flex: 1,
            maxWidth: '400px',
            textAlign: 'center',
          }}
        >
          <h2>Calories</h2>
          <p>Coming soon…</p>
        </div>
        <div
          style={{
            background: '#fff',
            borderRadius: '1rem',
            padding: '1.5rem',
            flex: 1,
            maxWidth: '400px',
            textAlign: 'center',
          }}
        >
          <h2>Workouts</h2>
          <p>Coming soon…</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
