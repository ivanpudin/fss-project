import {
  getFridgeStore,
  inventoryKey,
  isValidDeviceToken,
  mergeNotifications,
  removeStaleUnreadNotifications,
  readNotifications,
} from '../lib/fridgeStore.js'
import { estimateExpiryDate } from '../lib/prediction.js'

const json = (body, statusCode = 200) => new Response(JSON.stringify(body), {
  status: statusCode,
  headers: { 'content-type': 'application/json; charset=utf-8' },
})

export default async (request) => {
  const fridgeStore = getFridgeStore()
  if (request.method === 'POST') {
    let payload
    try {
      payload = await request.json()
    } catch {
      return json({ error: 'Request body must be valid JSON' }, 400)
    }
    const deviceToken = payload?.deviceToken
    if (payload?.action !== 'read') return json({ error: 'Unknown action' }, 400)
    if (!isValidDeviceToken(deviceToken)) return json({ error: 'Invalid device token' }, 400)

    const [items, notifications] = await Promise.all([
      fridgeStore.get(inventoryKey(deviceToken), { type: 'json' }),
      readNotifications(deviceToken),
    ])
    return json({ items: items ?? null, notifications })
  }

  if (request.method === 'PUT') {
    let payload
    try {
      payload = await request.json()
    } catch {
      return json({ error: 'Request body must be valid JSON' }, 400)
    }

    const { deviceToken, items, notifications, timezone } = payload ?? {}
    if (!isValidDeviceToken(deviceToken)) return json({ error: 'Invalid device token' }, 400)
    if (!Array.isArray(items) || !Array.isArray(notifications)) {
      return json({ error: 'Items and notifications must be arrays' }, 400)
    }
    if (items.length > 10_000 || notifications.length > 10_000) {
      return json({ error: 'Inventory exceeds the supported size' }, 413)
    }

    await fridgeStore.setJSON(inventoryKey(deviceToken), items)
    await fridgeStore.setJSON(`profile/${deviceToken}`, {
      timezone: typeof timezone === 'string' ? timezone : 'UTC',
      updatedAt: new Date().toISOString(),
    })
    await removeStaleUnreadNotifications(deviceToken, items)
    const currentNotificationDates = new Map(items.map((item) => [
      String(item.id),
      estimateExpiryDate(item),
    ]))
    const currentNotifications = notifications.filter((notification) =>
      notification.readAt || currentNotificationDates.get(String(notification.itemId)) === notification.expiryDate
    )
    await mergeNotifications(deviceToken, currentNotifications)
    return json({ ok: true })
  }

  return json({ error: 'Method not allowed' }, 405)
}
