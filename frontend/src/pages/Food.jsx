import { useRef, useState, useCallback } from 'react';
import { useMeals } from '../hooks/useMeals';
import FoodSearch from '../components/FoodSearch';
import MealForm from '../components/MealForm';
import NutritionDashboard from '../components/NutritionDashboard';
import MealPhotoPickerCard from '../components/MealPhotoPickerCard';

function Food() {
  const { meals, addMeal, deleteMeal, updateMeal } = useMeals();
  const manualEntryRef = useRef(null);
  const [visionPrefill, setVisionPrefill] = useState(null);
  const [visionPrefillNonce, setVisionPrefillNonce] = useState(0);

  const scrollToManualEntry = () => {
    manualEntryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectFood = (foodData) => {
    addMeal(foodData);
    setTimeout(() => scrollToManualEntry(), 100);
  };

  const handleVisionMealSuggested = useCallback((meal) => {
    setVisionPrefill(meal);
    setVisionPrefillNonce((n) => n + 1);
    setTimeout(() => scrollToManualEntry(), 100);
  }, []);

  return (
    <div style={{ color: '#fff', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Food Tracking</h1>

      <MealPhotoPickerCard onVisionMealSuggested={handleVisionMealSuggested} />

      <FoodSearch onManualEntryRequested={scrollToManualEntry} onSelectFood={handleSelectFood} />

      <div ref={manualEntryRef}>
        <MealForm
          onAddMeal={addMeal}
          visionPrefill={visionPrefill}
          visionPrefillNonce={visionPrefillNonce}
        />
      </div>

      <NutritionDashboard
        meals={meals}
        onDeleteMeal={deleteMeal}
        onUpdateMeal={updateMeal}
      />
    </div>
  );
}

export default Food;
