import { useState } from 'react'
import { useStore, DEFAULT_PREFS } from '../store'
import Modal from '../components/Modal'

const EMOJIS = ['👨', '👩', '👧', '👦', '👴', '👵', '🧑', '👶', '🧔', '👱']
const AGES = ['enfant', 'adulte', 'senior']
const RESTRICTIONS_OPTIONS = ['végétarien', 'végétalien', 'sans gluten', 'sans lactose', 'sans noix', 'sans porc', 'halal', 'casher']
const CATEGORIES = ['🥦 Légumes', '🍎 Fruits', '🥩 Viandes & Poissons', '🥛 Produits frais', '🧀 Fromages', '🥚 Œufs', '🥖 Boulangerie', '🥫 Épicerie', '🧃 Boissons', '🧴 Hygiène & Autres']

const FREQ_OPTIONS = [
  { value: 'jamais', label: '🚫 Jamais' },
  { value: 'rarement', label: '🔹 Rarement' },
  { value: 'parfois', label: '👌 Parfois' },
  { value: 'souvent', label: '✅ Souvent' },
  { value: 'toujours', label: '💚 Toujours' },
]
const LEVEL_OPTIONS = [
  { value: 'peu', label: '🔹 Peu' },
  { value: 'modéré', label: '👌 Modéré' },
  { value: 'beaucoup', label: '💚 Beaucoup' },
]
const PROTEIN_OPTIONS = [
  { value: 'faible', label: '🪶 Faible' },
  { value: 'normal', label: '👌 Normal' },
  { value: 'élevé', label: '💪 Élevé' },
]
const PORTION_OPTIONS = [
  { value: 'légère', label: '🥗 Légère' },
  { value: 'normale', label: '👌 Normale' },
  { value: 'généreuse', label: '🍽️ Généreuse' },
]
const MOOD_OPTIONS = [
  { value: 'rapide', label: '⚡ Rapide' },
  { value: 'léger', label: '🥗 Léger' },
  { value: 'réconfortant', label: '🫕 Réconfortant' },
  { value: 'élaboré', label: '👨‍🍳 Élaboré' },
  { value: 'équilibré', label: '⚖️ Équilibré' },
]
const CUISINE_OPTIONS = [
  '🍝 Italienne', '🥢 Asiatique', '🥐 Française', '🌿 Méditerranéenne',
  '🌮 Mexicaine', '🍛 Indienne', '🍜 Japonaise', '🥙 Libanaise', '🫕 Mijotés',
]

const EMPTY_MEMBER = {
  name: '', emoji: '👨', age: 'adulte', restrictions: [],
  calories: '', hatedFoods: '', notes: '',
  ...DEFAULT_PREFS,
}
const EMPTY_RECURRING = { name: '', qty: '', category: '🥫 Épicerie' }

