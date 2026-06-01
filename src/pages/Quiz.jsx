import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import ToggleButton from '../components/ToggleButton'

const YES_NO = [
  { value: 'oui', label: '✅ Oui' },
  { value: 'non', label: '❌ Non' },
  { value: 'peu importe', label: '🤷 Peu importe' },
]
const YES_NO_ONLY = [
  { value: 'oui', label: '✅ Oui' },
  { value: 'non', label: '❌ Non' },
]
const PROTEINES = [
  { value: 'faible', label: '🪶 Faible' },
  { value: 'normal', label: '👌 Normal' },
  { value: 'élevé', label: '💪 Élevé' },
]
const SUCRE = [
  { value: 'peu', label: '🥗 Peu' },
  { value: 'modéré', label: '🍯 Modéré' },
  { value: 'beaucoup', label: '🍰 Beaucoup' },
]
const DEFAULTS = { viande: 'oui', poisson: 'peu importe', veggie: 'non', proteines: 'normal', sucre: 'modéré', envies: '' }

export default function Quiz() {
  const { members, quizAnswers, saveQuiz, currentUserId } = useStore()
  const navigate = useNavigate()

  const defaultId = (currentUserId && members.some(m => m.id === currentUserId))
    ? currentUserId
    : members[0]?.id || null
  const [activeId, setActiveId] = useState(defaultId)
  const [saved, setSaved] = useState(false)

  const current = quizAnswers[activeId] || { ...DEFAULTS }
  const setField = (field, val) => saveQuiz(activeId, { ...current, [field]: val })

  const filledCount = members.filter(m => !!quizAnswers[m.id]).length
  const nextUnfilledMember = members.find(m => !quizAnswers[m.id] && m.id !== activeId)

  const handleSave = () => {
    saveQuiz(activeId, current)
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      // Auto-advance to next unfilled member
      if (nextUnfilledMember) setActiveId(nextUnfilledMember.id)
    }, 800)
  }

  if (!members.length) {
    return (
      <div className="max-w-lg mx-auto px-4 pt-16 text-center">
        <p className="text-4xl mb-4">👥</p>
        <p className="text-gray-500">Ajoutez d'abord des membres dans les paramètres.</p>
        <button onClick={() => navigate('/settings')} className="mt-4 px-6 py-3 rounded-2xl bg-green-500 text-white font-medium">
          ⚙️ Paramètres
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-24">
      <div className="flex justify-between items-start mb-1">
        <h1 className="font-heading text-3xl font-bold text-green-900">Vos envies 🍕</h1>
        <span className={`text-sm font-medium px-2 py-1 rounded-full mt-1 ${filledCount === members.length ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
          {filledCount}/{members.length} ✓
        </span>
      </div>
      <p className="text-gray-500 text-sm mb-5">Chaque membre renseigne ses préférences</p>

      {/* Member tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {members.map(member => {
          const done = !!quizAnswers[member.id]
          return (
            <button key={member.id} onClick={() => setActiveId(member.id)} type="button"
              className={`
                flex items-center gap-2 px-4 py-2 rounded-2xl whitespace-nowrap flex-shrink-0
                font-medium text-sm transition-all duration-200
                ${activeId === member.id
                  ? 'bg-green-500 text-white shadow-sm'
                  : done
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-white text-green-700 hover:bg-green-50 border border-green-100'
                }
              `}
            >
              <span>{member.emoji}</span>
              <span>{member.name}</span>
              {done && activeId !== member.id && <span className="text-xs">✓</span>}
            </button>
          )
        })}
      </div>

      {activeId && (
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50">
          <div className="flex flex-col gap-5">
            <QuizRow label="🥩 Tu veux de la viande ?" field="viande" options={YES_NO} current={current} setField={setField} />
            <QuizRow label="🐟 Tu veux du poisson ?" field="poisson" options={YES_NO} current={current} setField={setField} />
            <QuizRow label="🥦 Plus de légumes ?" field="veggie" options={YES_NO_ONLY} current={current} setField={setField} />
            <QuizRow label="💪 Niveau protéines ?" field="proteines" options={PROTEINES} current={current} setField={setField} />
            <QuizRow label="🍬 Sucré cette semaine ?" field="sucre" options={SUCRE} current={current} setField={setField} />
            <div>
              <p className="text-sm font-medium text-gray-600 mb-2">✨ Tes envies en 2 mots</p>
              <input type="text" value={current.envies || ''}
                onChange={e => setField('envies', e.target.value)}
                placeholder="Ex: lasagnes, curry, soupe..."
                className="w-full px-4 py-3 rounded-2xl border border-green-100 bg-green-50 text-green-900 focus:outline-none focus:ring-2 focus:ring-green-300 text-sm" />
            </div>
          </div>

          <button onClick={handleSave} type="button"
            className={`w-full mt-5 py-3 rounded-2xl font-heading font-bold transition-all duration-200 shadow-sm
              ${saved ? 'bg-green-400 text-white scale-95' : 'bg-green-500 text-white hover:bg-green-600'}`}>
            {saved
              ? (nextUnfilledMember ? `✅ Sauvegardé ! → ${nextUnfilledMember.name}` : '✅ Sauvegardé !')
              : '💾 Sauvegarder mes envies'}
          </button>
        </div>
      )}

      {filledCount === members.length && members.length > 0 && (
        <div className="mt-4 bg-green-50 rounded-2xl p-3 text-center">
          <p className="text-sm text-green-700 font-medium">🎉 Tout le monde a rempli le quiz !</p>
        </div>
      )}

      <button onClick={() => navigate('/plan')} type="button"
        className="w-full mt-4 py-4 rounded-3xl bg-green-900 text-white font-heading font-bold text-lg hover:bg-green-800 transition-all duration-200 shadow-sm">
        🤖 Générer le plan repas →
      </button>
    </div>
  )
}

function QuizRow({ label, field, options, current, setField }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <ToggleButton options={options} value={current[field]} onChange={val => setField(field, val)} />
    </div>
  )
}
