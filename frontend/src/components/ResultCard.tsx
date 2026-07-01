import React from 'react'
import { Activity, Apple, Flame, TrendingUp } from 'lucide-react'

export interface DietResponse {
  diet_category: string
  current_calories: number
  recommended_calories: number
  protein_grams: number
  carbs_grams: number
  fats_grams: number
  suggested_foods: string[]
  activity_advice: string
}

interface ResultCardProps {
  result: DietResponse
}

export default function ResultCard({ result }: ResultCardProps) {
  const nf = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })
  const delta = result.recommended_calories - result.current_calories
  const deltaClass = delta >= 0
    ? 'text-green-700 bg-green-50 border-green-200'
    : 'text-orange-700 bg-orange-50 border-orange-200'

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-blue-100 p-5 shadow-lg ring-1 ring-blue-100">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-blue-600/10 flex items-center justify-center">
            <TrendingUp className="h-5 w-5 text-blue-700" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">{result.diet_category}</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="stat">
          <div className="flex items-center justify-between text-gray-700">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-600" aria-hidden="true" />
              <h3 className="text-xl font-semibold">Current Calories</h3>
            </div>
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-800">{nf.format(result.current_calories)}</p>
        </div>
        <div className="stat">
          <div className="flex items-center justify-between text-gray-700">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-green-600" aria-hidden="true" />
              <h3 className="text-xl font-semibold">Recommended Calories</h3>
            </div>
            <span className={`${deltaClass} inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium`}>
              {delta >= 0 ? '+' : ''}{nf.format(delta)}
            </span>
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-800">{nf.format(result.recommended_calories)}</p>
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 p-5 shadow-lg ring-1 ring-emerald-100">
        <div className="flex items-center gap-2">
          <Apple className="h-5 w-5 text-green-600" aria-hidden="true" />
          <h3 className="text-xl font-semibold text-gray-800">Macronutrient Breakdown</h3>
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="stat">
            <p className="text-gray-600">Protein</p>
            <p className="text-2xl font-bold text-gray-800">{result.protein_grams}g</p>
          </div>
          <div className="stat">
            <p className="text-gray-600">Carbs</p>
            <p className="text-2xl font-bold text-gray-800">{result.carbs_grams}g</p>
          </div>
          <div className="stat">
            <p className="text-gray-600">Fats</p>
            <p className="text-2xl font-bold text-gray-800">{result.fats_grams}g</p>
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="text-xl font-semibold text-gray-800">Suggested Foods</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {(result.suggested_foods ?? []).map((food) => (
            <span key={food} className="inline-flex items-center rounded-full bg-yellow-50 text-yellow-800 border border-yellow-200 px-3 py-1 text-sm font-medium shadow-sm">
              {food}
            </span>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-700" aria-hidden="true" />
          <h3 className="text-xl font-semibold text-gray-800">Activity Advice</h3>
        </div>
        <p className="mt-2 text-gray-700 leading-relaxed">{result.activity_advice}</p>
      </div>
    </div>
  )
}


