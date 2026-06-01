import { useState } from 'react'

export default function ShoppingItem({ item, onToggle, onDelete, isManual, onUpdate }) {
  const [editingQty, setEditingQty] = useState(false)
  const [qtyInput, setQtyInput] = useState(item.qty || '')

  const saveQty = () => {
    onUpdate?.(item.id, { qty: qtyInput }, isManual)
    setEditingQty(false)
  }

  return (
    <div className={`
      flex items-center gap-3 px-4 py-3 bg-white shadow-sm
      border border-green-50 rounded-xl transition-all duration-200
      ${item.checked ? 'opacity-50' : ''}
    `}>
      <button
        onClick={() => onToggle(item.id, isManual)}
        type="button"
        className={`
          w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0
          transition-all duration-200
          ${item.checked ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-green-400'}
        `}
      >
        {item.checked && <span className="text-white text-xs font-bold">✓</span>}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className={`text-sm font-medium transition-all duration-200 ${item.checked ? 'line-through text-gray-400' : 'text-gray-800'}`}>
            {item.name}
          </span>

          {/* Editable quantity */}
          {editingQty ? (
            <input
              autoFocus
              value={qtyInput}
              onChange={e => setQtyInput(e.target.value)}
              onBlur={saveQty}
              onKeyDown={e => { if (e.key === 'Enter') saveQty(); if (e.key === 'Escape') setEditingQty(false) }}
              className="w-16 text-xs text-center bg-green-50 rounded-lg px-1.5 py-0.5 border border-green-300 outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => { setQtyInput(item.qty || ''); setEditingQty(true) }}
              className={`text-xs transition-colors hover:text-green-500 ${item.qty ? 'text-gray-400' : 'text-gray-200 hover:text-green-400'}`}
            >
              {item.qty ? `× ${item.qty}` : '+ qté'}
            </button>
          )}

          {isManual && (
            <span className="text-[10px] text-amber-500 bg-amber-50 px-1.5 py-0.5 rounded-full">✏️</span>
          )}
        </div>
      </div>

      {item.estimatedPrice > 0 && (
        <span className="text-xs text-gray-400 flex-shrink-0">~{item.estimatedPrice.toFixed(2)}€</span>
      )}

      <button
        onClick={() => onDelete(item.id, isManual)}
        type="button"
        className="text-gray-300 hover:text-red-400 transition-colors duration-200 text-base leading-none flex-shrink-0 ml-1"
      >
        ✕
      </button>
    </div>
  )
}
