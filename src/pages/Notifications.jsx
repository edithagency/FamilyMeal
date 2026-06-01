import { useState, useRef } from 'react'
import { useStore } from '../store'
import { useNotifications } from '../hooks/useNotifications'

const TIMER_OPTIONS = [
  { label: '10 min', value: 10 },
  { label: '15 min', value: 15 },
  { label: '20 min', value: 20 },
  { label: '30 min', value: 30 },
]

function timeAgo(timestamp) {
  const diff = Date.now() - timestamp
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'À l\'instant'
  if (min < 60) return `Il y a ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `Il y a ${h}h`
  return `Il y a ${Math.floor(h / 24)}j`
}

const NOTIF_TYPES = {
  table: { emoji: '🍽️', color: 'bg-green-50 border-green-200 text-green-800' },
  courses: { emoji: '🛒', color: 'bg-blue-50 border-blue-200 text-blue-800' },
  plan: { emoji: '📋', color: 'bg-purple-50 border-purple-200 text-purple-800' },
  repas: { emoji: '🍳', color: 'bg-amber-50 border-amber-200 text-amber-800' },
  timer: { emoji: '⏰', color: 'bg-orange-50 border-orange-200 text-orange-800' },
  semaine: { emoji: '📅', color: 'bg-green-50 border-green-200 text-green-800' },
}

export default function Notifications() {
  const {
    members, currentUserId, mealPlan, notifications,
    addNotification, markAllRead, clearNotifications, unreadCount,
  } = useStore()
  const { permission, requestPermission, send, schedule } = useNotifications()

  const [timerMin, setTimerMin] = useState(15)
  const [timerActive, setTimerActive] = useState(false)
  const timerRef = useRef(null)

  const currentUser = members.find(m => m.id === currentUserId)
  const senderName = currentUser?.name || 'Quelqu\'un'

  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long' }).toLowerCase()
  const tonightMeal = mealPlan[today]?.soir

  const sendNotif = (type, title, body) => {
    send(title, body)
    addNotification({ type, title, body, sender: senderName })
  }

  const handleTable = () => {
    sendNotif('table', '🍽️ À table !', `${senderName} vous appelle à table. C'est l'heure de manger !`)
  }

  const handleCourses = () => {
    sendNotif('courses', '🛒 Courses à faire !', `La liste de courses est prête. Qui s'en charge ?`)
  }

  const handlePlan = () => {
    sendNotif('plan', '📋 Planifier la semaine', `${senderName} rappelle de planifier les repas de la semaine.`)
  }

  const handleRepas = () => {
    const meal = tonightMeal || 'le repas de ce soir'
    sendNotif('repas', '🍳 Ce soir au menu', `Ce soir : ${meal}`)
  }

  const handleSemaine = () => {
    sendNotif('semaine', '🔄 Nouvelle semaine !', `C'est le moment de planifier les repas. Bonne semaine !`)
  }

  const handleTimer = () => {
    if (timerActive) {
      clearTimeout(timerRef.current)
      setTimerActive(false)
      return
    }
    const meal = tonightMeal || 'le dîner'
    timerRef.current = schedule(
      timerMin * 60 * 1000,
      '⏰ Heure de cuisiner !',
      `Dans peu de temps, commencez à préparer : ${meal}`
    )
    addNotification({
      type: 'timer',
      title: `⏰ Timer ${timerMin} min`,
      body: `Rappel dans ${timerMin} min pour préparer : ${meal}`,
      sender: senderName,
    })
    setTimerActive(true)
    setTimeout(() => setTimerActive(false), timerMin * 60 * 1000 + 1000)
  }

  const handleShare = async (notif) => {
    const text = `${notif.title}\n${notif.body}\n\n— Via FamilyMeal 🥦`
    if (navigator.share) {
      await navigator.share({ title: notif.title, text })
    } else {
      await navigator.clipboard.writeText(text)
    }
  }

  const handleMarkRead = () => markAllRead()

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-24">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="font-heading text-3xl font-bold text-green-900 mb-1">Notifications 🔔</h1>
          <p className="text-gray-500 text-sm">Prévenez toute la famille</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkRead} type="button"
            className="text-xs text-green-600 bg-green-50 px-3 py-1.5 rounded-full hover:bg-green-100 transition-all">
            Tout lu ✓
          </button>
        )}
      </div>

      {/* Permission banner */}
      {permission === 'default' && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
          <p className="text-sm font-semibold text-amber-800 mb-1">🔔 Activer les notifications</p>
          <p className="text-xs text-amber-700 mb-3">Recevez les alertes même quand l'app est en arrière-plan.</p>
          <button onClick={requestPermission} type="button"
            className="w-full py-2 rounded-xl bg-amber-400 text-white font-medium hover:bg-amber-500 transition-all">
            Autoriser les notifications
          </button>
        </div>
      )}
      {permission === 'denied' && (
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 mb-5 text-sm text-gray-500">
          🚫 Notifications bloquées par le navigateur. Modifiez les permissions dans les réglages de votre navigateur.
        </div>
      )}
      {permission === 'granted' && (
        <div className="bg-green-50 rounded-2xl px-4 py-2 mb-5 text-xs text-green-700">
          ✅ Notifications activées — visibles sur cet appareil
        </div>
      )}

      {/* Quick actions */}
      <h2 className="font-heading font-bold text-green-800 mb-3">⚡ Envoyer une alerte</h2>
      <div className="flex flex-col gap-3 mb-6">

        <NotifButton
          emoji="🍽️"
          title="À table !"
          desc="Prévenez tout le monde que c'est l'heure de manger"
          color="green"
          onClick={handleTable}
        />

        <NotifButton
          emoji="🍳"
          title={tonightMeal ? `Ce soir : ${tonightMeal.slice(0, 30)}…` : 'Menu ce soir'}
          desc="Envoyez le plat du soir à toute la famille"
          color="amber"
          onClick={handleRepas}
          disabled={!tonightMeal}
          hint={!tonightMeal ? 'Générez d\'abord un plan repas' : undefined}
        />

        <NotifButton
          emoji="🛒"
          title="Liste de courses prête !"
          desc="Signalez que la liste est disponible dans l'app"
          color="blue"
          onClick={handleCourses}
        />

        <NotifButton
          emoji="📋"
          title="Planifier la semaine"
          desc="Rappel pour faire le plan repas de la semaine"
          color="purple"
          onClick={handlePlan}
        />

        <NotifButton
          emoji="🔄"
          title="Nouvelle semaine"
          desc="Rappel du lundi pour démarrer la planification"
          color="green"
          onClick={handleSemaine}
        />

        {/* Timer */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-orange-100">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">⏰</span>
            <div className="flex-1">
              <p className="font-heading font-semibold text-gray-800 text-sm">Minuteur cuisine</p>
              <p className="text-xs text-gray-400">Notifie dans X min pour commencer à cuisiner</p>
            </div>
          </div>
          <div className="flex gap-2 mb-3">
            {TIMER_OPTIONS.map(opt => (
              <button key={opt.value} type="button"
                onClick={() => !timerActive && setTimerMin(opt.value)}
                className={`flex-1 py-1.5 rounded-xl text-xs font-medium transition-all
                  ${timerMin === opt.value && !timerActive
                    ? 'bg-orange-400 text-white'
                    : 'bg-orange-50 text-orange-700 hover:bg-orange-100'
                  } ${timerActive ? 'opacity-50 cursor-not-allowed' : ''}`}>
                {opt.label}
              </button>
            ))}
          </div>
          <button onClick={handleTimer} type="button"
            className={`w-full py-2.5 rounded-xl font-medium text-sm transition-all
              ${timerActive
                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                : 'bg-orange-400 text-white hover:bg-orange-500'
              }`}>
            {timerActive ? `⏸ Annuler (${timerMin} min)` : `▶ Démarrer — dans ${timerMin} min`}
          </button>
        </div>
      </div>

      {/* Notification history */}
      {notifications.length > 0 && (
        <>
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-heading font-bold text-green-800">📋 Historique</h2>
            <button onClick={clearNotifications} type="button"
              className="text-xs text-gray-400 hover:text-red-400 transition-colors">
              Effacer
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {notifications.map(notif => {
              const meta = NOTIF_TYPES[notif.type] || NOTIF_TYPES.table
              return (
                <div key={notif.id}
                  className={`flex items-start gap-3 p-3 rounded-2xl border transition-all ${meta.color} ${!notif.read ? 'ring-1 ring-inset ring-current ring-opacity-20' : 'opacity-70'}`}>
                  <span className="text-xl flex-shrink-0">{meta.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm leading-tight">{notif.title}</p>
                    <p className="text-xs opacity-80 mt-0.5 leading-tight">{notif.body}</p>
                    <p className="text-[10px] opacity-60 mt-1">
                      {notif.sender} · {timeAgo(notif.timestamp)}
                    </p>
                  </div>
                  <button onClick={() => handleShare(notif)} type="button"
                    className="text-xs opacity-50 hover:opacity-100 transition-opacity flex-shrink-0 p-1">
                    📤
                  </button>
                </div>
              )
            })}
          </div>
        </>
      )}

      {notifications.length === 0 && (
        <div className="text-center py-10 text-gray-400">
          <p className="text-4xl mb-2">🔕</p>
          <p className="text-sm">Aucune notification envoyée</p>
        </div>
      )}
    </div>
  )
}

