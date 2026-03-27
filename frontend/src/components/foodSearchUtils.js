// Constants
export const DEFAULT_CATEGORIES = ['fruits', 'vegetables', 'grains', 'protein', 'dairy']
export const DEFAULT_SERVING_SIZE_OPTIONS_GRAMS = [50, 100, 200]
export const TITLE_MAX_CHARS = 40
export const MANUAL_ENTRY_BASE_MACROS = {
  calories: 300,
  protein: 20,
  carbs: 30,
  fat: 10
}
export const COMMON_TRANSLATIONS = {
  'blanc de poulet': 'chicken breast',
  'jambon': 'ham',
  'yaourt': 'yogurt',
  'fromage': 'cheese',
  'lait': 'milk',
  'boeuf': 'beef',
  'porc': 'pork',
  'dinde': 'turkey'
}

// Title and name formatting
export function toTitleCase(value) {
  return value
    .toLocaleLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toLocaleUpperCase() + word.slice(1))
    .join(' ')
}

export function truncateTitle(value, maxLength = TITLE_MAX_CHARS) {
  if (value.length <= maxLength) return value
  return `${value.slice(0, maxLength - 3).trimEnd()}...`
}

export function translateCommonTerms(value) {
  let translated = value
  for (const [source, target] of Object.entries(COMMON_TRANSLATIONS)) {
    translated = translated.replace(new RegExp(`\\b${source}\\b`, 'gi'), target)
  }
  return translated
}

export function stripLeadingBrand(title, brand) {
  if (!brand || brand === 'Unknown') return title
  const escapedBrand = brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return title.replace(new RegExp(`^${escapedBrand}\\s+`, 'i'), '').trim()
}

export function cleanFoodTitle(rawTitle) {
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

// Macro display and calculation
export function formatMacro(value, unit = '') {
  if (typeof value === 'number') {
    return `${value.toFixed(1)}${unit}`
  }
  if (value == null) {
    return `N/A${unit}`
  }
  return `${value}${unit}`
}

export function applyMultiplier(value, multiplier) {
  if (typeof value !== 'number') return null
  return Number((value * multiplier).toFixed(1))
}

export function scaleMacros(baseMacros, multiplier) {
  return {
    calories: applyMultiplier(baseMacros.calories, multiplier),
    protein: applyMultiplier(baseMacros.protein, multiplier),
    carbs: applyMultiplier(baseMacros.carbs, multiplier),
    fat: applyMultiplier(baseMacros.fat, multiplier)
  }
}

export function getBaseMacros(item) {
  if (item.base_macros && typeof item.base_macros === 'object') {
    return {
      calories: item.base_macros.calories,
      protein: item.base_macros.protein,
      carbs: item.base_macros.carbs,
      fat: item.base_macros.fat
    }
  }

  return {
    calories: item.calories,
    protein: item.protein,
    carbs: item.carbs,
    fat: item.fat
  }
}

// Serving size handling
export function normalizeServingSizeOptions(item) {
  if (Array.isArray(item.serving_size_options_grams) && item.serving_size_options_grams.length > 0) {
    return item.serving_size_options_grams
      .map((value) => Number(value))
      .filter((value) => Number.isFinite(value) && value > 0)
      .sort((a, b) => a - b)
  }

  return DEFAULT_SERVING_SIZE_OPTIONS_GRAMS
}

export function getSelectedServingSize(item, selectedValue) {
  if (Number.isFinite(selectedValue) && selectedValue > 0) return selectedValue

  const backendSelected = Number(item.selected_serving_size_grams)
  if (Number.isFinite(backendSelected) && backendSelected > 0) return backendSelected

  return 100
}

// Fallback handling
export function createManualFallbackResult(query) {
  return {
    name: query || 'Manual Entry Meal',
    brand: 'Manual Entry',
    category: 'manual',
    ingredients_display: 'Using manual fallback values because nutrition API is unavailable.',
    calories: MANUAL_ENTRY_BASE_MACROS.calories,
    protein: MANUAL_ENTRY_BASE_MACROS.protein,
    carbs: MANUAL_ENTRY_BASE_MACROS.carbs,
    fat: MANUAL_ENTRY_BASE_MACROS.fat,
    base_macros: MANUAL_ENTRY_BASE_MACROS,
    source: 'manual-fallback'
  }
}
