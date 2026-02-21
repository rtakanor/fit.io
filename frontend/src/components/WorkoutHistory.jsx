import { useEffect, useState } from "react";

export default function WorkoutHistory() {
  const [workouts, setWorkouts] = useState([]);
  const [sortOrder, setSortOrder] = useState("desc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWorkouts = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch("/api/workouts");
        if (!res.ok) throw new Error(`Failed to fetch workouts (${res.status})`);

        const data = await res.json();
        setWorkouts(Array.isArray(data) ? data : []);
      } catch (e) {
        setError(e.message || "Failed to fetch workouts");
      } finally {
        setLoading(false);
      }
    };

    fetchWorkouts();
  }, []);

  if (loading) return <div style={{ padding: 16 }}>Loading workout history…</div>;
  if (error) return <div style={{ padding: 16, color: "crimson" }}>{error}</div>;

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <h2 style={{ margin: 0 }}>Workout History</h2>
        <button onClick={() => setSortOrder(s => (s === "desc" ? "asc" : "desc"))}>
          Sort: {sortOrder === "desc" ? "Most Recent" : "Oldest First"}
        </button>
      </div>

      {workouts.length === 0 ? (
        <p style={{ marginTop: 12 }}>No workouts found yet.</p>
      ) : (
        <p style={{ marginTop: 12 }}>Workouts loaded: {workouts.length}</p>
      )}
    </div>
  );
}