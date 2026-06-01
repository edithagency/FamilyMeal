import MemberAvatar from './MemberAvatar'

const DAY_LABELS = {
  lundi: 'Lundi', mardi: 'Mardi', mercredi: 'Mercredi',
  jeudi: 'Jeudi', vendredi: 'Vendredi', samedi: 'Samedi', dimanche: 'Dimanche',
}

export default function DayPresenceRow({ day, members, present, onToggle, currentUserId }) {
  const validPresent = present.filter(id => members.some(m => m.id === id))

  return (
    <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-green-50">
      <div className="flex items-center justify-between mb-3">
        <span className="font-heading font-bold text-green-900">{DAY_LABELS[day] || day}</span>
        <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
          {validPresent.length} 👥
        </span>
      </div>
      <div className="flex gap-3 flex-wrap">
        {members.map(member => (
          <MemberAvatar
            key={member.id}
            member={member}
            active={validPresent.includes(member.id)}
            onClick={() => onToggle(day, member.id)}
            size="sm"
            isCurrentUser={member.id === currentUserId}
          />
        ))}
      </div>
    </div>
  )
}
