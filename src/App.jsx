import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Bell, Leaf, PackageCheck, TriangleAlert, Trash2 } from 'lucide-react'
import FridgeList from './components/FridgeList'
import Notifications from './components/Notifications'
import { checkExpirationNotifications } from './lib/expirationNotifications'
import { pushDeviceProfile, syncDeviceProfile } from './lib/deviceSync'
import { estimateExpiryDate, getActiveItems, getExpiryStatus } from './lib/expiry'
import {
  addInventoryItem,
  loadItems,
  loadNotifications,
  markNotificationAsRead,
  saveItems,
  saveNotifications,
} from './lib/storage'

const Stat = ({ icon: Icon, label, value, tone }) => (
  <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
    <div className={`mb-4 inline-flex rounded-xl p-2.5 ${tone}`}><Icon size={20} /></div>
    <div className="text-3xl font-semibold tracking-tight">{value}</div>
    <div className="mt-1 text-sm text-stone-500">{label}</div>
  </div>
)

const App = () => {
  const [items, setItems] = useState(() => loadItems())
  const [notifications, setNotifications] = useState(() => loadNotifications())
  const [now, setNow] = useState(() => new Date())
  const remoteReady = useRef(false)

  const refreshExpirationAlerts = useCallback(() => {
    const currentItems = loadItems()
    setItems(currentItems)
    setNotifications((current) => {
      const next = checkExpirationNotifications(currentItems, current, new Date())
      if (next !== current) saveNotifications(next)
      return next
    })
    setNow(new Date())
  }, [])

  useEffect(() => {
    const initialRefresh = window.setTimeout(refreshExpirationAlerts, 0)
    const intervalId = window.setInterval(refreshExpirationAlerts, 60_000)
    window.addEventListener('focus', refreshExpirationAlerts)
    document.addEventListener('visibilitychange', refreshExpirationAlerts)

    return () => {
      window.clearInterval(intervalId)
      window.clearTimeout(initialRefresh)
      window.removeEventListener('focus', refreshExpirationAlerts)
      document.removeEventListener('visibilitychange', refreshExpirationAlerts)
    }
  }, [refreshExpirationAlerts])

  useEffect(() => {
    let active = true
    const sync = async () => {
      try {
        const snapshot = await syncDeviceProfile()
        if (!active) return
        remoteReady.current = true
        setItems(snapshot.items)
        setNotifications(snapshot.notifications)
      } catch {
        // Keep the browser cache usable when offline or before Netlify functions
        // are configured; the next focus/interval retries the sync.
      }
    }

    sync()
    const intervalId = window.setInterval(sync, 60_000)
    window.addEventListener('focus', sync)
    return () => {
      active = false
      window.clearInterval(intervalId)
      window.removeEventListener('focus', sync)
    }
  }, [])

  useEffect(() => {
    if (!remoteReady.current) return undefined
    const timeoutId = window.setTimeout(() => {
      pushDeviceProfile().catch(() => {
        // LocalStorage remains the offline cache and sync will retry later.
      })
    }, 250)
    return () => window.clearTimeout(timeoutId)
  }, [items, notifications])

  const activeItems = useMemo(() => getActiveItems(items), [items])
  const totals = useMemo(() => activeItems.reduce((counts, item) => {
    const status = getExpiryStatus(item.expiry_date, now)
    if (status === 'fresh') counts.fresh += 1
    if (status === 'soon' || status === 'tomorrow') counts.soon += 1
    if (status === 'expired') counts.expired += 1
    return counts
  }, { fresh: 0, soon: 0, expired: 0 }), [activeItems, now])

  const handleAddItem = (values) => {
    const item = addInventoryItem(values)
    const next = [item, ...items]
    setItems(next)
    saveItems(next)
  }

  const handleExpiryChange = (itemId, expiryDate) => {
    const next = items.map((item) => {
      if (item.id !== itemId) return item
      const updated = { ...item, expiry_date: expiryDate || null }
      return { ...updated, expiry_date: estimateExpiryDate(updated) }
    })
    const currentExpiry = next.find((item) => item.id === itemId)?.expiry_date
    const nextNotifications = notifications.filter((notification) =>
      String(notification.itemId) !== String(itemId) ||
      notification.readAt || notification.expiryDate === currentExpiry
    )
    setItems(next)
    saveItems(next)
    setNotifications(nextNotifications)
    if (nextNotifications.length !== notifications.length) saveNotifications(nextNotifications)
  }

  const handleRemove = (itemId) => {
    const next = items.filter((item) => item.id !== itemId)
    const nextNotifications = notifications.filter((notification) =>
      String(notification.itemId) !== String(itemId) || notification.readAt
    )
    setItems(next)
    saveItems(next)
    setNotifications(nextNotifications)
    if (nextNotifications.length !== notifications.length) saveNotifications(nextNotifications)
  }

  const handleMarkRead = (notificationId) => {
    setNotifications((current) => {
      const next = markNotificationAsRead(current, notificationId)
      saveNotifications(next)
      return next
    })
  }

  const unreadCount = notifications.filter((notification) => !notification.readAt).length

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-800"><Leaf size={22} /></div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">Smart Fridge</p>
              <h1 className="text-xl font-semibold">Food freshness</h1>
            </div>
          </div>
          <a href="#notifications" className="relative inline-flex items-center gap-2 rounded-full border border-stone-200 px-4 py-2 text-sm font-medium hover:bg-stone-50">
            <Bell size={17} />
            <span className="hidden sm:inline">Notifications</span>
            {unreadCount > 0 && <span aria-label={`${unreadCount} unread notifications`} className="rounded-full bg-emerald-700 px-2 py-0.5 text-xs text-white">{unreadCount}</span>}
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <section className="mb-8">
          <p className="mb-2 text-sm font-medium text-emerald-800">YOUR FRIDGE AT A GLANCE</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Use good food before it goes to waste.</h2>
          <p className="mt-3 max-w-2xl text-stone-600">Track freshness, see what needs attention, and get a reminder the day before an item is expected to expire.</p>
        </section>

        <section aria-label="Inventory summary" className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <Stat icon={PackageCheck} label="Items tracked" value={activeItems.length} tone="bg-stone-100 text-stone-700" />
          <Stat icon={Leaf} label="Fresh" value={totals.fresh} tone="bg-emerald-100 text-emerald-800" />
          <Stat icon={TriangleAlert} label="Expiring soon" value={totals.soon} tone="bg-amber-100 text-amber-800" />
          <Stat icon={Trash2} label="Expired" value={totals.expired} tone="bg-red-100 text-red-800" />
        </section>

        <section className="mb-8 grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]">
          <FridgeList
            items={activeItems}
            now={now}
            onAddItem={handleAddItem}
            onExpiryChange={handleExpiryChange}
            onRemove={handleRemove}
          />
          <div id="notifications" className="scroll-mt-6">
            <Notifications
              notifications={notifications}
              onMarkRead={handleMarkRead}
            />
          </div>
        </section>
        <p className="text-center text-xs text-stone-400">Dates follow your device’s timezone. Inventory stays available offline and syncs to your private device profile for scheduled reminders.</p>
      </div>
    </main>
  )
}

export default App
