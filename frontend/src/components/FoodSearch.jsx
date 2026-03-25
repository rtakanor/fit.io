import { useMemo } from 'react'
import { useFoodSearch } from '../hooks/useFoodSearch'
import {
  cleanFoodTitle,
  stripLeadingBrand,
  truncateTitle,
  formatMacro,
  getBaseMacros,
  scaleMacros,
  normalizeServingSizeOptions,
  getSelectedServingSize
} from './foodSearchUtils'

function FoodSearchBar({ value, onChange, isLoading }) {
  return (
    <div className="food-search-bar">
      <label htmlFor="food-search-input">Search Foods</label>
      <input
        id="food-search-input"
        type="text"
        placeholder="Try chicken breast, yogurt, oats..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

function FoodSearch({ onManualEntryRequested, onSelectFood }) {
  const {
    rawQuery,
    setRawQuery,
    selectedCategories,
    availableCategories,
    results,
    isLoading,
    errorMessage,
    isFallbackSuggested,
    hasSearched,
    servingMultiplierByItem,
    setServingMultiplierByItem,
    toggleCategory
  } = useFoodSearch()

  const activeFilterText = useMemo(() => {
    if (selectedCategories.length === 0) return 'all categories'
    return selectedCategories.join(', ')
  }, [selectedCategories])

  return (
    <section className="food-search-panel">
      <h2>Food Search</h2>
      <FoodSearchBar value={rawQuery} onChange={setRawQuery} isLoading={isLoading} />

      <div className="food-filter-row" role="group" aria-label="Filter by category">
        {availableCategories.map((category) => {
          const selected = selectedCategories.includes(category)
          return (
            <button
              key={category}
              type="button"
              className={`food-filter-btn ${selected ? 'selected' : ''}`}
              onClick={() => toggleCategory(category)}
            >
              {category}
            </button>
          )
        })}
      </div>

      {errorMessage && (
        <div className="food-search-message error">
          <p>{errorMessage}</p>
          {isFallbackSuggested && (
            <button type="button" className="food-manual-btn" onClick={onManualEntryRequested}>
              Go to manual meal entry
            </button>
          )}
        </div>
      )}

      {!errorMessage && isLoading && rawQuery && (
        <div className="food-search-message loading">
          Searching foods...
        </div>
      )}

      {!errorMessage && rawQuery && !isLoading && hasSearched && results.length === 0 && (
        <div className="food-search-message empty">
          No matches for "{rawQuery}" in {activeFilterText}.
        </div>
      )}

      {results.length > 0 && (
        <ul className="food-results-list">
          {results.map((item, index) => {
            const itemKey = `${item.name}-${index}`
            const cleanedTitle = stripLeadingBrand(cleanFoodTitle(item.name), item.brand)
            const cardTitle = truncateTitle(cleanedTitle)
            const servingSizeOptions = normalizeServingSizeOptions(item)
            const selectedServingSize = getSelectedServingSize(item, servingMultiplierByItem[itemKey])
            const baseMacros = getBaseMacros(item)
            const multiplier = selectedServingSize / 100
            const scaledMacros = scaleMacros(baseMacros, multiplier)

            return (
            <li key={itemKey} className="food-result-item">
              <div className="food-result-title-row">
                <div className="food-result-title-content">
                  <strong className="food-result-name" title={cleanedTitle}>{cardTitle}</strong>
                  {item.brand && item.brand !== 'Unknown' && (
                    <div className="food-result-brand">{item.brand}</div>
                  )}
                </div>
                <span className="food-result-chip">{item.category || 'other'}</span>
              </div>
              <div className="food-serving-row">
                <label htmlFor={`serving-${index}`} className="food-serving-label">Serving size</label>
                <select
                  id={`serving-${index}`}
                  className="food-serving-select"
                  value={selectedServingSize}
                  onChange={(e) =>
                    setServingMultiplierByItem((prev) => ({
                      ...prev,
                      [itemKey]: Number(e.target.value)
                    }))
                  }
                >
                  {servingSizeOptions.map((option) => (
                    <option key={`${itemKey}-${option}`} value={option}>
                      {option}g
                    </option>
                  ))}
                </select>
              </div>
              <div className="food-result-macros">
                <span>Calories: {formatMacro(scaledMacros.calories)}</span>
                <span>Protein: {formatMacro(scaledMacros.protein, 'g')}</span>
                <span>Carbs: {formatMacro(scaledMacros.carbs, 'g')}</span>
                <span>Fat: {formatMacro(scaledMacros.fat, 'g')}</span>
                {item.fiber != null && (
                  <span>
                    Fiber: {typeof item.fiber === 'number' ? formatMacro(item.fiber, 'g') : item.fiber}
                  </span>
                )}
                {item.sugar != null && <span>Sugar: {formatMacro(item.sugar, 'g')}</span>}
              </div>
              {item.ingredients_display && (
                <div className="food-result-ingredients">
                  <small>
                    <span className="food-ingredients-label">Ingredients:</span>{' '}
                    <span className="food-ingredients-text">{item.ingredients_display}</span>
                  </small>
                </div>
              )}
              {onSelectFood && (
                <button
                  type="button"
                  className="food-add-btn"
                  onClick={() =>
                    onSelectFood({
                      food_name: `${cleanedTitle} (${selectedServingSize}g)`,
                      calories: scaledMacros.calories || 0,
                      protein: scaledMacros.protein || 0,
                      carbs: scaledMacros.carbs || 0,
                      fats: scaledMacros.fat || 0
                    })
                  }
                >
                  Add to Meal
                </button>
              )}
            </li>
          )})}
        </ul>
      )}
    </section>
  )
}

export default FoodSearch
