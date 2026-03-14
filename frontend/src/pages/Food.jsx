import { useMeals } from '../hooks/useMeals';
import MealForm from '../components/MealForm';
import NutritionDashboard from '../components/NutritionDashboard';

function Food() {
  const { meals, addMeal, deleteMeal, updateMeal } = useMeals();

  return (
    <div style={{ color: '#fff', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Food Tracking</h1>
      <MealForm onAddMeal={addMeal} />
      <NutritionDashboard
        meals={meals}
        onDeleteMeal={deleteMeal}
        onUpdateMeal={updateMeal}
      />
    </div>
  );
}

export default Food;
