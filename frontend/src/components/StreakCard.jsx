import useStreak from '../hooks/useStreak';
import './StreakCard.css';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine
} from "recharts";

const StreakCard = () => {
    const { streakData, loading, error } = useStreak()

    if (loading) {
        return (
        <div className="dashboard-panel">
            <h2 className="section-title">Your Stats</h2>   {/*returns not only loading text but also section of panel title */}
            <div className="stat-grid">
                <div className="stat-card skeleton"></div>
                <div className="stat-card skeleton"></div> {/* simulation of loading card for better visuals*/}
                <div className="stat-card skeleton"></div>
                </div>
        </div>
        );
    }



    if (error) {
        return (
        <div className="dashboard-panel">
            <h2 className="section-title">Your Stats</h2>
            <p style={{ color: '#f87171' }}>{error}</p>
        </div>
        );
    }


    const streakChartData = [
        {
            name: "Current",
            streak: streakData.current_streak
        },
        {
            name: "Longest",
            streak: streakData.longest_streak
        }
    ];

    return (
        <div className="dashboard-panel">
            <h2 className="section-title">Your Stats</h2>
            <div style={{ width: "100%", height: 220 }}>
  <ResponsiveContainer>
    <LineChart data={streakChartData}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
        <ReferenceLine
        y={streakData.longest_streak}
        stroke="#f59e0b"
        strokeDasharray="4 4"
        label={{
            value: "Longest streak",
            position: "right",
            fill: "#f59e0b",
            fontSize: 12
            }}
/>
      <XAxis
        dataKey="name"
        stroke="#94a3b8"
        tick={{ fontSize: 12 }}
      />

      <YAxis
        stroke="#94a3b8"
        tick={{ fontSize: 12 }}
        allowDecimals={false}
      />

      <Tooltip
        contentStyle={{
          background: "#020617",
          border: "1px solid rgba(13,148,136,0.25)",
          borderRadius: "8px"
        }}
      />

      <Line
      type="monotone"
      dataKey="streak"
      stroke="#14b8a6"
      strokeWidth={3}
      dot={{ r: 6, strokeWidth: 2, fill: "#14b8a6" }}
      activeDot={{ r: 8 }}
      label={{ position: "top", fill: "#94a3b8", fontSize: 12 }}
      />
    </LineChart>
  </ResponsiveContainer>
</div>
</div>
    );
};

export default StreakCard;