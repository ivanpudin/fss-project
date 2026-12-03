import {
  hasPendingSync,
  loadItems,
  loadNotifications,
  markSyncComplete,
  saveItems,
  saveNotifications,
} from './storage.js'
import { estimateExpiryDate, getActiveItems } from './expiry.js'

const DEVICE_TOKEN_KEY = 'food_expiry_device_token'
const ENDPOINT = '/.netlify/functions/fridge-sync'

export const getDeviceToken = () => {
  let token = localStorage.getItem(DEVICE_TOKEN_KEY)
  const isNew = !token

  if (!token) {
    token = globalThis.crypto?.randomUUID?.()
    if (!token) {
      token = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
        const random = Math.floor(Math.random() * 16)
        return (char === 'x' ? random : (random & 0x3) | 0x8).toString(16)
      })
    }
    localStorage.setItem(DEVICE_TOKEN_KEY, token)
    localStorage.setItem('food_expiry_sync_dirty', 'true')
  }

  return { token, isNew }
}

const mergeNotifications = (local, remote, items) => {
  const merged = new Map()
  for (const notification of [...remote, ...local]) {
    const previous = merged.get(notification.key)
    merged.set(notification.key, {
      ...previous,
      ...notification,
      readAt: notification.readAt ?? previous?.readAt ?? null,
    })
  }
  const activeItems = getActiveItems(items)
  return [...merged.values()]
    .filter((notification) => notification.readAt || activeItems.some((item) =>
      String(item.id) === String(notification.itemId) &&
      estimateExpiryDate(item) === notification.expiryDate
    ))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

const putProfile = async (token, items, notifications) => {
  const response = await fetch(ENDPOINT, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      deviceToken: token,
      items: getActiveItems(items),
      notifications,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    }),
  })
  if (!response.ok) throw new Error(`Fridge sync failed (${response.status})`)
}

const getRemoteProfile = async (token) => fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'read', deviceToken: token }),
})

export const syncDeviceProfile = async () => {
  const { token, isNew } = getDeviceToken()
  let items = loadItems()
  let notifications = loadNotifications()

  if (isNew || hasPendingSync()) {
    await putProfile(token, items, notifications)
  } else {
    const response = await getRemoteProfile(token)
    if (!response.ok) throw new Error(`Fridge sync failed (${response.status})`)
    const remote = await response.json()

    if (remote.items) {
      const activeIds = new Set(remote.items.map((item) => String(item.id)))
      items = [
        ...items.filter((item) => !activeIds.has(String(item.id)) &&
          (item.removed_date || item.outcome === 'eaten' || item.outcome === 'wasted')),
        ...remote.items,
      ]
      saveItems(items, { dirty: false })
    } else {
      await putProfile(token, items, notifications)
    }
    notifications = mergeNotifications(notifications, remote.notifications || [], items)
    saveNotifications(notifications, { dirty: false })
  }

  // Read once after upload so notifications created by the scheduled function
  // are included even when this upload raced a scheduled run.
  const response = await getRemoteProfile(token)
  if (response.ok) {
    const remote = await response.json()
    notifications = mergeNotifications(notifications, remote.notifications || [], items)
    saveNotifications(notifications, { dirty: false })
  }
  markSyncComplete()
  return { items, notifications }
}

export const pushDeviceProfile = async () => {
  const { token } = getDeviceToken()
  await putProfile(token, loadItems(), loadNotifications())
  markSyncComplete()
}
