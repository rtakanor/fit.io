import { useEffect, useState } from "react";

export default function TemplatesPage() {
    const [templates, setTemplates] = useState([]);
    const [myTemplates, setMyTemplates] = useState([]);
    const [activeTab, setActiveTab] = useState("library");
    const [filters, setFilters] = useState({ goal: "", difficulty: ""});
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("token");

    const fetchTemplates = async () => {
        let url = "http://127.0.0.1:5000/api/workouts/templates";

        const params = [];
        if (filters.goal) params.push(`goal=${filters.goal}`);
        if (filters.difficulty) params.push(`difficulty=${filters.difficulty}`);

        if (params.length > 0) {
            url += "?" + params.join("&");
        }

        const res = await fetch(url);
        const data = await res.json();
        setTemplates(data);
    };

    // Fetches user templates
    const fetchMyTemplates = async () => {
        const res = await fetch("http://127.0.0.1:5000/api/workouts/templates?mine=true", {
            headers: { Authorization: `Bearer ${token}`},
        });
        const data = await res.json();
        setMyTemplates(data);
    };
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
            body: JSON.stringify({ template_id: templateID }),
        }
    );

    const data = await res.json();
    setMessage("Template copy complete");
    fetchMyTemplates(); // Refresh user templates
};