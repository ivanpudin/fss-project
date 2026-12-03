import { estimateExpiryDate } from '../lib/prediction.js'
import {
  getFridgeStore,
  notificationKey,
} from '../lib/fridgeStore.js'

export const config = { schedule: '*/15 * * * *' }

const MS_PER_DAY = 24 * 60 * 60 * 1000
const dateInTimezone = (date, timezone) => {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date)
    const fields = Object.fromEntries(parts.map((part) => [part.type, part.value]))
    return `${fields.year}-${fields.month}-${fields.day}`
  } catch {
    return date.toISOString().slice(0, 10)
  }
}

const daysBetween = (from, to) => Math.round(
  (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / MS_PER_DAY
)

export const createDueNotifications = async (now = new Date(), storeOverride) => {
  const store = storeOverride ?? getFridgeStore()
  let created = 0

  for await (const page of store.list({ prefix: 'inventory/', paginate: true })) {
    for (const blob of page.blobs) {
      const deviceToken = blob.key.slice('inventory/'.length)
      const items = await store.get(blob.key, { type: 'json' })
      if (!Array.isArray(items)) continue

      const profile = await store.get(`profile/${deviceToken}`, { type: 'json' })
      const today = dateInTimezone(now, profile?.timezone)
      const notifications = items.flatMap((item) => {
        if (item.removed_date || item.outcome === 'eaten' || item.outcome === 'wasted') return []

        const expiryDate = estimateExpiryDate(item)
        if (!expiryDate || daysBetween(today, expiryDate) !== 1) return []

        return [{
          key: `${item.id}:${expiryDate}`,
          itemId: item.id,
          foodName: item.name,
          expiryDate,
          message: `Your ${item.name} expires tomorrow. Consider using it before it goes bad!`,
          createdAt: now.toISOString(),
          readAt: null,
        }]
      })

      for (const notification of notifications) {
        const result = await store.setJSON(
          notificationKey(deviceToken, notification.itemId, notification.expiryDate),
          notification,
          { onlyIfNew: true }
        )
        if (result.modified) created += 1
      }
    }
  }

  return created
}

export default async () => {
  await createDueNotifications()
  return new Response('Expiration check completed', { status: 200 })
}
