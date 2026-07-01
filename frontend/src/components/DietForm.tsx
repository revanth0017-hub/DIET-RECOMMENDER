import { useState, FormEvent } from 'react'
import { Loader2 } from 'lucide-react'

export interface DietRequest {
  age: number
  gender: 0 | 1
  height: number
  weight: number
  activity_level: 0 | 1 | 2
  food_pref: 0 | 1
}

interface DietFormProps {
  defaultValues?: DietRequest
  loading?: boolean
  onSubmit: (values: DietRequest) => void
}

export default function DietForm({ defaultValues, loading, onSubmit }: DietFormProps) {
  const [values, setValues] = useState<DietRequest>(
    defaultValues ?? {
      age: 25,
      gender: 1,
      height: 1.75,
      weight: 70,
      activity_level: 1,
      food_pref: 0,
    },
  )

  const [errors, setErrors] = useState<Record<string, string>>({})

  function handleChange<T extends keyof DietRequest>(key: T, value: DietRequest[T]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function validate(): boolean {
    const nextErrors: Record<string, string> = {}
    if (!(values.age >= 1 && values.age <= 120)) nextErrors.age = 'Age must be 1-120'
    if (!(values.height >= 0.5 && values.height <= 3)) nextErrors.height = 'Height 0.5-3 m'
    if (!(values.weight >= 20 && values.weight <= 300)) nextErrors.weight = 'Weight 20-300 kg'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validate()) return
    onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 md:p-8 animate-fade-in">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Your Details</h2>
          <p className="text-sm text-gray-500">Fill the fields to personalize your plan.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div>
          <label htmlFor="age" className="block text-sm font-semibold text-gray-700">Age</label>
          <input
            id="age"
            type="number"
            min={1}
            max={120}
            value={values.age}
            onChange={(e) => handleChange('age', Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus-ring disabled:opacity-60 bg-white"
            disabled={!!loading}
            aria-invalid={!!errors.age}
            aria-describedby={errors.age ? 'age-error' : undefined}
          />
          {errors.age && <p id="age-error" className="mt-1 text-sm text-red-600">{errors.age}</p>}
        </div>

        <div>
          <label htmlFor="gender" className="block text-sm font-semibold text-gray-700">Gender</label>
          <select
            id="gender"
            value={values.gender}
            onChange={(e) => handleChange('gender', Number(e.target.value) as 0 | 1)}
            className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus-ring disabled:opacity-60 bg-white"
            disabled={!!loading}
          >
            <option value={1}>Male</option>
            <option value={0}>Female</option>
          </select>
        </div>

        <div>
          <label htmlFor="height" className="block text-sm font-semibold text-gray-700">Height (m)</label>
          <input
            id="height"
            type="number"
            step="0.01"
            min={0.5}
            max={3}
            value={values.height}
            onChange={(e) => handleChange('height', Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus-ring disabled:opacity-60 bg-white"
            disabled={!!loading}
            aria-invalid={!!errors.height}
            aria-describedby={errors.height ? 'height-error' : undefined}
          />
          {errors.height && <p id="height-error" className="mt-1 text-sm text-red-600">{errors.height}</p>}
        </div>

        <div>
          <label htmlFor="weight" className="block text-sm font-semibold text-gray-700">Weight (kg)</label>
          <input
            id="weight"
            type="number"
            min={20}
            max={300}
            value={values.weight}
            onChange={(e) => handleChange('weight', Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus-ring disabled:opacity-60 bg-white"
            disabled={!!loading}
            aria-invalid={!!errors.weight}
            aria-describedby={errors.weight ? 'weight-error' : undefined}
          />
          {errors.weight && <p id="weight-error" className="mt-1 text-sm text-red-600">{errors.weight}</p>}
        </div>

        <div>
          <label htmlFor="activity" className="block text-sm font-semibold text-gray-700">Activity Level</label>
          <select
            id="activity"
            value={values.activity_level}
            onChange={(e) => handleChange('activity_level', Number(e.target.value) as 0 | 1 | 2)}
            className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus-ring disabled:opacity-60 bg-white"
            disabled={!!loading}
          >
            <option value={0}>Low</option>
            <option value={1}>Moderate</option>
            <option value={2}>High</option>
          </select>
        </div>

        <div>
          <label htmlFor="foodpref" className="block text-sm font-semibold text-gray-700">Food Preference</label>
          <select
            id="foodpref"
            value={values.food_pref}
            onChange={(e) => handleChange('food_pref', Number(e.target.value) as 0 | 1)}
            className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus-ring disabled:opacity-60 bg-white"
            disabled={!!loading}
          >
            <option value={0}>Non-Veg</option>
            <option value={1}>Veg</option>
          </select>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 font-semibold text-white shadow-lg hover:from-blue-700 hover:to-indigo-700 transition-colors duration-200 focus-ring disabled:opacity-60"
          disabled={!!loading}
          aria-busy={!!loading}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {loading ? 'Submitting...' : 'Get Recommendation'}
        </button>
      </div>
    </form>
  )
}


