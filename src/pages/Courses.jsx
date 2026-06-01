import { useState } from 'react'
import { useStore } from '../store'
import ShoppingItem from '../components/ShoppingItem'
import Modal from '../components/Modal'
import BudgetBadge from '../components/BudgetBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import { generateShoppingList } from '../lib/anthropic'

const CATEGORIES = [
  '🥦 Légumes', '🍎 Fruits', '🥩 Viandes & Poissons', '🥛 Produits frais',
  '🧀 Fromages', '🥚 Œufs', '🥖 Boulangerie', '🥫 Épicerie', '🧃 Boissons', '🧴 Hygiène & Autres',
]

export default function Courses() {
  const {
    shoppingList, setShoppingList, manualItems, addManualItem,
    toggleShoppingItem, updateShoppingItem, checkAllItems, removeShoppingItem,
    weeklyBudget, members, presences, mealPlan, anthropicKey,
    recurringItems, addRecurringToList,
  } = useStore()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [newItem, setNewItem] = useState({ name: '', qty: '', category: '🥫 Épicerie' })
  const [shareState, setShareState] = useState(null)
  const [recurringAdded, setRecurringAdded] = useState(false)

  const allItems = [
    ...shoppingList.map(i => ({ ...i, _isManual: false })),
    ...manualItems.map(i => ({ ...i, _isManual: true })),
  ]
  const remaining = allItems.filter(i => !i.checked).length
  const total = allItems.length
  const allChecked = total > 0 && remaining === 0
  const estimatedTotal = allItems
    .filter(i => !i.checked && i.estimatedPrice > 0)
    .reduce((s, i) => s + i.estimatedPrice, 0)

  const handleGenerate = async () => {
    if (!Object.keys(mealPlan).length) {
      setError('Générez d\'abord un plan repas dans l\'onglet 🍽️ Plan.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const items = await generateShoppingList({ mealPlan, members, presences, weeklyBudget, apiKey: anthropicKey })
      setShoppingList(items)
    } catch (e) {
      setError(e.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const handleAddRecurring = () => {
    const added = addRecurringToList()
    if (added > 0) {
      setRecurringAdded(true)
      setTimeout(() => setRecurringAdded(false), 2000)
    }
  }

  const handleAddManual = () => {
    if (!newItem.name.trim()) return
    addManualItem({ name: newItem.name, qty: newItem.qty, category: newItem.category })
    setNewItem({ name: '', qty: '', category: '🥫 Épicerie' })
    setModalOpen(false)
  }

  const handleShare = async () => {
    const lines = CATEGORIES.flatMap(cat => {
      const items = allItems.filter(i => i.category === cat)
      if (!items.length) return []
      return [`\n${cat}`, ...items.map(i => `  ${i.checked ? '✓' : '☐'} ${i.name}${i.qty ? ' × ' + i.qty : ''}${i.estimatedPrice ? ` (~${i.estimatedPrice.toFixed(2)}€)` : ''}`)]
    })
    const text = `🛒 Liste de courses FamilyMeal\n${lines.join('\n')}\n\nTotal estimé : ~${estimatedTotal.toFixed(2)}€ / ${weeklyBudget}€`

    if (navigator.share) {
      try {
        setShareState('sharing')
        await navigator.share({ title: '🛒 Liste de courses', text })
        setShareState('done')
        setTimeout(() => setShareState(null), 2000)
      } catch { setShareState(null) }
    } else {
      await navigator.clipboard.writeText(text)
      setShareState('done')
      setTimeout(() => setShareState(null), 2000)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-24">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-green-900 mb-1">Courses 🛒</h1>
          <p className="text-sm text-gray-500">
            {total === 0 ? 'Aucun article' : allChecked
              ? '✅ Tout est dans le panier !'
              : `🎉 ${remaining} restant${remaining > 1 ? 's' : ''}`}
          </p>
        </div>
        {total > 0 && (
          <button onClick={handleShare} type="button"
            className="px-3 py-2 rounded-xl bg-green-50 text-green-700 text-sm font-medium hover:bg-green-100 transition-all">
            {shareState === 'done' ? '✅ Partagé !' : '📤 Partager'}
          </button>
        )}
      </div>

      <div className="mb-4">
        <BudgetBadge budget={weeklyBudget} estimated={estimatedTotal > 0 ? estimatedTotal : undefined} />
      </div>

      {loading && <LoadingSpinner message="🛒 L'IA prépare votre liste..." />}
      {error && <div className="bg-red-50 text-red-700 rounded-2xl p-4 mb-4 text-sm">❌ {error}</div>}

      {!loading && total > 0 && (
        <div className="flex gap-2 mb-4">
          <button onClick={() => checkAllItems(true)} type="button"
            className="flex-1 py-2 rounded-xl bg-green-50 text-green-700 text-sm font-medium hover:bg-green-100 transition-all">
            ✅ Tout cocher
          </button>
          <button onClick={() => checkAllItems(false)} type="button"
            className="flex-1 py-2 rounded-xl bg-gray-50 text-gray-600 text-sm font-medium hover:bg-gray-100 transition-all">
            ☐ Tout décocher
          </button>
        </div>
      )}

      {/* Recurring items shortcut */}
      {recurringItems.length > 0 && (
        <button onClick={handleAddRecurring} type="button"
          className={`w-full mb-4 py-3 rounded-2xl text-sm font-medium transition-all border
            ${recurringAdded
              ? 'bg-green-100 text-green-700 border-green-200'
              : 'bg-white border-green-200 text-green-700 hover:bg-green-50'
            }`}>
          {recurringAdded ? '✅ Articles récurrents ajoutés !' : `⭐ Ajouter mes ${recurringItems.length} articles récurrents`}
        </button>
      )}

      {!loading && (
        <>
          {total === 0 ? (
            <div className="text-center py-10">
              <p className="text-5xl mb-3">🛒</p>
              <p className="text-gray-500 mb-5">Votre liste est vide.</p>
              <button onClick={handleGenerate} type="button"
                className="px-8 py-4 rounded-3xl bg-green-500 text-white font-heading font-bold text-lg hover:bg-green-600 transition-all shadow-sm">
                ✨ Générer depuis le plan
              </button>
            </div>
          ) : (
            <>
              {CATEGORIES.map(cat => {
                const catItems = allItems.filter(i => i.category === cat)
                if (!catItems.length) return null
                return (
                  <div key={cat} className="mb-5">
                    <h3 className="font-heading font-semibold text-green-800 text-sm mb-2 px-1">{cat}</h3>
                    <div className="flex flex-col gap-2">
                      {catItems.map(item => (
                        <ShoppingItem key={item.id} item={item}
                          isManual={item._isManual}
                          onToggle={toggleShoppingItem}
                          onDelete={removeShoppingItem}
                          onUpdate={updateShoppingItem} />
                      ))}
                    </div>
                  </div>
                )
              })}

              {/* Uncategorized */}
              {(() => {
                const extra = allItems.filter(i => !CATEGORIES.includes(i.category))
                if (!extra.length) return null
                return (
                  <div className="mb-5">
                    <h3 className="font-heading font-semibold text-green-800 text-sm mb-2 px-1">📦 Autres</h3>
                    <div className="flex flex-col gap-2">
                      {extra.map(item => (
                        <ShoppingItem key={item.id} item={item}
                          isManual={item._isManual}
                          onToggle={toggleShoppingItem}
                          onDelete={removeShoppingItem}
                          onUpdate={updateShoppingItem} />
                      ))}
                    </div>
                  </div>
                )
              })()}

              <button onClick={handleGenerate} type="button"
                className="w-full mb-4 py-3 rounded-2xl bg-white border-2 border-green-200 text-green-700 font-medium hover:bg-green-50 transition-all text-sm">
                🔄 Regénérer la liste
              </button>
            </>
          )}

          <button onClick={() => setModalOpen(true)} type="button"
            className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-green-500 text-white text-2xl shadow-lg hover:bg-green-600 transition-all flex items-center justify-center hover:scale-110">
            ➕
          </button>
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="➕ Ajouter un article">
        <div className="flex flex-col gap-3">
          <input type="text" value={newItem.name}
            onChange={e => setNewItem(p => ({ ...p, name: e.target.value }))}
            placeholder="Nom de l'article..." autoFocus
            onKeyDown={e => e.key === 'Enter' && handleAddManual()}
            className="w-full px-4 py-3 rounded-2xl border border-green-100 bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-300 text-sm" />
          <input type="text" value={newItem.qty}
            onChange={e => setNewItem(p => ({ ...p, qty: e.target.value }))}
            placeholder="Quantité (ex: 2, 500g...)"
            className="w-full px-4 py-3 rounded-2xl border border-green-100 bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-300 text-sm" />
          <select value={newItem.category}
            onChange={e => setNewItem(p => ({ ...p, category: e.target.value }))}
            className="w-full px-4 py-3 rounded-2xl border border-green-100 bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-300 text-sm">
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={handleAddManual} type="button"
            className="w-full py-3 rounded-2xl bg-green-500 text-white font-heading font-bold hover:bg-green-600 transition-all">
            ➕ Ajouter
          </button>
        </div>
      </Modal>
    </div>
  )
}
