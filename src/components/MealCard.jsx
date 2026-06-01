export default function MealCard({ period, meal, onEdit }) {
  const icon = period === 'midi' ? '🌞' : '🌙'
  const label = period === 'midi' ? 'Midi' : 'Soir'

  return (
    <div
      onClick={onEdit}
      className={`
        bg-white rounded-2xl px-4 py-3 shadow-sm border transition-all duration-200 group
        ${onEdit ? 'cursor-pointer border-green-50 hover:border-green-200 hover:shadow-md' : 'border-green-50'}
      `}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="text-base">{icon}</span>
        <span className="text-xs font-semibold text-green-600 uppercase tracking-wide">{label}</span>
        {onEdit && (
          <span className="ml-auto text-xs text-gray-200 group-hover:text-green-400 transition-colors">✏️</span>
        )}
      </div>
      {meal ? (
        <p className="text-sm font-medium text-gray-800">{meal}</p>
      ) : (
        <p className="text-sm text-gray-300 italic">{onEdit ? 'Tap pour ajouter...' : 'Pas encore planifié'}</p>
      )}
    </div>
  )
}
