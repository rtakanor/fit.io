import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function TemplatesPage() {
    const [templates, setTemplates] = useState([]);
    const [myTemplates, setMyTemplates] = useState([]);
    const [activeTab, setActiveTab] = useState("library");
    const [filters, setFilters] = useState({
        goal: "",
        difficulty: "",
        min_duration: "",
        max_duration: "",
        search: "",
        sort_by: "",
        order: "asc"
    });
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const token = localStorage.getItem("authToken");

    const fetchTemplates = async () => {
        let url = "http://127.0.0.1:5000/api/workouts/templates";

        const params = [];
        if (filters.goal) params.push(`goal=${filters.goal}`);
        if (filters.difficulty) params.push(`difficulty=${filters.difficulty}`);
        if (filters.min_duration) params.push(`min_duration=${filters.min_duration}`);
        if (filters.max_duration) params.push(`max_duration=${filters.max_duration}`);
        if (filters.search) params.push(`search=${encodeURIComponent(filters.search)}`);
        if (filters.sort_by) params.push(`sort_by=${filters.sort_by}`);
        if (filters.order) params.push(`order=${filters.order}`);

        if (params.length > 0) {
            url += "?" + params.join("&");
        }

        const res = await fetch(url, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        const data = await res.json();
        if (Array.isArray(data)) {
            setTemplates(data);
        } else {
            console.error("Unexpected response:", data);
            setTemplates([]); // prevents crash
        }
    };

    // Fetches user templates
    const fetchMyTemplates = async () => {
        const res = await fetch("http://127.0.0.1:5000/api/workouts/templates?mine=true", {
            headers: { Authorization: `Bearer ${token}`},
        });
        const data = await res.json();
        setMyTemplates(data);
    };

// Run on page load
useEffect(() => {
    fetchTemplates(); // Load library templates
    fetchMyTemplates(); // Load user's templates
}, []);
// [] means to only run once the page loads

// Start workout from template
const startWorkout = async (templateId) => {
    const res = await fetch(
        "http://127.0.0.1:5000/api/workouts/start-from-template",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            // Send template_id to backend
            body: JSON.stringify({ template_id: templateId }),
        }
    );

    const data = await res.json();
    // Success message
    setMessage(data.message);

    navigate(`/workouts/${data.workout_id}`);
};

// Copy template to user
const copyTemplate = async (templateId) => {
    const res = await fetch(
        "http://127.0.0.1:5000/api/workouts/copy-template",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ template_id: templateId }),
        }
    );

    const data = await res.json();
    setMessage("Template copy complete");
    fetchMyTemplates(); // Refresh user templates
};

// Render Template Cards
const renderTemplates = (list) => (
    <div className="grid gap-4">
        {/* Loop through templates */}
        {list.map((t) => (
            <div key={t.id} className="border p-4 rounded shadow">
                {/* Template info */}
                <h2 className="text-xl font-semibold">{t.name}</h2>
                <p>{t.description}</p>
                <p>Goal: {t.goal}</p>
                <p>Difficulty: {t.difficulty}</p>
                <p>Duration: {t.duration} min</p>

                {t.exercises && (
                    <div className="mt-2">
                        <p className="font-semibold">Exercises:</p>
                        <ul className="list-disc ml-5 text-sm">
                            {t.exercises.map((ex,i) => (
                                <li key={i}>
                                    {ex.name} ({ex.sets}x{ex.reps})
                                    </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="flex gap-2 mt-2">
                    {/* Start workout */}
                    <button
                        onClick={() => startWorkout(t.id)}
                        className="bg-green-500 text-white px-3 py-1 rounded"
                        >
                            Start
                        </button>
                        
                        {/* Only show copy button in lirary tab */}
                        {activeTab === "library" && (
                            <button
                                onClick={() => copyTemplate(t.id)}
                                className="bg-purple-500 text-white px-3 py-1 rounded"
                                >
                                    Copy
                                </button>
                        )}
                </div>
            </div>
        ))}
    </div>
);

// UI returns (what user sees)
return (
    <div className="p-6">
        {/* Page title */}
        <h1 className="text-2xl font-bold mb-4">Workout Templates</h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-4">
            {/* Library tab */}
            <button
                onClick={() => setActiveTab("library")}
                className={`px-4 py-2 rounded ${
                    activeTab === "library" ? "bg-blue-500 text-white" : "border"
                }`}
                >
                    Template Library
                </button>

                {/* My templates tab */}
                <button
                    onClick={() => setActiveTab("mine")}
                    className={`px-4 py-2 rounded ${
                        activeTab === "mine" ? "bg-blue-500 text-white" : "border"
                    }`}
                    >
                        My Templates
                    </button>
        </div>
        {/* Filters (only lirary) */}
        {activeTab === "library" && (
            <div className="flex flex-wrap gap-2 mb-4">

                {/* Search */}
                <input
                    placeholder="Search..."
                    className="border p-2"
                    onChange={(e) =>
                    setFilters({ ...filters, search: e.target.value })
                }
                />

            {/* Goal */}
            <input
                placeholder="Goal"
                className="border p-2"
                onChange={(e) =>
                setFilters({ ...filters, goal: e.target.value })
            }
            />

        {/* Difficulty */}
        <input
            placeholder="Difficulty"
            className="border p-2"
            onChange={(e) =>
                setFilters({ ...filters, difficulty: e.target.value })
            }
        />

        {/* Min Duration */}
        <input
            type="number"
            placeholder="Min Duration"
            className="border p-2"
            onChange={(e) =>
                setFilters({ ...filters, min_duration: e.target.value })
            }
        />

        {/* Max Duration */}
        <input
            type="number"
            placeholder="Max Duration"
            className="border p-2"
            onChange={(e) =>
                setFilters({ ...filters, max_duration: e.target.value })
            }
        />

        {/* Sort By */}
        <select
            className="border p-2"
            onChange={(e) =>
                setFilters({ ...filters, sort_by: e.target.value })
            }
        >
            <option value="">Sort By</option>
            <option value="duration">Duration</option>
            <option value="difficulty">Difficulty</option>
            <option value="goal">Goal</option>
            <option value="name">Name</option>
        </select>

        {/* Order */}
        <select
            className="border p-2"
            onChange={(e) =>
                setFilters({ ...filters, order: e.target.value })
            }
        >
            <option value="asc">Asc</option>
            <option value="desc">Desc</option>
        </select>

        {/* Apply */}
        <button
            onClick={fetchTemplates}
            className="bg-blue-500 text-white px-4 py-2 rounded"
        >
            Apply
        </button>

        {/* Reset */}
        <button
            onClick={() => {
                setFilters({
                    goal: "",
                    difficulty: "",
                    min_duration: "",
                    max_duration: "",
                    search: "",
                    sort_by: "",
                    order: "asc"
                });
                fetchTemplates();
            }}
            className="bg-gray-400 text-white px-4 py-2 rounded"
        >
            Reset
        </button>

    </div>
)}
        {/* Message */}
        {message && (
            <div className="mb-4 p-2 bg-green-100 text-green-700 rounded">
                {message}
            </div>
        )}

        {/* Content */}
        {activeTab === "library"
            ? renderTemplates(templates)
            : renderTemplates(myTemplates)}
        </div>
    );
}
