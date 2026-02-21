import { useEffect, useMemo, useState } from "react";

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

  const sortedWorkouts = useMemo(() => {
    const copy = [...workouts];
    copy.sort((a, b) => {
      const da = new Date(a.date);
      const db = new Date(b.date);
      return sortOrder === "desc" ? db - da : da - db;
    });
    return copy;
  }, [workouts, sortOrder]);

  const rows = useMemo(() => {
    // One row per set (date + exercise + reps + weight)
    const out = [];

    for (const w of sortedWorkouts) {
      for (const ex of (w.exercises || [])) {
        const sets = ex.sets || [];

        // If no sets exist, show the exercise once
        if (sets.length === 0) {
          out.push({
            key: `${w.id}-${ex.id}-nosets`,
            date: w.date,
            exercise: ex.name,
            setsCount: 0,
            reps: "—",
            weight: "—",
          });
          continue;
        }

        sets.forEach((s, idx) => {
          out.push({
            key: `${w.id}-${ex.id}-${s.id ?? idx}`,
            date: w.date,
            exercise: ex.name,
            setsCount: sets.length,
            reps: s.reps,
            weight: s.weight,
          });
        });
      }
    }

    return out;
  }, [sortedWorkouts]);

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