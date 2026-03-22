import { useRef } from 'react';
import FoodSearch from '../components/FoodSearch';
import MealForm from '../components/MealForm';
import NutritionDashboard from '../components/NutritionDashboard';

const Food = ({ meals, onAddMeal, onDeleteMeal, onUpdateMeal }) => {
  const manualEntryRef = useRef(null);

  const scrollToManualEntry = () => {
    manualEntryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectFood = (foodData) => {
    onAddMeal(foodData);
    setTimeout(() => scrollToManualEntry(), 100);
  };

  return (
    <div style={{ color: '#fff', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Food Tracking</h1>

      <FoodSearch onManualEntryRequested={scrollToManualEntry} onSelectFood={handleSelectFood} />

      <div ref={manualEntryRef}>
        <MealForm onAddMeal={onAddMeal} />
      </div>

      <NutritionDashboard
        meals={meals}
        onDeleteMeal={onDeleteMeal}
        onUpdateMeal={onUpdateMeal}
      />
    </div>
  );
};

export default Food;
