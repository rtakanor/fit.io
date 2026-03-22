import { useEffect, useMemo, useState } from 'react'

const API_BASE = 'http://localhost:5000'
const DEFAULT_CATEGORIES = ['fruits', 'vegetables', 'grains', 'protein', 'dairy']
const DEBOUNCE_MS = 400
const TITLE_MAX_CHARS = 40
const COMMON_TRANSLATIONS = {
  'blanc de poulet': 'chicken breast',
  'jambon': 'ham',
  'yaourt': 'yogurt',
  'fromage': 'cheese',
  'lait': 'milk',
  'boeuf': 'beef',
  'porc': 'pork',
  'dinde': 'turkey'
}

function toTitleCase(value) {
  return value
    .toLocaleLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toLocaleUpperCase() + word.slice(1))
    .join(' ')
}

function truncateTitle(value, maxLength = TITLE_MAX_CHARS) {
  if (value.length <= maxLength) return value
  return `${value.slice(0, maxLength - 3).trimEnd()}...`
}

function translateCommonTerms(value) {
  let translated = value
  for (const [source, target] of Object.entries(COMMON_TRANSLATIONS)) {
    translated = translated.replace(new RegExp(`\\b${source}\\b`, 'gi'), target)
  }
  return translated
}

function stripLeadingBrand(title, brand) {
  if (!brand || brand === 'Unknown') return title
  const escapedBrand = brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return title.replace(new RegExp(`^${escapedBrand}\\s+`, 'i'), '').trim()
}

function formatMacro(value, unit = '') {
  if (typeof value === 'number') {
    return `${value.toFixed(1)}${unit}`
  }
  if (value == null) {
    return `N/A${unit}`
  }
  return `${value}${unit}`
}

function cleanFoodTitle(rawTitle) {
  if (!rawTitle || typeof rawTitle !== 'string') return ''

  let cleaned = rawTitle
    .replace(/\bx\s*\d+\b/gi, ' ')
    .replace(/\b\d+(?:[.,]\d+)?\s?(?:g|kg|mg|ml|l|oz|lb)\b/gi, ' ')
    .replace(/\b(?:pack|packet|box|bottle|can|jar|tray|sachet|conservation)\b/gi, ' ')
    .replace(/\b(?:sans\s+nitrite?s?)\b/gi, ' ')
    .replace(/[–—]/g, '-')
    .replace(/\s*-\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()

  if (!cleaned) cleaned = rawTitle.trim()
  return toTitleCase(translateCommonTerms(cleaned))
}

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
  const [rawQuery, setRawQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [availableCategories, setAvailableCategories] = useState(DEFAULT_CATEGORIES)
  const [results, setResults] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isFallbackSuggested, setIsFallbackSuggested] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  const isValidQuery = (value) => value.length >= 2 && /[a-zA-Z]/.test(value)

  useEffect(() => {
    const handle = setTimeout(() => {
      setDebouncedQuery(rawQuery.trim())
    }, DEBOUNCE_MS)

    return () => clearTimeout(handle)
  }, [rawQuery])

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([])
      setErrorMessage('')
      setIsFallbackSuggested(false)
      setHasSearched(false)
      return
    }

    if (!isValidQuery(debouncedQuery)) {
      setResults([])
      setErrorMessage('Please enter a valid food name (at least 2 letters).')
      setIsFallbackSuggested(false)
      setHasSearched(false)
      return
    }

    const controller = new AbortController()
    const token = localStorage.getItem('authToken')
    const params = new URLSearchParams({ q: debouncedQuery })

    if (selectedCategories.length > 0) {
      params.set('category', selectedCategories.join(','))
    }

    const fetchResults = async () => {
      setIsLoading(true)
      setHasSearched(false)
      setErrorMessage('')
      setIsFallbackSuggested(false)
      setResults([])
      try {
        const response = await fetch(`${API_BASE}/api/nutrition/search?${params.toString()}`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          },
          signal: controller.signal
        })

        const payload = await response.json().catch(() => ({}))

        if (!response.ok) {
          setResults([])
          setErrorMessage(payload.message || payload.error || 'Unable to search foods right now.')
          setIsFallbackSuggested(Boolean(payload.fallback))
          setHasSearched(false)
          return
        }

        setAvailableCategories(
          Array.isArray(payload.available_categories) && payload.available_categories.length > 0
            ? payload.available_categories
            : DEFAULT_CATEGORIES
        )
        setResults(Array.isArray(payload.results) ? payload.results : [])
        setErrorMessage('')
        setIsFallbackSuggested(false)
        setHasSearched(true)
      } catch (error) {
        if (error.name === 'AbortError') return

        setResults([])
        setErrorMessage('Search is temporarily unavailable. Please use manual meal entry.')
        setIsFallbackSuggested(true)
        setHasSearched(false)
      } finally {
        setIsLoading(false)
      }
    }

    fetchResults()

    return () => controller.abort()
  }, [debouncedQuery, selectedCategories])

  const activeFilterText = useMemo(() => {
    if (selectedCategories.length === 0) return 'all categories'
    return selectedCategories.join(', ')
  }, [selectedCategories])

  const toggleCategory = (category) => {
    setSelectedCategories((prev) => {
      if (prev.includes(category)) {
        return prev.filter((item) => item !== category)
      }
      return [...prev, category]
    })
  }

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

      {!errorMessage && isLoading && debouncedQuery && (
        <div className="food-search-message loading">
          Searching foods...
        </div>
      )}

      {!errorMessage && debouncedQuery && !isLoading && hasSearched && results.length === 0 && (
        <div className="food-search-message empty">
          No matches for "{debouncedQuery}" in {activeFilterText}.
        </div>
      )}

      {results.length > 0 && (
        <ul className="food-results-list">
          {results.map((item, index) => {
            const cleanedTitle = stripLeadingBrand(cleanFoodTitle(item.name), item.brand)
            const cardTitle = truncateTitle(cleanedTitle)

            return (
            <li key={`${item.name}-${index}`} className="food-result-item">
              <div className="food-result-title-row">
                <div className="food-result-title-content">
                  <strong className="food-result-name" title={cleanedTitle}>{cardTitle}</strong>
                  {item.brand && item.brand !== 'Unknown' && (
                    <div className="food-result-brand">{item.brand}</div>
                  )}
                </div>
                <span className="food-result-chip">{item.category || 'other'}</span>
              </div>
              <div className="food-result-macros">
                <span>Calories: {formatMacro(item.calories)}</span>
                <span>Protein: {formatMacro(item.protein, 'g')}</span>
                <span>Carbs: {formatMacro(item.carbs, 'g')}</span>
                <span>Fat: {formatMacro(item.fat, 'g')}</span>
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
                      food_name: cleanedTitle,
                      calories: item.calories || 0,
                      protein: item.protein || 0,
                      carbs: item.carbs || 0,
                      fats: item.fat || 0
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
