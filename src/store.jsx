import { createContext, useContext, useEffect } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'

const AppContext = createContext(null)

export const DAYS_LIST = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']

const DEFAULT_PREFS = {
  cravings: '',
  meatFreq: 'parfois',
  fishFreq: 'parfois',
  veggieLevel: 'modéré',
  sweetLevel: 'modéré',
  proteinLevel: 'normal',
  portionSize: 'normale',
  cuisines: [],
  cookingMood: 'équilibré',
}

const DEFAULT_MEMBERS = [
  { id: '1', name: 'Papa', emoji: '👨', age: 'adulte', restrictions: [], calories: '', hatedFoods: '', notes: '', ...DEFAULT_PREFS },
  { id: '2', name: 'Maman', emoji: '👩', age: 'adulte', restrictions: [], calories: '', hatedFoods: '', notes: '', ...DEFAULT_PREFS },
  { id: '3', name: 'Lila', emoji: '👧', age: 'enfant', restrictions: ['sans noix'], calories: '', hatedFoods: '', notes: '', ...DEFAULT_PREFS },
]

const DEFAULT_PRESENCES = DAYS_LIST.reduce((acc, day) => ({
  ...acc, [day]: ['1', '2', '3']
}), { ce_soir: ['1', '2', '3'] })

export { DEFAULT_PREFS }

