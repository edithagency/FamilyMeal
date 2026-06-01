import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import MealCard from '../components/MealCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { generateMealPlan, generateDayMeal } from '../lib/anthropic'

const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
const DAY_LABELS = {
  lundi: 'Lundi', mardi: 'Mardi', mercredi: 'Mercredi', jeudi: 'Jeudi',
  vendredi: 'Vendredi', samedi: 'Samedi', dimanche: 'Dimanche',
}

export default function Plan() {
  const {
    members, presences, validPresence,
    mealPlan, setMealPlan, updateMealPlanCell,
    cookedMeals, toggleCookedMeal,
    previousMealPlan, setPreviousMealPlan,
    weeklyBudget, anthropicKey,
  } = useStore()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [loadingDay, setLoadingDay] = useState(null) // single-day regen
  const [error, setError] = useState(null)
  const [editingCell, setEditingCell] = useState(null)
  const [editValue, setEditValue] = useState('')

  const hasPlan = Object.keys(mealPlan).length > 0
  const hasApiKey = !!(anthropicKey || import.meta.env.VITE_ANTHROPIC_API_KEY)

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    try {
      if (Object.keys(mealPlan).length > 0) setPreviousMealPlan(mealPlan)
      const plan = await generateMealPlan({ members, presences, weeklyBudget, previousMealPlan, apiKey: anthropicKey })
      setMealPlan(plan)
    } catch (e) {
      setError(e.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const handleRegenerateDay = async (day) => {
    setLoadingDay(day)
    setError(null)
    try {
      const result = await generateDayMeal({ day, members, weeklyBudget, existingPlan: mealPlan, apiKey: anthropicKey })
      setMealPlan(prev => ({ ...prev, [day]: result }))
    } catch (e) {
      setError(e.message || 'Erreur')
    } finally {
      setLoadingDay(null)
    }
  }

  const startEdit = (day, period) => {
    setEditingCell({ day, period })
    setEditValue(mealPlan[day]?.[period] || '')
  }

  const saveEdit = () => {
    if (!editingCell) return
    updateMealPlanCell(editingCell.day, editingCell.period, editValue)
    setEditingCell(null)
    setEditValue('')
  }

  const cancelEdit = () => { setEditingCell(null); setEditValue('') }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-24">
      <h1 className="font-heading text-3xl font-bold text-green-900 mb-1">Plan de la semaine 🗓️</h1>
      <p className="text-gray-500 text-sm mb-6">
        {hasPlan ? 'Tap pour modifier · 🍳 pour marquer cuisiné' : 'Le menu de toute la famille'}
      </p>

      {!hasApiKey && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 text-sm text-amber-700">
          <p className="font-semibold mb-1">🔑 Clé API manquante</p>
          <p className="mb-2">Configurez votre clé pour utiliser l'IA.</p>
          <button onClick={() => navigate('/settings')} type="button"
            className="px-4 py-2 rounded-xl bg-amber-200 hover:bg-amber-300 font-medium transition-all">
            ⚙️ Paramètres
          </button>
        </div>
      )}

      {loading && <LoadingSpinner message="🤖 L'IA cuisine votre plan..." />}
      {error && (
        <div className="bg-red-50 text-red-700 rounded-2xl p-4 mb-4 text-sm">
          ❌ {error}
        </div>
      )}

      {!loading && !hasPlan && (
        <div className="text-center py-12">
          <p className="text-6xl mb-4">🍽️</p>
          <p className="text-gray-500 mb-6">Aucun plan pour cette semaine.</p>
          <button onClick={handleGenerate} disabled={!hasApiKey} type="button"
            className={`px-8 py-4 rounded-3xl font-heading font-bold text-lg transition-all shadow-sm
              ${hasApiKey ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
            ✨ Générer avec l'IA
          </button>
        </div>
      )}

      {!loading && hasPlan && (
        <>
          <div className="flex flex-col gap-4 mb-6">
            {DAYS.map(day => (
              <div key={day} className="bg-white rounded-3xl p-4 shadow-sm border border-green-50">
                {/* Day header */}
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-heading font-bold text-green-900">📅 {DAY_LABELS[day]}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                      {validPresence(day).length} 👥
                    </span>
                    {/* Single-day regeneration */}
                    {hasApiKey && (
                      <button
                        onClick={() => handleRegenerateDay(day)}
                        disabled={loadingDay === day}
                        type="button"
                        className="w-7 h-7 rounded-xl bg-green-50 flex items-center justify-center text-sm hover:bg-green-100 transition-all disabled:opacity-40"
                        title="Regénérer ce jour"
                      >
                        {loadingDay === day ? (
                          <span className="animate-spin text-xs">🌀</span>
                        ) : '🔄'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Meals */}
                <div className="flex flex-col gap-2">
                  {['midi', 'soir'].map(period => {
                    const isEditing = editingCell?.day === day && editingCell?.period === period
                    const isCooked = !!cookedMeals[`${day}_${period}`]
                    const icon = period === 'midi' ? '🌞' : '🌙'
                    const label = period === 'midi' ? 'Midi' : 'Soir'

                    if (isEditing) {
                      return (
                        <div key={period} className="bg-white rounded-2xl px-4 py-3 shadow-sm border-2 border-green-300">
                          <div className="flex items-center gap-2 mb-2">
                            <span>{icon}</span>
                            <span className="text-xs font-semibold text-green-600 uppercase">{label}</span>
                          </div>
                          <input autoFocus value={editValue}
                            onChange={e => setEditValue(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') cancelEdit() }}
                            className="w-full text-sm text-gray-800 bg-transparent border-none outline-none"
                            placeholder="Nom du plat avec emoji..." />
                          <div className="flex gap-2 mt-2">
                            <button onClick={saveEdit} type="button"
                              className="text-xs px-3 py-1 rounded-lg bg-green-500 text-white font-medium hover:bg-green-600">
                              ✓ Valider
                            </button>
                            <button onClick={cancelEdit} type="button"
                              className="text-xs px-3 py-1 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200">
                              Annuler
                            </button>
                          </div>
                        </div>
                      )
                    }

                    return (
                      <div key={period} className={`flex items-stretch gap-2 transition-all ${isCooked ? 'opacity-60' : ''}`}>
                        <div className="flex-1" onClick={() => !isCooked && startEdit(day, period)}>
                          <div className={`
                            bg-white rounded-2xl px-4 py-3 shadow-sm border transition-all duration-200
                            ${!isCooked ? 'border-green-50 hover:border-green-200 cursor-pointer group' : 'border-gray-100'}
                          `}>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-base">{icon}</span>
                              <span className={`text-xs font-semibold uppercase tracking-wide ${isCooked ? 'text-gray-400' : 'text-green-600'}`}>{label}</span>
                              {!isCooked && <span className="ml-auto text-xs text-gray-200 group-hover:text-green-400 transition-colors">✏️</span>}
                            </div>
                            {mealPlan[day]?.[period] ? (
                              <p className={`text-sm font-medium ${isCooked ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                                {mealPlan[day][period]}
                              </p>
                            ) : (
                              <p className="text-sm text-gray-300 italic">Tap pour ajouter...</p>
                            )}
                          </div>
                        </div>
                        {/* Cooked toggle */}
                        <button
                          onClick={() => toggleCookedMeal(day, period)}
                          type="button"
                          title={isCooked ? 'Marquer non cuisiné' : 'Marquer cuisiné'}
                          className={`w-10 rounded-2xl flex items-center justify-center text-lg transition-all border
                            ${isCooked
                              ? 'bg-green-100 border-green-200 text-green-600'
                              : 'bg-white border-green-50 text-gray-200 hover:text-green-400 hover:border-green-200'
                            }`}
                        >
                          🍳
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <button onClick={handleGenerate} disabled={!hasApiKey} type="button"
              className={`w-full py-3 rounded-2xl font-heading font-semibold transition-all
                ${hasApiKey ? 'bg-white border-2 border-green-300 text-green-700 hover:bg-green-50' : 'bg-gray-100 text-gray-400 cursor-not-allowed border-2 border-gray-200'}`}>
              🔄 Regénérer tout
            </button>
            <button onClick={() => navigate('/courses')} type="button"
              className="w-full py-4 rounded-3xl bg-green-500 text-white font-heading font-bold text-lg hover:bg-green-600 transition-all shadow-sm">
              🛒 Créer la liste de courses →
            </button>
          </div>
        </>
      )}
    </div>
  )
}
