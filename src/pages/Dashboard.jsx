import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useStore, DAYS_LIST } from '../store'
import BudgetBadge from '../components/BudgetBadge'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import { generateTonightMeal } from '../lib/anthropic'
import { useNotifications } from '../hooks/useNotifications'

export default function Dashboard() {
  const {
    members, validPresence, togglePresence,
    mealPlan, updateMealPlanCell,
    shoppingList, manualItems, weeklyBudget,
    currentUserId, tonightGuests,
    anthropicKey, resetWeek,
    addNotification,
  } = useStore()
  const navigate = useNavigate()
  const { send: sendPush } = useNotifications()

  const [showResetModal, setShowResetModal] = useState(false)
  const [tableFlash, setTableFlash] = useState(false)
  const [showTonightModal, setShowTonightModal] = useState(false)
  const [tonightSuggestions, setTonightSuggestions] = useState([])
  const [tonightLoading, setTonightLoading] = useState(false)
  const [tonightError, setTonightError] = useState(null)

  const currentUser = members.find(m => m.id === currentUserId)
  const validCeSoir = validPresence('ce_soir')
  const isMeTonight = currentUserId ? validCeSoir.includes(currentUserId) : false
  const tonight = validCeSoir.length + tonightGuests.length
  const weekMax = Math.max(...DAYS_LIST.map(d => validPresence(d).length), 0)

  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long' }).toLowerCase()
  const tonightMeal = mealPlan[today]?.soir
  const tomorrowKey = DAYS_LIST[(DAYS_LIST.indexOf(today) + 1) % 7]
  const tomorrowMidMeal = mealPlan[tomorrowKey]?.midi

  const allItems = [...shoppingList, ...manualItems]
  const checkedCount = allItems.filter(i => i.checked).length
  const totalCount = allItems.length
  const estimatedTotal = allItems.filter(i => !i.checked && i.estimatedPrice > 0).reduce((s, i) => s + i.estimatedPrice, 0)

  const isDefaultFamily = members.length === 3 && members.some(m => m.id === '1') && !currentUserId
  const hasApiKey = !!(anthropicKey || import.meta.env.VITE_ANTHROPIC_API_KEY)

  const handleGetTonightIdeas = async () => {
    setTonightLoading(true)
    setTonightError(null)
    setTonightSuggestions([])
    setShowTonightModal(true)
    try {
      // Only use tonight's actual attendees' preferences (bug #6 fix)
      const tonightMembers = validCeSoir.length > 0
        ? members.filter(m => validCeSoir.includes(m.id))
        : members
      const ideas = await generateTonightMeal({
        members: tonightMembers,
        weeklyBudget,
        tonightCount: tonight,
        apiKey: anthropicKey,
      })
      setTonightSuggestions(ideas)
    } catch (e) {
      setTonightError(e.message)
    } finally {
      setTonightLoading(false)
    }
  }

  const handlePickTonightMeal = (meal) => {
    updateMealPlanCell(today, 'soir', meal)
    setShowTonightModal(false)
  }

  const handleTable = () => {
    const senderName = currentUser?.name || 'Quelqu\'un'
    const body = `${senderName} vous appelle à table ! 🍽️`
    sendPush('🍽️ À table !', body)
    addNotification({ type: 'table', title: '🍽️ À table !', body, sender: senderName })
    setTableFlash(true)
    setTimeout(() => setTableFlash(false), 2000)
  }

  const DAY_SHORT = { lundi: 'L', mardi: 'Ma', mercredi: 'Me', jeudi: 'J', vendredi: 'V', samedi: 'S', dimanche: 'D' }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-24">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-heading text-3xl font-bold text-green-900">🥦 FamilyMeal</h1>
          <p className="text-gray-400 text-sm">
            {currentUser ? `Bonjour ${currentUser.emoji} ${currentUser.name} ! 👋` : 'Bonjour, bonne semaine ! 👋'}
          </p>
        </div>
        <button onClick={() => setShowResetModal(true)} type="button"
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-green-50 text-green-700 text-sm font-medium hover:bg-green-100 transition-all duration-200">
          🔄 <span className="hidden sm:inline">Nouvelle semaine</span>
        </button>
      </div>

      {/* Onboarding */}
      {isDefaultFamily && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
          <p className="text-sm font-semibold text-amber-800 mb-1">👋 Bienvenue sur FamilyMeal !</p>
          <p className="text-xs text-amber-700 mb-3">Personnalisez votre famille et dites-nous qui vous êtes pour commencer.</p>
          <div className="flex gap-2">
            <button onClick={() => navigate('/settings')} type="button"
              className="flex-1 py-2 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-800 text-sm font-medium transition-all">
              ⚙️ Paramètres
            </button>
            <button onClick={() => navigate('/presences')} type="button"
              className="flex-1 py-2 rounded-xl bg-green-100 hover:bg-green-200 text-green-800 text-sm font-medium transition-all">
              👥 Présences
            </button>
          </div>
        </div>
      )}

      {/* "Je mange ce soir" — personal toggle */}
      {currentUser && (
        <button onClick={() => togglePresence('ce_soir', currentUserId)} type="button"
          className={`w-full flex items-center gap-4 p-4 rounded-3xl shadow-sm border mb-4 transition-all duration-200
            ${isMeTonight
              ? 'bg-green-50 border-green-200 hover:bg-green-100'
              : 'bg-white border-gray-100 hover:border-green-200'
            }`}>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl transition-all ${isMeTonight ? 'bg-green-200' : 'bg-gray-100'}`}>
            {currentUser.emoji}
          </div>
          <div className="flex-1 text-left">
            <p className="font-heading font-bold text-green-900">Ce soir</p>
            <p className={`text-sm font-medium ${isMeTonight ? 'text-green-600' : 'text-gray-400'}`}>
              {isMeTonight ? '🏠 Je mange à la maison' : '🚗 Je ne serai pas là'}
            </p>
          </div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all
            ${isMeTonight ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
            {isMeTonight ? '✓' : '–'}
          </div>
        </button>
      )}

      {/* Stats — ce soir + À TABLE */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {/* Tonight avatars */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-green-50">
          <p className="text-xs text-gray-400 font-medium mb-2">🌙 Ce soir</p>
          {tonight === 0 ? (
            <p className="text-sm text-gray-400">Personne</p>
          ) : (
            <>
              <div className="flex gap-1 flex-wrap mb-1">
                {validCeSoir.map(id => {
                  const m = members.find(m => m.id === id)
                  return m ? <span key={id} className="text-xl" title={m.name}>{m.emoji}</span> : null
                })}
                {tonightGuests.map(g => (
                  <span key={g.id} className="text-xl opacity-60" title={g.name}>{g.emoji}</span>
                ))}
              </div>
              <p className="text-xs text-gray-400">{tonight} à table</p>
            </>
          )}
        </div>

        {/* À TABLE button */}
        <button
          onClick={handleTable}
          type="button"
          className={`
            rounded-2xl shadow-sm border flex flex-col items-center justify-center
            font-heading font-black text-xl tracking-wide
            transition-all duration-200 active:scale-95 select-none
            ${tableFlash
              ? 'bg-green-300 border-green-300 text-green-900 scale-95'
              : 'bg-green-100 border-green-200 text-green-900 hover:bg-green-200'
            }
          `}
        >
          {tableFlash ? (
            <>
              <span className="text-2xl mb-1">✅</span>
              <span className="text-xs font-bold">Envoyé !</span>
            </>
          ) : (
            <>
              <span className="text-2xl mb-1">🍽️</span>
              <span>À TABLE !</span>
            </>
          )}
        </button>
      </div>

      {/* "Ma semaine" — quick presence toggle per day */}
      {currentUserId && (
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-green-50 mb-4">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-heading font-bold text-green-800 text-sm">
              {currentUser?.emoji} Ma semaine
            </h2>
            <span className="text-xs text-gray-400">
              {DAYS_LIST.filter(d => validPresence(d).includes(currentUserId)).length}/7 jours
            </span>
          </div>
          <div className="flex gap-1">
            {DAYS_LIST.map(day => {
              const isPresent = validPresence(day).includes(currentUserId)
              return (
                <button key={day} onClick={() => togglePresence(day, currentUserId)} type="button"
                  className={`flex-1 flex flex-col items-center py-2 rounded-xl transition-all duration-200
                    ${isPresent ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-400 hover:bg-green-50'}`}>
                  <span className="text-[10px] font-bold leading-none">{DAY_SHORT[day]}</span>
                  <span className="text-sm mt-1 leading-none">{isPresent ? '✓' : '–'}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="mb-4">
        <BudgetBadge budget={weeklyBudget} estimated={estimatedTotal > 0 ? estimatedTotal : undefined} />
      </div>

      {/* Tonight & Tomorrow */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50 mb-4">
        <h2 className="font-heading font-bold text-green-800 mb-3">🍴 À venir</h2>
        <div className="flex flex-col gap-2">
          <div className="flex gap-3 items-center p-3 bg-green-50 rounded-2xl">
            <span className="text-xl">🌙</span>
            <div className="flex-1">
              <p className="text-xs text-green-600 font-medium">Ce soir</p>
              <p className="text-sm font-semibold text-green-900">{tonightMeal || '— pas encore planifié'}</p>
            </div>
            {hasApiKey && !tonightMeal && (
              <button onClick={handleGetTonightIdeas} type="button"
                className="text-xs px-2 py-1 rounded-lg bg-green-200 text-green-800 hover:bg-green-300 transition-all font-medium whitespace-nowrap">
                💡 Idée
              </button>
            )}
          </div>
          <div className="flex gap-3 items-center p-3 bg-green-50 rounded-2xl">
            <span className="text-xl">🌞</span>
            <div>
              <p className="text-xs text-green-600 font-medium">Demain midi</p>
              <p className="text-sm font-semibold text-green-900">{tomorrowMidMeal || '— pas encore planifié'}</p>
            </div>
          </div>
        </div>
        {!tonightMeal && !hasApiKey && (
          <button onClick={() => navigate('/plan')} type="button"
            className="w-full mt-3 py-2 rounded-2xl text-sm font-medium text-green-600 bg-green-50 hover:bg-green-100 transition-all">
            ✨ Générer le plan repas
          </button>
        )}
      </div>

      {/* Shopping progress */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50 mb-5">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-heading font-bold text-green-800">🛒 Courses</h2>
          {totalCount > 0 && (
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">{checkedCount}/{totalCount} ✓</span>
          )}
        </div>
        {totalCount === 0 ? (
          <p className="text-sm text-gray-400">Aucune liste générée</p>
        ) : (
          <div className="h-2 bg-green-100 rounded-full overflow-hidden">
            <div className="h-full bg-green-400 rounded-full transition-all duration-500"
              style={{ width: `${(checkedCount / totalCount) * 100}%` }} />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <button onClick={() => navigate('/courses')} type="button"
          className="w-full py-4 rounded-3xl bg-white border-2 border-green-300 text-green-800 font-heading font-bold text-lg hover:bg-green-50 transition-all">
          🛒 Voir la liste de courses
        </button>
        <button onClick={() => navigate('/plan')} type="button"
          className="w-full py-4 rounded-3xl bg-white border-2 border-green-200 text-green-700 font-heading font-bold text-lg hover:bg-green-50 transition-all">
          🍽️ Voir le plan de la semaine
        </button>
      </div>

      {/* Reset modal */}
      <Modal open={showResetModal} onClose={() => setShowResetModal(false)} title="🔄 Nouvelle semaine">
        <p className="text-sm text-gray-600 mb-5">
          Remet à zéro le plan repas, la liste de courses et les présences.<br />
          <span className="text-green-600 font-medium">Le plan actuel est sauvegardé</span> pour éviter les répétitions.
        </p>
        <div className="flex gap-3">
          <button onClick={() => setShowResetModal(false)} type="button"
            className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-600 font-medium hover:bg-gray-200 transition-all">
            Annuler
          </button>
          <button onClick={() => { resetWeek(); setShowResetModal(false) }} type="button"
            className="flex-1 py-3 rounded-2xl bg-green-500 text-white font-heading font-bold hover:bg-green-600 transition-all shadow-sm">
            ✅ C'est parti !
          </button>
        </div>
      </Modal>

      {/* Tonight ideas modal */}
      <Modal open={showTonightModal} onClose={() => setShowTonightModal(false)} title="🌙 Idée repas ce soir">
        {tonightLoading && <LoadingSpinner message="🤔 L'IA réfléchit..." />}
        {tonightError && <p className="text-sm text-red-500 py-4 text-center">❌ {tonightError}</p>}
        {!tonightLoading && tonightSuggestions.length > 0 && (
          <div className="flex flex-col gap-2">
            {tonightSuggestions.map((meal, i) => (
              <button key={i} onClick={() => handlePickTonightMeal(meal)} type="button"
                className="w-full py-4 px-4 rounded-2xl bg-green-50 text-green-900 font-medium text-left hover:bg-green-100 transition-all border border-green-100 hover:border-green-300">
                {meal}
              </button>
            ))}
            <button onClick={handleGetTonightIdeas} type="button"
              className="w-full py-2 rounded-2xl text-sm text-green-600 hover:bg-green-50 transition-all">
              🔄 Autres idées
            </button>
          </div>
        )}
      </Modal>
    </div>
  )
}
