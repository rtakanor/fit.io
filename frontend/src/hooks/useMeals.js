import { useState, useEffect } from 'react'
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL;

export function useMeals() {
  const [loadingMeals, setLoadingMeals] = useState(false);
  const [savingMeal, setSavingMeal] = useState(false);
  const [meals, setMeals] = useState([]);

  const fetchMeals = () => {
    const token = localStorage.getItem('authToken');
    setLoadingMeals(true);

    axios.get(`${API_BASE}/api/meals/`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setMeals(res.data.meals))
      .catch(err => console.error('Failed to fetch meals:', err))
      .finally(() => setLoadingMeals(false));
  };

  useEffect(() => {
    fetchMeals();
  }, []);

  const addMeal = async (mealData) => {
    const token = localStorage.getItem('authToken');
    setSavingMeal(true);

    try {
      const res = await axios.post(`${API_BASE}/api/meals/`, mealData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      fetchMeals();
      return res.data;
    } catch (err) {
      console.error('Failed to add meal:', err);
      throw err;
    } finally {
      setSavingMeal(false);
    }
  };

  const deleteMeal = (mealId) => {
    const token = localStorage.getItem('authToken');
    setSavingMeal(true);

    axios.delete(`${API_BASE}/api/meals/${mealId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(() => fetchMeals())
      .catch(err => console.error('Failed to delete meal:', err))
      .finally(() => setSavingMeal(false));
  };

  const updateMeal = (mealId, updatedData) => {
    const token = localStorage.getItem('authToken');
    setSavingMeal(true);

    axios.put(`${API_BASE}/api/meals/${mealId}`, updatedData, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(() => fetchMeals())
      .catch(err => console.error('Failed to update meal:', err))
      .finally(() => setSavingMeal(false));
  };

  return {
    meals,
    addMeal,
    deleteMeal,
    updateMeal,
    loadingMeals,
    savingMeal
  };
}