function NotifButton({ emoji, title, desc, color, onClick, disabled, hint }) {
  const colors = {
    green: 'border-green-100 hover:border-green-300 hover:bg-green-50',
    amber: 'border-amber-100 hover:border-amber-300 hover:bg-amber-50',
    blue: 'border-blue-100 hover:border-blue-300 hover:bg-blue-50',
    purple: 'border-purple-100 hover:border-purple-300 hover:bg-purple-50',
  }
  const btnColors = {
    green: 'bg-green-500 hover:bg-green-600',
    amber: 'bg-amber-500 hover:bg-amber-600',
    blue: 'bg-blue-500 hover:bg-blue-600',
    purple: 'bg-purple-500 hover:bg-purple-600',
  }
  return (
    <div className={`bg-white rounded-2xl p-4 shadow-sm border transition-all ${disabled ? 'opacity-50' : colors[color]}`}>
      <div className="flex items-center gap-3">
        <span className="text-2xl">{emoji}</span>
        <div className="flex-1 min-w-0">
          <p className="font-heading font-semibold text-gray-800 text-sm leading-tight">{title}</p>
          <p className="text-xs text-gray-400 mt-0.5">{hint || desc}</p>
        </div>
        <button onClick={onClick} disabled={disabled} type="button"
          className={`px-3 py-2 rounded-xl text-white text-sm font-medium transition-all flex-shrink-0
            ${disabled ? 'bg-gray-200 cursor-not-allowed' : btnColors[color]}`}>
          Envoyer
        </button>
      </div>
    </div>
  )
}
