import history from '../../data/fridge_history.json' with { type: 'json' }
import { estimateExpiryDate } from './expiry.js'

const ITEMS_KEY = 'fridge_items'
const NOTIFICATIONS_KEY = 'food_expiry_notifications'
const SYNC_DIRTY_KEY = 'food_expiry_sync_dirty'

const readJson = (key, fallback) => {
  try {
    const value = localStorage.getItem(key)
    return value === null ? fallback : JSON.parse(value)
  } catch {
    return fallback
  }
}

export const loadItems = () => readJson(ITEMS_KEY, history)

export const saveItems = (items, { dirty = true } = {}) => {
  localStorage.setItem(ITEMS_KEY, JSON.stringify(items))
  if (dirty) localStorage.setItem(SYNC_DIRTY_KEY, 'true')
  return items
}

export const loadNotifications = () => readJson(NOTIFICATIONS_KEY, [])

export const saveNotifications = (notifications, { dirty = true } = {}) => {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications))
  if (dirty) localStorage.setItem(SYNC_DIRTY_KEY, 'true')
  return notifications
}

export const hasPendingSync = () => localStorage.getItem(SYNC_DIRTY_KEY) === 'true'
export const markSyncComplete = () => localStorage.removeItem(SYNC_DIRTY_KEY)

export const addInventoryItem = ({ name, category, addedDate, expiryDate }) => {
  const item = {
    id: globalThis.crypto?.randomUUID?.() ?? `item-${Date.now()}`,
    name: name.trim(),
    category,
    added_date: addedDate,
    expiry_date: expiryDate || null,
    opened_date: null,
    removed_date: null,
    outcome: null,
  }

  item.expiry_date = estimateExpiryDate(item)
  return item
}

export const markNotificationAsRead = (notifications, notificationId, now = new Date()) =>
  notifications.map((notification) => notification.id === notificationId
    ? { ...notification, readAt: notification.readAt ?? now.toISOString() }
    : notification)