export function AppProvider({ children }) {
  const [members, setMembers] = useLocalStorage('fm_members', DEFAULT_MEMBERS)
  const [presences, setPresences] = useLocalStorage('fm_presences', DEFAULT_PRESENCES)
  const [mealPlan, setMealPlan] = useLocalStorage('fm_mealplan', {})
  const [previousMealPlan, setPreviousMealPlan] = useLocalStorage('fm_prev_mealplan', {})
  const [cookedMeals, setCookedMeals] = useLocalStorage('fm_cooked', {})
  const [shoppingList, setShoppingList] = useLocalStorage('fm_shopping', [])
  const [manualItems, setManualItems] = useLocalStorage('fm_manual', [])
  const [recurringItems, setRecurringItems] = useLocalStorage('fm_recurring', [])
  const [weeklyBudget, setWeeklyBudget] = useLocalStorage('fm_budget', 120)
  const [currentUserId, setCurrentUserId] = useLocalStorage('fm_currentUser', null)
  const [tonightGuests, setTonightGuests] = useLocalStorage('fm_guests', [])
  const [lastGuestDate, setLastGuestDate] = useLocalStorage('fm_lastGuestDate', null)
  const [anthropicKey, setAnthropicKey] = useLocalStorage('fm_apikey', '')
  const [notifications, setNotifications] = useLocalStorage('fm_notifications', [])

  // Auto-clear tonight's guests on a new day
  useEffect(() => {
    const today = new Date().toDateString()
    if (lastGuestDate && lastGuestDate !== today) setTonightGuests([])
    setLastGuestDate(today)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Presences ──────────────────────────────────────────────────────────────

  const validPresence = (day) =>
    (presences[day] || []).filter(id => members.some(m => m.id === id))

  const togglePresence = (day, memberId) => {
    setPresences(prev => {
      const current = prev[day] || []
      const next = current.includes(memberId)
        ? current.filter(id => id !== memberId)
        : [...current, memberId]
      return { ...prev, [day]: next }
    })
  }

  const addMemberToAllPresences = (memberId) => {
    setPresences(prev => {
      const updated = { ...prev }
      ;[...DAYS_LIST, 'ce_soir'].forEach(day => {
        const curr = updated[day] || []
        if (!curr.includes(memberId)) updated[day] = [...curr, memberId]
      })
      return updated
    })
  }

  const selectCurrentUser = (memberId) => {
    if (currentUserId === memberId) {
      setCurrentUserId(null)
    } else {
      setCurrentUserId(memberId)
      setPresences(prev => {
        const ceSoir = prev.ce_soir || []
        if (ceSoir.includes(memberId)) return prev
        return { ...prev, ce_soir: [...ceSoir, memberId] }
      })
    }
  }

  // ── Meal plan ──────────────────────────────────────────────────────────────

  const updateMealPlanCell = (day, period, value) => {
    setMealPlan(prev => ({ ...prev, [day]: { ...(prev[day] || {}), [period]: value } }))
  }

  const toggleCookedMeal = (day, period) => {
    const key = `${day}_${period}`
    setCookedMeals(prev => ({ ...prev, [key]: !prev[key] }))
  }

  // ── Week reset ─────────────────────────────────────────────────────────────

  const resetWeek = () => {
    if (Object.keys(mealPlan).length > 0) setPreviousMealPlan(mealPlan)
    setMealPlan({})
    setCookedMeals({})
    setShoppingList([])
    setManualItems([])
    setTonightGuests([])
    const allPresent = DAYS_LIST.reduce((acc, day) => ({
      ...acc, [day]: members.map(m => m.id)
    }), { ce_soir: members.map(m => m.id) })
    setPresences(allPresent)
  }

  // ── Guests ─────────────────────────────────────────────────────────────────

  const addGuest = (guest) => setTonightGuests(prev => [...prev, { ...guest, id: `g_${Date.now()}` }])
  const removeGuest = (id) => setTonightGuests(prev => prev.filter(g => g.id !== id))
  const clearGuests = () => setTonightGuests([])

  // ── Shopping list ──────────────────────────────────────────────────────────

  const toggleShoppingItem = (id, isManual = false) => {
    if (isManual) {
      setManualItems(prev => prev.map(i => i.id === id ? { ...i, checked: !i.checked } : i))
    } else {
      setShoppingList(prev => prev.map(i => i.id === id ? { ...i, checked: !i.checked } : i))
    }
  }

  const updateShoppingItem = (id, updates, isManual = false) => {
    if (isManual) {
      setManualItems(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i))
    } else {
      setShoppingList(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i))
    }
  }

  const checkAllItems = (checked) => {
    setShoppingList(prev => prev.map(i => ({ ...i, checked })))
    setManualItems(prev => prev.map(i => ({ ...i, checked })))
  }

  const removeShoppingItem = (id, isManual = false) => {
    if (isManual) {
      setManualItems(prev => prev.filter(i => i.id !== id))
    } else {
      setShoppingList(prev => prev.filter(i => i.id !== id))
    }
  }

  const addManualItem = (item) =>
    setManualItems(prev => [...prev, { ...item, id: `m_${Date.now()}`, checked: false }])

  // ── Recurring items ────────────────────────────────────────────────────────

  const addRecurringItem = (item) =>
    setRecurringItems(prev => [...prev, { ...item, id: `r_${Date.now()}` }])

  const removeRecurringItem = (id) =>
    setRecurringItems(prev => prev.filter(i => i.id !== id))

  const addRecurringToList = () => {
    const existingNames = new Set(manualItems.map(i => i.name.toLowerCase()))
    const newItems = recurringItems
      .filter(i => !existingNames.has(i.name.toLowerCase()))
      .map(i => ({ ...i, id: `rm_${i.id}_${Date.now()}`, checked: false }))
    if (newItems.length > 0) setManualItems(prev => [...prev, ...newItems])
    return newItems.length
  }

  // ── Notifications ──────────────────────────────────────────────────────────

  const addNotification = (notif) => {
    setNotifications(prev =>
      [{ ...notif, id: `n_${Date.now()}`, timestamp: Date.now(), read: false }, ...prev].slice(0, 50)
    )
  }

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  const clearNotifications = () => setNotifications([])

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <AppContext.Provider value={{
      members, setMembers,
      presences, setPresences, togglePresence, validPresence,
      addMemberToAllPresences, selectCurrentUser,
      mealPlan, setMealPlan, updateMealPlanCell,
      cookedMeals, toggleCookedMeal,
      previousMealPlan, setPreviousMealPlan,
      shoppingList, setShoppingList,
      manualItems, setManualItems,
      recurringItems, addRecurringItem, removeRecurringItem, addRecurringToList,
      weeklyBudget, setWeeklyBudget,
      currentUserId, setCurrentUserId, selectCurrentUser,
      tonightGuests, addGuest, removeGuest, clearGuests,
      anthropicKey, setAnthropicKey,
      toggleShoppingItem, updateShoppingItem, checkAllItems, removeShoppingItem, addManualItem,
      resetWeek,
      notifications, addNotification, markAllRead, clearNotifications, unreadCount,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useStore must be used within AppProvider')
  return ctx
}
