export default function ToggleButton({ options, value, onChange }) {
  return (
    <div className="flex gap-1">
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          type="button"
          className={`
            px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200
            ${value === opt.value
              ? 'bg-green-500 text-white shadow-sm'
              : 'bg-green-50 text-green-700 hover:bg-green-100'
            }
          `}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
