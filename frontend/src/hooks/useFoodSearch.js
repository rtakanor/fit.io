import { useEffect, useState } from 'react'
import { DEFAULT_CATEGORIES, createManualFallbackResult } from '../components/foodSearchUtils'

const API_BASE = import.meta.env.VITE_API_URL;
const DEBOUNCE_MS = 400

const isValidQuery = (value) => value.length >= 2 && /[a-zA-Z]/.test(value)

export function useFoodSearch() {
  const [rawQuery, setRawQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [availableCategories, setAvailableCategories] = useState(DEFAULT_CATEGORIES)
  const [results, setResults] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isFallbackSuggested, setIsFallbackSuggested] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [servingMultiplierByItem, setServingMultiplierByItem] = useState({})

  // Debounce effect
  useEffect(() => {
    const handle = setTimeout(() => {
      setDebouncedQuery(rawQuery.trim())
    }, DEBOUNCE_MS)

    return () => clearTimeout(handle)
  }, [rawQuery])

  // Search and fetch effect
  useEffect(() => {
    if (!debouncedQuery) {
      setResults([])
      setErrorMessage('')
      setIsFallbackSuggested(false)
      setHasSearched(false)
      setServingMultiplierByItem({})
      return
    }

    if (!isValidQuery(debouncedQuery)) {
      setResults([])
      setErrorMessage('Please enter a valid food name (at least 2 letters).')
      setIsFallbackSuggested(false)
      setHasSearched(false)
      setServingMultiplierByItem({})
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
      setServingMultiplierByItem({})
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
          const shouldUseManualFallback = response.status === 502 || Boolean(payload.fallback)

          if (shouldUseManualFallback) {
            setResults([createManualFallbackResult(debouncedQuery)])
            setErrorMessage(payload.message || payload.error || 'API unavailable. Showing manual fallback values.')
            setIsFallbackSuggested(true)
            setHasSearched(true)
            setServingMultiplierByItem({})
            return
          }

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
        setServingMultiplierByItem({})
      } catch (error) {
        if (error.name === 'AbortError') return

        setResults([createManualFallbackResult(debouncedQuery)])
        setErrorMessage('Search is temporarily unavailable. Showing manual fallback values.')
        setIsFallbackSuggested(true)
        setHasSearched(true)
        setServingMultiplierByItem({})
      } finally {
        setIsLoading(false)
      }
    }

    fetchResults()

    return () => controller.abort()
  }, [debouncedQuery, selectedCategories])

  const toggleCategory = (category) => {
    setSelectedCategories((prev) => {
      if (prev.includes(category)) {
        return prev.filter((item) => item !== category)
      }
      return [...prev, category]
    })
  }

  return {
    rawQuery,
    setRawQuery,
    debouncedQuery,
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
  }
}
