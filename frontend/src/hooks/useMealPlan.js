import { useState, useEffect } from 'react';                                                                                     
import axios from 'axios';                                                                                          

export function useMealPlan() {
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const [plan, setPlan] = useState(null);                                                                             
const [selectedDayIndex, setSelectedDayIndex] = useState(0);
const [shoppingList, setShoppingList] = useState(null);                                                             
const [shoppingListLoading, setShoppingListLoading] = useState(false);                                              
const [loggedMealType, setLoggedMealType] = useState(null);

function getHeaders() {                                                                                             
    const token = localStorage.getItem('authToken');                                                                
    return { Authorization: `Bearer ${token}` };                                                                      
}

useEffect(() => {
    async function loadLatest() {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/meal-plan/latest`,
                { headers: getHeaders() }
            );
            if (res.data.plan) {
                setPlan(res.data);
            }
        } catch {
            // no plan to load, stay empty
        }
    }
    loadLatest();
}, []);
                                                                                                                    
async function generatePlan(preferences) {                                                                        
    setLoading(true);
    setError(null);
    setPlan(null);
    setShoppingList(null);                                                                                            
    setSelectedDayIndex(0);
    try {                                                                                                             
    const res = await axios.post(                                                                                 
        `${import.meta.env.VITE_API_URL}/api/meal-plan/generate`,
        { preferences },                                                                                              
        { headers: getHeaders() }
    );                                                                                                              
    setPlan(res.data);                                                                                            
    } catch (err) {
    setError(err.response?.data?.error || 'Failed to generate meal plan.');
    } finally {                                                                                                       
    setLoading(false);
    }                                                                                                                 
}                                                                                                                 

async function fetchShoppingList() {
    if (!plan) return;
    setShoppingListLoading(true);
    setError(null);
    try {                                                                                                             
    const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/meal-plan/${plan.id}/shopping-list`,                                     
        { headers: getHeaders() }                                                                                   
    );                                                                                                              
    setShoppingList(res.data.shopping_list);
    } catch (err) {                                                                                                   
    setError(err.response?.data?.error || 'Failed to fetch shopping list.');                                      
    } finally {
    setShoppingListLoading(false);                                                                                  
    }
}                                                                                                                 

async function logMeal(meal) {
    try {
        const today = new Date().toLocaleDateString('en-CA');
        await axios.post(
            `${import.meta.env.VITE_API_URL}/api/meals/`,
            {
                food_name: meal.name,
                calories: meal.calories,
                protein: meal.protein,
                carbs: meal.carbs,
                fats: meal.fats,
                date: today,
            },
            { headers: getHeaders() }
        );
        setLoggedMealType(meal.meal_type);
        setTimeout(() => setLoggedMealType(null), 2500);
    } catch {
        setError('Failed to log meal. Please try again.');
    }
}

return {
    loading,
    error,
    plan,
    selectedDayIndex,
    setSelectedDayIndex,
    shoppingList,
    shoppingListLoading,
    generatePlan,                                                                                                     
    fetchShoppingList,
    loggedMealType,
    logMeal,
};                                                                                                                  
} 