import { useState } from 'react'
import DietForm, { DietRequest } from './components/DietForm'
import ResultCard, { DietResponse } from './components/ResultCard'

const API_URL = (import.meta.env.VITE_API_URL as string) || 'http://127.0.0.1:8001/predict'

export default function App() {
  const [result, setResult] = useState<DietResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(payload: DietRequest) {
    setLoading(true)
    setError(null)
    setResult(null)

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })

      if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(text || `Server error (${res.status})`)
      }

      const raw = await res.json()
      // Debug: inspect raw API response to ensure key names
      // Remove if not needed
      // eslint-disable-next-line no-console
      console.log('API response:', raw)

      const toNumber = (v: unknown): number => {
        if (typeof v === 'number') return v
        if (typeof v === 'string') {
          const n = parseFloat(v.replace(/[^0-9.+-]/g, ''))
          return Number.isFinite(n) ? n : 0
        }
        return 0
      }

      const category = String(raw?.diet_category ?? raw?.category ?? '')
      const currentCalories = toNumber(
        raw?.current_calories ?? raw?.currentCalories ?? raw?.calories_current ?? raw?.calories?.current
      )
      const recommendedCalories = toNumber(
        raw?.recommended_calories ?? raw?.recommendedCalories ?? raw?.calories_recommended ?? raw?.calories?.recommended
      )

      const normalized: DietResponse = {
        diet_category: category,
        current_calories: currentCalories,
        recommended_calories: recommendedCalories,
        protein_grams: toNumber(
          raw?.protein_g ?? raw?.protein_grams ?? raw?.protein ?? raw?.proteins_g ?? raw?.protein_in_grams ?? raw?.macros?.protein ?? raw?.macro_breakdown?.protein
        ),
        carbs_grams: toNumber(
          raw?.carbs_g ?? raw?.carbs_grams ?? raw?.carbs ?? raw?.carbohydrates_g ?? raw?.carbohydrates ?? raw?.macros?.carbs ?? raw?.macro_breakdown?.carbs
        ),
        fats_grams: toNumber(
          raw?.fats_g
          ?? raw?.fats_grams
          ?? raw?.fat_grams
          ?? raw?.fat_g
          ?? raw?.fatGrams
          ?? raw?.fatsGrams
          ?? raw?.fats
          ?? raw?.fat
          ?? raw?.macros?.fat
          ?? raw?.macro_breakdown?.fat
        ),
        suggested_foods: Array.isArray(raw?.suggested_foods)
          ? raw.suggested_foods.map((x: unknown) => String(x))
          : typeof raw?.suggested_foods === 'string'
            ? String(raw.suggested_foods)
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
        activity_advice: String(raw?.activity_advice ?? ''),
      }
      setResult(normalized)
    } catch (err: unknown) {
      if ((err as Error).name === 'AbortError') {
        setError('Request timed out. Please try again.')
      } else if (err instanceof TypeError) {
        setError('Connection error. Is the server running?')
      } else {
        setError((err as Error).message || 'Something went wrong')
      }
    } finally {
      clearTimeout(timeout)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="py-10">
        <div className="mx-auto max-w-4xl px-4">
          <h1 className="text-center text-5xl font-extrabold tracking-tight bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
            Diet Recommender
          </h1>
          <p className="mt-3 text-center text-gray-600">
            Get tailored calorie goals and macro guidance based on your profile.
          </p>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-4 pb-12 space-y-6">
          <DietForm loading={loading} onSubmit={handleSubmit} />

          {loading ? (
            <div className="text-center text-gray-700 animate-fade-in" role="status" aria-live="polite">
              Fetching recommendations...
            </div>
          ) : error ? (
            <div className="rounded-xl bg-red-50 border border-red-100 p-4 text-red-700 shadow animate-fade-in" role="alert">
              {error}
            </div>
          ) : result ? (
            <ResultCard result={result} />
          ) : null}
        </div>
      </main>
    </div>
  )
}


