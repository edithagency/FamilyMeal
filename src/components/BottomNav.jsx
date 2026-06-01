import { NavLink } from 'react-router-dom'
import { useStore } from '../store'

const LINKS = [
  { to: '/', label: 'Home', emoji: '🏠' },
  { to: '/presences', label: 'Présences', emoji: '👥' },
  { to: '/plan', label: 'Plan', emoji: '🍽️' },
  { to: '/courses', label: 'Courses', emoji: '🛒' },
  { to: '/notifs', label: 'Alertes', emoji: '🔔' },
  { to: '/settings', label: 'Réglages', emoji: '⚙️' },
]

export default function BottomNav() {
  const { unreadCount } = useStore()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-green-100 z-40">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {LINKS.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) => `
              flex flex-col items-center justify-center gap-0.5 flex-1 h-full relative
              transition-all duration-200
              ${isActive ? 'text-green-600' : 'text-gray-400 hover:text-green-400'}
            `}
          >
            {({ isActive }) => (
              <>
                <span className={`text-[18px] leading-none transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}>
                  {link.emoji}
                </span>
                <span className="text-[9px] font-medium leading-none">{link.label}</span>
                {link.to === '/notifs' && unreadCount > 0 && (
                  <span className="absolute top-2 right-[calc(50%-14px)] w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