export default function Settings() {
  const {
    members, setMembers, weeklyBudget, setWeeklyBudget,
    currentUserId, selectCurrentUser,
    anthropicKey, setAnthropicKey,
    recurringItems, addRecurringItem, removeRecurringItem,
    addMemberToAllPresences,
  } = useStore()

  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_MEMBER)
  const [saved, setSaved] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [pendingPresenceMemberId, setPendingPresenceMemberId] = useState(null)
  const [addingRecurring, setAddingRecurring] = useState(false)
  const [recurringForm, setRecurringForm] = useState(EMPTY_RECURRING)

  const memberToDelete = members.find(m => m.id === confirmDeleteId)
  const pendingMember = members.find(m => m.id === pendingPresenceMemberId)
  const currentUser = members.find(m => m.id === currentUserId)

  const startEdit = (member) => {
    setEditingId(member.id)
    setForm({
      name: member.name, emoji: member.emoji, age: member.age,
      restrictions: [...(member.restrictions || [])],
      calories: member.calories || '', hatedFoods: member.hatedFoods || '', notes: member.notes || '',
      cravings: member.cravings || '',
      meatFreq: member.meatFreq || 'parfois',
      fishFreq: member.fishFreq || 'parfois',
      veggieLevel: member.veggieLevel || 'modéré',
      sweetLevel: member.sweetLevel || 'modéré',
      proteinLevel: member.proteinLevel || 'normal',
      portionSize: member.portionSize || 'normale',
      cuisines: [...(member.cuisines || [])],
      cookingMood: member.cookingMood || 'équilibré',
    })
  }

  const startAdd = () => { setEditingId('new'); setForm(EMPTY_MEMBER) }

  const saveForm = () => {
    if (!form.name.trim()) return
    if (editingId === 'new') {
      const newId = Date.now().toString()
      setMembers(prev => [...prev, { ...form, id: newId }])
      setPendingPresenceMemberId(newId)
    } else {
      setMembers(prev => prev.map(m => m.id === editingId ? { ...m, ...form } : m))
    }
    setEditingId(null)
    flash()
  }

  const executeDelete = () => {
    setMembers(prev => prev.filter(m => m.id !== confirmDeleteId))
    setConfirmDeleteId(null)
    flash()
  }

  const toggleRestriction = (r) => setForm(prev => ({
    ...prev,
    restrictions: prev.restrictions.includes(r)
      ? prev.restrictions.filter(x => x !== r)
      : [...prev.restrictions, r],
  }))

  const toggleCuisine = (c) => setForm(prev => ({
    ...prev,
    cuisines: prev.cuisines.includes(c)
      ? prev.cuisines.filter(x => x !== c)
      : [...prev.cuisines, c],
  }))

  const saveRecurring = () => {
    if (!recurringForm.name.trim()) return
    addRecurringItem(recurringForm)
    setRecurringForm(EMPTY_RECURRING)
    setAddingRecurring(false)
  }

  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-24">
      <h1 className="font-heading text-3xl font-bold text-green-900 mb-1">Paramètres ⚙️</h1>
      <p className="text-gray-500 text-sm mb-6">Famille, préférences et budget</p>

      {/* Je suis */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50 mb-5">
        <h2 className="font-heading font-bold text-green-800 mb-1">👤 Je suis…</h2>
        <p className="text-xs text-gray-400 mb-3">Votre profil — vous ajoute automatiquement à ce soir</p>
        <div className="flex gap-3 flex-wrap">
          {members.map(member => (
            <button key={member.id} type="button" onClick={() => selectCurrentUser(member.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all relative
                ${currentUserId === member.id ? 'bg-green-100 ring-2 ring-green-400 scale-105' : 'bg-green-50 hover:bg-green-100'}`}>
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-2xl shadow-sm">{member.emoji}</div>
              <span className="text-xs font-medium text-green-900">{member.name}</span>
              {currentUserId === member.id && <span className="absolute -top-1 -right-1 text-sm">⭐</span>}
            </button>
          ))}
        </div>
        {currentUser && (
          <p className="mt-3 text-sm text-green-700 bg-green-50 rounded-xl px-3 py-2">
            Bonjour {currentUser.emoji} <strong>{currentUser.name}</strong> !
          </p>
        )}
      </div>

      {/* Budget */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50 mb-5">
        <h2 className="font-heading font-bold text-green-800 mb-4">💰 Budget hebdomadaire</h2>
        <div className="flex items-center gap-4">
          <input type="range" min={50} max={500} step={10} value={weeklyBudget}
            onChange={e => setWeeklyBudget(Number(e.target.value))} className="flex-1 accent-green-500" />
          <span className="font-heading font-bold text-2xl text-green-600 w-20 text-right">{weeklyBudget}€</span>
        </div>
      </div>

      {/* Members */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50 mb-4">
        <h2 className="font-heading font-bold text-green-800 mb-4">👥 Membres & profils</h2>
        <div className="flex flex-col gap-3">
          {members.map(member => (
            <div key={member.id} className="flex items-center gap-3 p-3 bg-green-50 rounded-2xl">
              <span className="text-2xl">{member.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-green-900 flex items-center gap-1">
                  {member.name}
                  {currentUserId === member.id && <span className="text-xs">⭐</span>}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {member.age}
                  {member.restrictions?.length > 0 && ` · ${member.restrictions.join(', ')}`}
                  {member.cravings && ` · envies: ${member.cravings}`}
                  {member.cuisines?.length > 0 && ` · ${member.cuisines.slice(0, 2).join(', ')}`}
                </p>
              </div>
              <button onClick={() => startEdit(member)} className="text-green-600 hover:text-green-800 transition-colors p-1" type="button">✏️</button>
              <button onClick={() => setConfirmDeleteId(member.id)} className="text-gray-400 hover:text-red-400 transition-colors p-1" type="button">🗑️</button>
            </div>
          ))}
        </div>
        <button onClick={startAdd} type="button"
          className="w-full mt-4 py-3 rounded-2xl border-2 border-dashed border-green-300 text-green-600 font-medium hover:bg-green-50 transition-all">
          ➕ Ajouter un membre
        </button>
      </div>

      {/* Edit/Add form */}
      {editingId && (
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-100 mb-4">
          <h3 className="font-heading font-bold text-green-800 mb-5">
            {editingId === 'new' ? '➕ Nouveau membre' : `✏️ Profil de ${form.name || '…'}`}
          </h3>

          {/* Identité */}
          <SectionTitle>🪪 Identité</SectionTitle>
          <Field label="Prénom">
            <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="Prénom..." className={INPUT_CLS} />
          </Field>
          <Field label="Emoji">
            <div className="flex gap-2 flex-wrap">
              {EMOJIS.map(e => (
                <button key={e} type="button" onClick={() => setForm(p => ({ ...p, emoji: e }))}
                  className={`w-10 h-10 text-xl rounded-xl transition-all ${form.emoji === e ? 'bg-green-200 scale-110' : 'bg-green-50 hover:bg-green-100'}`}>
                  {e}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Âge">
            <div className="flex gap-2">
              {AGES.map(a => (
                <button key={a} type="button" onClick={() => setForm(p => ({ ...p, age: a }))}
                  className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${form.age === a ? 'bg-green-500 text-white' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}>
                  {a}
                </button>
              ))}
            </div>
          </Field>

          {/* Restrictions */}
          <SectionTitle>🚫 Restrictions</SectionTitle>
          <Field label="Régimes / allergies">
            <div className="flex gap-2 flex-wrap">
              {RESTRICTIONS_OPTIONS.map(r => (
                <button key={r} type="button" onClick={() => toggleRestriction(r)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${form.restrictions.includes(r) ? 'bg-red-500 text-white' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}>
                  {r}
                </button>
              ))}
            </div>
          </Field>
          <Field label="🔥 Aliments détestés">
            <input type="text" value={form.hatedFoods} onChange={e => setForm(p => ({ ...p, hatedFoods: e.target.value }))}
              placeholder="Ex: olives, betteraves, céleri..." className={INPUT_CLS} />
          </Field>

          {/* Préférences alimentaires — remplace le quiz */}
          <SectionTitle>🍽️ Préférences alimentaires</SectionTitle>
          <Field label="🥩 Fréquence viande">
            <ToggleRow options={FREQ_OPTIONS} value={form.meatFreq} onChange={v => setForm(p => ({ ...p, meatFreq: v }))} />
          </Field>
          <Field label="🐟 Fréquence poisson">
            <ToggleRow options={FREQ_OPTIONS} value={form.fishFreq} onChange={v => setForm(p => ({ ...p, fishFreq: v }))} />
          </Field>
          <Field label="🥦 Légumes / végétarien">
            <ToggleRow options={LEVEL_OPTIONS} value={form.veggieLevel} onChange={v => setForm(p => ({ ...p, veggieLevel: v }))} />
          </Field>
          <Field label="🍬 Sucré">
            <ToggleRow options={LEVEL_OPTIONS} value={form.sweetLevel} onChange={v => setForm(p => ({ ...p, sweetLevel: v }))} />
          </Field>
          <Field label="💪 Protéines">
            <ToggleRow options={PROTEIN_OPTIONS} value={form.proteinLevel} onChange={v => setForm(p => ({ ...p, proteinLevel: v }))} />
          </Field>
          <Field label="🍽️ Taille des portions">
            <ToggleRow options={PORTION_OPTIONS} value={form.portionSize} onChange={v => setForm(p => ({ ...p, portionSize: v }))} />
          </Field>

          <Field label="🌍 Cuisines préférées">
            <div className="flex gap-2 flex-wrap">
              {CUISINE_OPTIONS.map(c => (
                <button key={c} type="button" onClick={() => toggleCuisine(c)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${form.cuisines.includes(c) ? 'bg-green-500 text-white' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}>
                  {c}
                </button>
              ))}
            </div>
          </Field>

          <Field label="😋 Humeur culinaire du moment">
            <ToggleRow options={MOOD_OPTIONS} value={form.cookingMood} onChange={v => setForm(p => ({ ...p, cookingMood: v }))} wrap />
          </Field>

          <Field label="✨ Envies du moment">
            <input type="text" value={form.cravings} onChange={e => setForm(p => ({ ...p, cravings: e.target.value }))}
              placeholder="Ex: pasta, curry, trucs légers, soupe..." className={INPUT_CLS} />
            <p className="text-xs text-gray-400 mt-1">Ces envies sont transmises à l'IA pour personnaliser le plan repas.</p>
          </Field>

          {/* Santé */}
          <SectionTitle>💊 Santé</SectionTitle>
          <Field label="💪 Besoin calorique journalier" hint="optionnel">
            <div className="flex items-center gap-3 mb-2">
              <input type="number" value={form.calories} onChange={e => setForm(p => ({ ...p, calories: e.target.value }))}
                placeholder="Ex: 2000" min={500} max={5000} className={`${INPUT_CLS} flex-1`} />
              <span className="text-sm text-gray-500 flex-shrink-0">kcal/jour</span>
            </div>
            <InlineCalorieCalculator
              onUse={(kcal) => setForm(p => ({ ...p, calories: kcal }))}
            />
          </Field>
          <Field label="📝 Notes libres">
            <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
              placeholder="Toute info utile pour l'IA..." rows={2}
              className={`${INPUT_CLS} resize-none`} />
          </Field>

          <div className="flex gap-3 mt-4">
            <button onClick={() => setEditingId(null)} type="button"
              className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-600 font-medium hover:bg-gray-200 transition-all">
              Annuler
            </button>
            <button onClick={saveForm} type="button"
              className="flex-1 py-3 rounded-2xl bg-green-500 text-white font-medium hover:bg-green-600 transition-all shadow-sm">
              💾 Sauvegarder
            </button>
          </div>
        </div>
      )}

      {/* Recurring */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50 mb-5">
        <h2 className="font-heading font-bold text-green-800 mb-1">⭐ Articles récurrents</h2>
        <p className="text-xs text-gray-400 mb-3">Ajoutés d'un clic à chaque liste de courses</p>
        {recurringItems.length > 0 && (
          <div className="flex flex-col gap-2 mb-3">
            {recurringItems.map(item => (
              <div key={item.id} className="flex items-center gap-3 p-2 bg-green-50 rounded-xl">
                <span className="text-sm flex-1 text-green-900 font-medium">{item.name}</span>
                {item.qty && <span className="text-xs text-gray-400">× {item.qty}</span>}
                <span className="text-xs text-gray-400">{item.category.split(' ')[0]}</span>
                <button onClick={() => removeRecurringItem(item.id)} type="button"
                  className="text-gray-400 hover:text-red-400 transition-colors text-sm">✕</button>
              </div>
            ))}
          </div>
        )}
        {addingRecurring ? (
          <div className="flex flex-col gap-2">
            <input type="text" value={recurringForm.name} onChange={e => setRecurringForm(p => ({ ...p, name: e.target.value }))}
              placeholder="Nom..." className={INPUT_CLS} autoFocus />
            <input type="text" value={recurringForm.qty} onChange={e => setRecurringForm(p => ({ ...p, qty: e.target.value }))}
              placeholder="Quantité (ex: 1L, 6)" className={INPUT_CLS} />
            <select value={recurringForm.category} onChange={e => setRecurringForm(p => ({ ...p, category: e.target.value }))}
              className={INPUT_CLS}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="flex gap-2">
              <button onClick={() => setAddingRecurring(false)} type="button"
                className="flex-1 py-2 rounded-xl bg-gray-100 text-gray-600 text-sm font-medium">Annuler</button>
              <button onClick={saveRecurring} type="button"
                className="flex-1 py-2 rounded-xl bg-green-500 text-white text-sm font-medium">➕ Ajouter</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setAddingRecurring(true)} type="button"
            className="w-full py-2 rounded-2xl border border-dashed border-green-300 text-green-600 text-sm font-medium hover:bg-green-50 transition-all">
            ➕ Ajouter un article récurrent
          </button>
        )}
      </div>

      {/* API Key */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50">
        <h2 className="font-heading font-bold text-green-800 mb-1">🔑 Clé API Anthropic</h2>
        <p className="text-xs text-gray-400 mb-3">Nécessaire pour générer les plans repas avec l'IA</p>
        <div className="flex gap-2">
          <input type={showKey ? 'text' : 'password'} value={anthropicKey}
            onChange={e => setAnthropicKey(e.target.value)} placeholder="sk-ant-..."
            className="flex-1 px-4 py-3 rounded-2xl border border-green-100 bg-green-50 text-sm focus:outline-none focus:ring-2 focus:ring-green-300 font-mono" />
          <button type="button" onClick={() => setShowKey(p => !p)}
            className="px-3 py-2 rounded-2xl bg-green-50 hover:bg-green-100 transition-all">
            {showKey ? '🙈' : '👁️'}
          </button>
        </div>
        {anthropicKey
          ? <p className="mt-2 text-xs text-green-600">✅ Clé configurée</p>
          : <p className="mt-2 text-xs text-gray-400">⚠️ Stockée localement. Usage dev/local uniquement.</p>}
      </div>

      {/* Modals */}
      <Modal open={!!confirmDeleteId} onClose={() => setConfirmDeleteId(null)} title="🗑️ Supprimer ?">
        <p className="text-sm text-gray-600 mb-5">
          Supprimer <strong>{memberToDelete?.emoji} {memberToDelete?.name}</strong> ? Toutes ses préférences seront perdues.
        </p>
        <div className="flex gap-3">
          <button onClick={() => setConfirmDeleteId(null)} type="button"
            className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-600 font-medium">Annuler</button>
          <button onClick={executeDelete} type="button"
            className="flex-1 py-3 rounded-2xl bg-red-500 text-white font-heading font-bold">🗑️ Supprimer</button>
        </div>
      </Modal>

      <Modal open={!!pendingPresenceMemberId} onClose={() => setPendingPresenceMemberId(null)}
        title={`👥 Ajouter aux présences ?`}>
        <p className="text-sm text-gray-600 mb-5">
          Ajouter <strong>{pendingMember?.emoji} {pendingMember?.name}</strong> à toutes les présences de la semaine ?
        </p>
        <div className="flex gap-3">
          <button onClick={() => setPendingPresenceMemberId(null)} type="button"
            className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-600 font-medium">Non merci</button>
          <button onClick={() => { addMemberToAllPresences(pendingPresenceMemberId); setPendingPresenceMemberId(null); flash() }}
            type="button" className="flex-1 py-3 rounded-2xl bg-green-500 text-white font-heading font-bold">✅ Oui</button>
        </div>
      </Modal>

      {saved && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-2xl shadow-lg font-medium z-50">
          ✅ Sauvegardé !
        </div>
      )}
    </div>
  )
}

const INPUT_CLS = 'w-full px-4 py-3 rounded-2xl border border-green-100 bg-green-50 text-green-900 focus:outline-none focus:ring-2 focus:ring-green-300 text-sm'

function SectionTitle({ children }) {
  return <p className="text-xs font-bold text-green-600 uppercase tracking-wider mt-5 mb-3">{children}</p>
}

function Field({ label, hint, children }) {
  return (
    <div className="mb-4">
      <label className="text-sm font-medium text-gray-600 mb-1.5 block">
        {label}{hint && <span className="text-gray-400 font-normal ml-1">({hint})</span>}
      </label>
      {children}
    </div>
  )
}

// ── Inline Calorie Calculator (inside member edit form) ───────────────────────

const ACTIVITY_LEVELS = [
  { value: 'sédentaire', label: '🛋️ Sédentaire', desc: 'Peu ou pas d\'exercice' },
  { value: 'légère', label: '🚶 Légère', desc: '1-3 fois/semaine' },
  { value: 'modérée', label: '🏃 Modérée', desc: '3-5 fois/semaine' },
  { value: 'active', label: '🏋️ Active', desc: '6-7 fois/semaine' },
  { value: 'très active', label: '⚡ Très active', desc: 'Travail physique + sport' },
]

const GOALS = [
  { value: 'perte', label: '🔻 Perte de poids', adj: -500, desc: '-500 kcal/jour' },
  { value: 'maintien', label: '⚖️ Maintien', adj: 0, desc: 'Stabiliser' },
  { value: 'masse', label: '📈 Prise de masse', adj: 300, desc: '+300 kcal/jour' },
]

function calcBMR({ gender, age, height, weight }) {
  const base = 10 * +weight + 6.25 * +height - 5 * +age
  return gender === 'femme' ? base - 161 : base + 5
}

function InlineCalorieCalculator({ onUse }) {
  const [open, setOpen] = useState(false)
  const [c, setC] = useState({ gender: 'homme', age: '', height: '', weight: '', activity: 'modérée', goal: 'maintien' })
  const [result, setResult] = useState(null)
  const [used, setUsed] = useState(false)

  const set = (k, v) => { setC(p => ({ ...p, [k]: v })); setResult(null); setUsed(false) }

  const handleCalc = () => {
    if (!c.age || !c.height || !c.weight) return
    const bmr = Math.round(calcBMR(c))
    const factors = { sédentaire: 1.2, légère: 1.375, modérée: 1.55, active: 1.725, 'très active': 1.9 }
    const tdee = Math.round(bmr * (factors[c.activity] || 1.55))
    const goalAdj = GOALS.find(g => g.value === c.goal)?.adj || 0
    setResult({ bmr, tdee, target: tdee + goalAdj })
  }

  const handleUse = () => {
    if (!result) return
    onUse(result.target.toString())
    setUsed(true)
    setTimeout(() => { setUsed(false); setOpen(false) }, 1200)
  }

  return (
    <div className="mt-1">
      <button type="button" onClick={() => { setOpen(p => !p); setResult(null) }}
        className="flex items-center gap-1.5 text-xs font-medium text-green-600 hover:text-green-800 transition-colors">
        <span className={`transition-transform duration-200 ${open ? 'rotate-90' : ''}`}>▶</span>
        {open ? 'Fermer le calculateur' : '🔢 Calculer mes besoins caloriques'}
      </button>

      {open && (
        <div className="mt-3 bg-green-50 rounded-2xl p-4 border border-green-100">
          {/* Genre */}
          <div className="flex gap-2 mb-3">
            {[{ v: 'homme', l: '♂️ Homme' }, { v: 'femme', l: '♀️ Femme' }].map(g => (
              <button key={g.v} type="button" onClick={() => set('gender', g.v)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all
                  ${c.gender === g.v ? 'bg-green-500 text-white shadow-sm' : 'bg-white text-green-700 hover:bg-green-100 border border-green-100'}`}>
                {g.l}
              </button>
            ))}
          </div>

          {/* Mesures */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[
              { key: 'age', label: 'Âge', unit: 'ans' },
              { key: 'height', label: 'Taille', unit: 'cm' },
              { key: 'weight', label: 'Poids', unit: 'kg' },
            ].map(f => (
              <div key={f.key}>
                <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">{f.label}</label>
                <div className="relative">
                  <input type="number" value={c[f.key]} onChange={e => set(f.key, e.target.value)}
                    placeholder="—"
                    className="w-full px-2 py-2 pr-6 rounded-xl border border-green-200 bg-white text-green-900 text-sm text-center focus:outline-none focus:ring-2 focus:ring-green-300" />
                  <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[9px] text-gray-400 leading-none">{f.unit}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Activité */}
          <div className="mb-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Activité physique</p>
            <div className="flex flex-col gap-1">
              {ACTIVITY_LEVELS.map(a => (
                <button key={a.value} type="button" onClick={() => set('activity', a.value)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all text-left
                    ${c.activity === a.value ? 'bg-green-500 text-white' : 'bg-white text-green-800 hover:bg-green-100 border border-green-100'}`}>
                  <span className="font-semibold">{a.label}</span>
                  <span className={`${c.activity === a.value ? 'text-green-100' : 'text-gray-400'}`}>{a.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Objectif */}
          <div className="mb-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Objectif</p>
            <div className="flex gap-1.5">
              {GOALS.map(g => (
                <button key={g.value} type="button" onClick={() => set('goal', g.value)}
                  className={`flex-1 px-2 py-2 rounded-xl text-xs font-medium transition-all text-center
                    ${c.goal === g.value ? 'bg-green-500 text-white shadow-sm' : 'bg-white text-green-700 hover:bg-green-100 border border-green-100'}`}>
                  <div>{g.label}</div>
                  <div className={`text-[9px] mt-0.5 ${c.goal === g.value ? 'text-green-100' : 'text-gray-400'}`}>{g.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleCalc} type="button"
            disabled={!c.age || !c.height || !c.weight}
            className="w-full py-2.5 rounded-xl bg-green-600 text-white text-sm font-heading font-bold hover:bg-green-700 transition-all shadow-sm disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed">
            🔢 Calculer
          </button>

          {result && (
            <div className="mt-3">
              <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                <div className="bg-white rounded-xl p-2.5 shadow-sm border border-green-100">
                  <p className="text-[10px] text-gray-400">🔥 Métabolisme</p>
                  <p className="font-heading font-bold text-green-900 text-base">{result.bmr.toLocaleString()}</p>
                  <p className="text-[9px] text-gray-400">kcal base</p>
                </div>
                <div className="bg-white rounded-xl p-2.5 shadow-sm border border-green-100">
                  <p className="text-[10px] text-gray-400">⚡ Dépense</p>
                  <p className="font-heading font-bold text-green-900 text-base">{result.tdee.toLocaleString()}</p>
                  <p className="text-[9px] text-gray-400">kcal/jour</p>
                </div>
                <div className="bg-green-500 rounded-xl p-2.5 shadow-sm">
                  <p className="text-[10px] text-green-100">🎯 Objectif</p>
                  <p className="font-heading font-bold text-white text-base">{result.target.toLocaleString()}</p>
                  <p className="text-[9px] text-green-100">kcal/jour</p>
                </div>
              </div>
              <p className="text-[10px] text-gray-400 text-center mb-2">Formule Mifflin-St Jeor — valeur indicative</p>
              <button onClick={handleUse} type="button"
                className={`w-full py-2.5 rounded-xl font-heading font-bold text-sm transition-all
                  ${used ? 'bg-green-200 text-green-800' : 'bg-green-800 text-white hover:bg-green-900 shadow-sm'}`}>
                {used ? `✅ ${result.target.toLocaleString()} kcal utilisé !` : `↑ Utiliser ${result.target.toLocaleString()} kcal/jour`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ToggleRow({ options, value, onChange, wrap }) {
  return (
    <div className={`flex gap-1.5 ${wrap ? 'flex-wrap' : 'overflow-x-auto'}`}>
      {options.map(opt => (
        <button key={opt.value} type="button" onClick={() => onChange(opt.value)}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap flex-shrink-0 transition-all
            ${value === opt.value ? 'bg-green-500 text-white shadow-sm' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}>
          {opt.label}
        </button>
      ))}
    </div>
  )
}
