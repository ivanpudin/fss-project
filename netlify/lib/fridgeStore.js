import { getStore } from '@netlify/blobs'
import { estimateExpiryDate } from './prediction.js'

let cachedStore
export const getFridgeStore = () => {
  cachedStore ??= getStore('food-expiration')
  return cachedStore
}

export const isValidDeviceToken = (value) =>
  typeof value === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)

export const inventoryKey = (deviceToken) => `inventory/${deviceToken}`
export const notificationsPrefix = (deviceToken) => `notifications/${deviceToken}/`

export const readNotifications = async (deviceToken) => {
  const store = getFridgeStore()
  const notifications = []
  for await (const page of store.list({ prefix: notificationsPrefix(deviceToken), paginate: true })) {
    for (const blob of page.blobs) {
      const notification = await store.get(blob.key, { type: 'json' })
      if (notification) notifications.push(notification)
    }
  }
  return notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export const notificationKey = (deviceToken, itemId, expiryDate) =>
  `${notificationsPrefix(deviceToken)}${encodeURIComponent(String(itemId))}-${expiryDate}`

export const removeStaleUnreadNotifications = async (deviceToken, items) => {
  const store = getFridgeStore()
  const notifications = await readNotifications(deviceToken)
  const inventory = new Map(items.map((item) => [String(item.id), item]))
  for (const notification of notifications) {
    if (notification.readAt) continue
    const item = inventory.get(String(notification.itemId))
    const stillCurrent = item && !item.removed_date &&
      item.outcome !== 'eaten' && item.outcome !== 'wasted' &&
      estimateExpiryDate(item) === notification.expiryDate
    if (!stillCurrent) {
      await store.delete(notificationKey(deviceToken, notification.itemId, notification.expiryDate))
    }
  }
}

export const mergeNotifications = async (deviceToken, notifications) => {
  const store = getFridgeStore()
  const existing = await readNotifications(deviceToken)
  const existingByKey = new Map(existing.map((notification) => [notification.key, notification]))

  for (const notification of notifications) {
    if (!notification?.key || notification.itemId == null || !notification.expiryDate) continue
    const previous = existingByKey.get(notification.key)
    const merged = {
      ...previous,
      ...notification,
      readAt: notification.readAt ?? previous?.readAt ?? null,
    }
    await store.setJSON(notificationKey(deviceToken, notification.itemId, notification.expiryDate), merged)
  }
}
