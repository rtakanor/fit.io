import { useState } from "react";

export default function WorkoutHistory() {
  const [sortOrder, setSortOrder] = useState("desc");

  // temporary placeholders (we’ll wire these in next commit)
  const loading = false;
  const error = "";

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

      <p style={{ marginTop: 12 }}>Workout history coming soon…</p>
    </div>
  );
}