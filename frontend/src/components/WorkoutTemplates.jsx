import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import './WorkoutTemplates.css';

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
        let url = `${import.meta.env.VITE_API_URL}/api/workouts/templates`;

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
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/workouts/templates?mine=true`, {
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
        `${import.meta.env.VITE_API_URL}/api/workouts/start-from-template`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            // Send template_id to backend
            body: JSON.stringify({ 
                template_id: templateId,
                name: name || ""
             }),
        }
    );

    const data = await res.json();
    // Success message
    setMessage(data.message);

    navigate("/session");
};

// Copy template to user
const copyTemplate = async (templateId) => {
    const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/workouts/copy-template`,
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
    <div className="templates-grid">
    {/* Loop through templates */}
        {list.map((t) => (
            <div key={t.id} className="template-card">
                <div className="template-card-header">
                {/* Template info */}
                    <h2 className="template-name">{t.name}</h2>
                    <div className="template-badges">
                        <span className={`template-badge template-badge--${t.difficulty}`}>
                            {t.difficulty}
                        </span>
                        <span className="template-badge template-badge--goal">
                            {t.goal}
                        </span>
                    </div>
                </div>

            <p className="template-description">{t.description}</p>

            <p className="template-meta">⏱ {t.duration} min</p>
            
            {t.exercises && t.exercises.length > 0 && (
                    <div className="template-exercises">
                        <p className="template-exercises-label">Exercises</p>
                        <ul className="template-exercise-list">
                            {t.exercises.map((ex,i) => (
                                <li key={i} className="template-exercise-item">
                                    <span className="template-exercise-name">{ex.name}</span>
                                    <span className="template-exercise-sets">{ex.sets}×{ex.reps}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="template-actions">
                    {/* Start workout */}
                    <button
                        className="template-start-btn"
                        onClick={() => startWorkout(t.id)}
                        >
                            Start Workout
                        </button>
                        
                        {/* Only show copy button in lirary tab */}
                        {activeTab === "library" && (
                            <button
                                className="template-copy-btn"
                                onClick={() => copyTemplate(t.id)}
                                >
                                    Save
                                </button>
                        )}
                </div>
            </div>
        ))}
    </div>
);

// UI returns (what user sees)
return (
    <div className="templates-page">
        {/* Page title */}
        <h1 className="templates-heading">Workout Templates</h1>

        {/* Tabs */}
        <div className="templates-tabs">
            {/* Library tab */}
            <button
                onClick={() => setActiveTab("library")}
                className={`templates-tab ${
                    activeTab === "library" ? "active" : ""
                }`}
                >
                    Template Library
                </button>

                {/* My templates tab */}
                <button
                    onClick={() => setActiveTab("mine")}
                    className={`templates-tab ${
                        activeTab === "mine" ? "active" : ""
                    }`}
                    >
                        My Templates
                    </button>
        </div>
        {/* Filters (only lirary) */}
        {activeTab === "library" && (
            <div className="templates-filters">

                {/* Search */}
                <input
                    placeholder="Search..."
                    className="templates-filter-input"
                    value={filters.search}
                    onChange={(e) =>
                    setFilters({ ...filters, search: e.target.value })
                }
                />

            {/* Goal */}
            <input
                placeholder="Goal"
                className="templates-filter-input"
                value={filters.goal}
                onChange={(e) =>
                setFilters({ ...filters, goal: e.target.value })
            }
            />

        {/* Difficulty */}
        <input
            placeholder="Difficulty"
            className="templates-filter-input"
            value={filters.difficulty}
            onChange={(e) =>
                setFilters({ ...filters, difficulty: e.target.value })
            }
        />

        {/* Min Duration */}
        <input
            type="number"
            placeholder="Min min"
            className="templates-filter-input templates-filter-input--short"
            value={filters.min_duration}
            onChange={(e) =>
                setFilters({ ...filters, min_duration: e.target.value })
            }
        />

        {/* Max Duration */}
        <input
            type="number"
            placeholder="Max min"
            className="templates-filter-input templates-filter-input--short"
            value={filters.max_duration}
            onChange={(e) =>
                setFilters({ ...filters, max_duration: e.target.value })
            }
        />

        {/* Sort By */}
        <select
            className="templates-filter-select"
            value={filters.sort_by}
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
            className="templates-filter-select"
            value={filters.order}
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
            className="templates-apply-btn"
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
            className="templates-reset-btn"
        >
            Reset
        </button>

    </div>
)}
        {/* Message */}
        {message && (
            <div className="templates-message">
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
