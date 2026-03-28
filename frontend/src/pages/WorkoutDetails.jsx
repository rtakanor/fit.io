import { useParams } from "react-router-dom";

export default function WorkoutDetail() {
  const { id } = useParams();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">
        Active Workout #{id}
      </h1>

      <p>This is where your workout session will go.</p>
    </div>
  );
}