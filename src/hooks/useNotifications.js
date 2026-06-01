import { useState, useEffect } from 'react'

export function useNotifications() {
  const [permission, setPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'denied'
  )

  useEffect(() => {
    if (typeof Notification !== 'undefined') {
      setPermission(Notification.permission)
    }
  }, [])

  const requestPermission = async () => {
    if (typeof Notification === 'undefined') return 'denied'
    const result = await Notification.requestPermission()
    setPermission(result)
    return result
  }

  const send = (title, body, options = {}) => {
    if (permission !== 'granted' || typeof Notification === 'undefined') return
    const notif = new Notification(title, {
      body,
      icon: 'data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\'><text y=\'.9em\' font-size=\'90\'>🥦</text></svg>',
      tag: options.tag || 'familymeal',
      ...options,
    })
    // Auto-close after 8s
    setTimeout(() => notif.close(), 8000)
    return notif
  }

  // Schedule a future notification
  const schedule = (delayMs, title, body, options = {}) => {
    return setTimeout(() => send(title, body, options), delayMs)
  }

  return { permission, requestPermission, send, schedule }
}
