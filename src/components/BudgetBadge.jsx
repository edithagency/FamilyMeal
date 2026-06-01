export default function BudgetBadge({ budget, estimated }) {
  const pct = estimated ? Math.min((estimated / budget) * 100, 100) : 0
  const over = estimated > budget

  return (
    <div className="bg-green-50 rounded-2xl px-4 py-3 flex items-center gap-3">
      <span className="text-2xl">💰</span>
      <div className="flex-1">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-green-800">Budget semaine</span>
          <div className="flex items-center gap-2">
            {estimated > 0 && (
              <span className={`text-xs font-medium ${over ? 'text-red-500' : 'text-green-500'}`}>
                ~{estimated.toFixed(0)}€
              </span>
            )}
            <span className="text-sm font-bold text-green-600">{budget}€</span>
          </div>
        </div>
        <div className="h-2 bg-green-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${over ? 'bg-red-400' : 'bg-green-400'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        {estimated > 0 && (
          <p className={`text-xs mt-1 ${over ? 'text-red-500' : 'text-green-500'}`}>
            {over
              ? `⚠️ Dépassement estimé de ${(estimated - budget).toFixed(0)}€`
              : `✅ Reste estimé : ${(budget - estimated).toFixed(0)}€`
            }
          </p>
        )}
      </div>
    </div>
  )
}
