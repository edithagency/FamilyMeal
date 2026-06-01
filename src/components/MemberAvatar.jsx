export default function MemberAvatar({ member, active = true, onClick, size = 'md', isCurrentUser = false }) {
  const sizes = {
    sm: 'w-10 h-10 text-lg',
    md: 'w-14 h-14 text-2xl',
    lg: 'w-16 h-16 text-3xl',
  }

  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 group transition-all duration-200 ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
      type="button"
    >
      <div className="relative">
        <div className={`
          ${sizes[size]} rounded-2xl flex items-center justify-center
          transition-all duration-200 border-2
          ${active ? 'bg-green-100 border-green-400 shadow-sm' : 'bg-gray-100 border-gray-200 opacity-50'}
          ${onClick ? 'group-hover:scale-110' : ''}
        `}>
          <span>{member.emoji}</span>
        </div>
        {isCurrentUser && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center shadow-sm">
            <span className="text-white text-[8px] font-bold leading-none">★</span>
          </div>
        )}
      </div>
      <span className={`text-xs font-medium transition-colors duration-200 ${active ? 'text-green-800' : 'text-gray-400'}`}>
        {isCurrentUser ? <span className="font-bold">{member.name}</span> : member.name}
      </span>
    </button>
  )
}
