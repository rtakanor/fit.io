import MealForm from '../components/MealForm';
import NutritionDashboard from '../components/NutritionDashboard';

const Food = ({ meals, onAddMeal, onDeleteMeal, onUpdateMeal }) => (
  <div style={{ color: '#fff', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
    <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Food Tracking</h1>
    <MealForm onAddMeal={onAddMeal} />
    <NutritionDashboard
      meals={meals}
      onDeleteMeal={onDeleteMeal}
      onUpdateMeal={onUpdateMeal}
    />
  </div>
);

export default Food;
