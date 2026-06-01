import { useState } from 'react'
import { useStore } from '../store'
import DayPresenceRow from '../components/DayPresenceRow'
import MemberAvatar from '../components/MemberAvatar'

const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
const GUEST_EMOJIS = ['👨', '👩', '👦', '👧', '👴', '👵']

export default function Presences() {
  const {
    members, presences, togglePresence, validPresence,
    tonightGuests, addGuest, removeGuest, clearGuests,
    currentUserId,
  } = useStore()

  const [toast, setToast] = useState(false)
  const [showGuestForm, setShowGuestForm] = useState(false)
  const [guestForm, setGuestForm] = useState({ name: '', emoji: '🧑' })

  const validCeSoir = validPresence('ce_soir')
  const totalTonight = validCeSoir.length + tonightGuests.length

  const handleConfirm = () => {
    setToast(true)
    setTimeout(() => setToast(false), 2500)
  }

  const handleAddGuest = () => {
    if (!guestForm.name.trim()) return
    addGuest(guestForm)
    setGuestForm({ name: '', emoji: '🧑' })
    setShowGuestForm(false)
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-24">
      <h1 className="font-heading text-3xl font-bold text-green-900 mb-1">Qui est là ? 👋</h1>
      <p className="text-gray-500 text-sm mb-6">Cochez qui mange cette semaine</p>

      {/* Ce soir */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50 mb-5">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-heading font-bold text-green-800">⚡ Ce soir</h2>
          <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">{totalTonight} 👥</span>
        </div>

        <div className="flex gap-4 flex-wrap mb-3">
          {members.map(member => (
            <MemberAvatar key={member.id} member={member}
              active={validCeSoir.includes(member.id)}
              onClick={() => togglePresence('ce_soir', member.id)}
              size="md"
              isCurrentUser={member.id === currentUserId}
            />
          ))}
        </div>

        {/* Tonight guests */}
        {tonightGuests.length > 0 && (
          <div className="pt-3 border-t border-green-50">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-amber-600">🧑 Invités ce soir</p>
              <button onClick={clearGuests} type="button"
                className="text-xs text-gray-400 hover:text-red-400 transition-colors">
                Tout effacer
              </button>
            </div>
            <div className="flex gap-3 flex-wrap">
              {tonightGuests.map(guest => (
                <div key={guest.id} className="flex flex-col items-center gap-1 relative">
                  <div className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-2xl">
                    {guest.emoji}
                  </div>
                  <span className="text-xs font-medium text-amber-700">{guest.name}</span>
                  <button onClick={() => removeGuest(guest.id)} type="button"
                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-400 text-white text-xs flex items-center justify-center hover:bg-red-500">
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add guest form */}
        {showGuestForm ? (
          <div className="mt-3 pt-3 border-t border-green-50">
            <div className="flex gap-2 mb-2">
              <input type="text" value={guestForm.name}
                onChange={e => setGuestForm(p => ({ ...p, name: e.target.value }))}
                placeholder="Prénom de l'invité..."
                className="flex-1 px-3 py-2 rounded-xl border border-green-100 bg-green-50 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
                autoFocus onKeyDown={e => e.key === 'Enter' && handleAddGuest()} />
            </div>
            <div className="flex gap-1 mb-3 flex-wrap">
              {GUEST_EMOJIS.map(e => (
                <button key={e} type="button" onClick={() => setGuestForm(p => ({ ...p, emoji: e }))}
                  className={`w-9 h-9 rounded-xl text-lg transition-all ${guestForm.emoji === e ? 'bg-amber-200 scale-110' : 'bg-green-50 hover:bg-green-100'}`}>
                  {e}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowGuestForm(false)} type="button"
                className="flex-1 py-2 rounded-xl bg-gray-100 text-gray-600 text-sm font-medium hover:bg-gray-200 transition-all">
                Annuler
              </button>
              <button onClick={handleAddGuest} type="button"
                className="flex-1 py-2 rounded-xl bg-amber-400 text-white text-sm font-medium hover:bg-amber-500 transition-all">
                ➕ Ajouter
              </button>
            </div>
          </div>
        ) : (
          <button onClick={() => setShowGuestForm(true)} type="button"
            className="w-full mt-3 py-2 rounded-2xl border border-dashed border-amber-300 text-amber-600 text-sm font-medium hover:bg-amber-50 transition-all">
            🧑 Ajouter un invité ce soir
          </button>
        )}
      </div>

      {/* Semaine */}
      <h2 className="font-heading font-bold text-green-800 mb-3">📅 Cette semaine</h2>
      <div className="flex flex-col gap-3 mb-6">
        {DAYS.map(day => (
          <DayPresenceRow key={day} day={day} members={members}
            present={presences[day] || []} onToggle={togglePresence}
            currentUserId={currentUserId} />
        ))}
      </div>

      <button onClick={handleConfirm} type="button"
        className={`w-full py-4 rounded-3xl font-heading font-bold text-lg shadow-sm transition-all duration-200
          ${toast ? 'bg-green-400 text-white scale-95' : 'bg-green-500 text-white hover:bg-green-600'}`}>
        {toast ? '✅ Présences enregistrées !' : '✅ Confirmer les présences'}
      </button>

      {toast && (
        <p className="text-center text-sm text-green-600 mt-3 animate-pulse">
          Passez au 🎯 Quiz pour renseigner vos envies →
        </p>
      )}
    </div>
  )
}
