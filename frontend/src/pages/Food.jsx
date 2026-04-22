import { useRef, useState, useCallback } from 'react';
import { useMeals } from '../hooks/useMeals';
import FoodSearch from '../components/FoodSearch';
import MealForm from '../components/MealForm';
import NutritionDashboard from '../components/NutritionDashboard';
import MealPhotoPickerCard from '../components/MealPhotoPickerCard';
import { isManualEntryOnlyConfidence } from '../utils/cvMealConfidence';
import './Food.css';

function Food() {
  const { meals, addMeal, deleteMeal, updateMeal, loadingMeals, savingMeal } = useMeals();

  const manualEntryRef = useRef(null);
  /** Values from POST /api/meals/analyze-image when confidence is medium/high (Task 9.3). */
  const [visionPrefill, setVisionPrefill] = useState(null);
  /** Bumps when visionPrefill should apply to MealForm. */
  const [visionPrefillNonce, setVisionPrefillNonce] = useState(0);
  /** Bumps to clear the manual form when user rejects AI or when we skip prefill (low confidence). */
  const [formResetNonce, setFormResetNonce] = useState(0);
  /** Shown when AI confidence is low: user should type macros manually (effective &lt;70% rule). */
  const [visionManualNotice, setVisionManualNotice] = useState(null);

  /** After a successful log, hide CV override UI so the form doesn’t look “still from AI”. */
  const handleAddMeal = useCallback(
    async (mealData) => {
      const result = await addMeal(mealData);
      setVisionPrefill(null);
      setVisionManualNotice(null);
      return result;
    },
    [addMeal]
  );

  const scrollToManualEntry = () => {
    manualEntryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectFood = (foodData) => {
    addMeal(foodData);
    setTimeout(() => scrollToManualEntry(), 100);
  };

  /**
   * Called from MealPhotoPickerCard after a successful analyze-image response.
   * @param {Object} meal — { food_name, calories, protein, carbs, fats }
   * @param {{ portion_description?: string, confidence?: string }} meta
   */
  const handleVisionMealSuggested = useCallback((meal, meta) => {
    const confidence = meta?.confidence;

    // Task 9.3: "low" maps to below the effective 70% threshold — do not trust AI prefill.
    if (isManualEntryOnlyConfidence(confidence)) {
      setVisionPrefill(null);
      setVisionManualNotice(
        'AI confidence was low for this photo. Enter your meal manually below (or try another photo).'
      );
      setFormResetNonce((n) => n + 1);
      setTimeout(() => scrollToManualEntry(), 100);
      return;
    }

    setVisionManualNotice(null);
    setVisionPrefill(meal);
    setVisionPrefillNonce((n) => n + 1);
    setTimeout(() => scrollToManualEntry(), 100);
  }, []);

  /** User overrides medium/high AI suggestion and uses the empty manual form. */
  const handleRejectVisionSuggestion = useCallback(() => {
    setVisionPrefill(null);
    setVisionManualNotice(null);
    setFormResetNonce((n) => n + 1);
  }, []);

  return (
    <div style={{ color: '#fff', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Food Tracking</h1>
      {loadingMeals && (
        <div className="food-page__loading">
          Loading meals...
          </div>
      )}

{savingMeal && (
  <div className="food-page__loading">
    Saving meal...
  </div>
)}

      <MealPhotoPickerCard onVisionMealSuggested={handleVisionMealSuggested} />

      <FoodSearch onManualEntryRequested={scrollToManualEntry} onSelectFood={handleSelectFood} />

      <div ref={manualEntryRef}>
        {visionManualNotice && (
          <div className="food-page__vision-notice" role="status">
            {visionManualNotice}
          </div>
        )}

        {visionPrefill && (
          <div className="food-page__vision-override">
            <button type="button" className="food-page__vision-override-btn" onClick={handleRejectVisionSuggestion}>
              Not what you&apos;re eating?
            </button>
            <span className="food-page__vision-override-hint">Clear AI suggestion and enter your meal manually.</span>
          </div>
        )}

        <MealForm
          onAddMeal={handleAddMeal}
          visionPrefill={visionPrefill}
          savingMeal={savingMeal}
          visionPrefillNonce={visionPrefillNonce}
          formResetNonce={formResetNonce}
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
