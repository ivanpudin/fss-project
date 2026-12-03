import { getDaysUntilExpiry, estimateExpiryDate } from './expiry.js'

export const checkExpirationNotifications = (items, notifications, now = new Date()) => {
  const updated = [...notifications]
  const existingKeys = new Set(updated.map((notification) => notification.key))
  let created = false

  for (const item of items) {
    if (item.removed_date || item.outcome === 'eaten' || item.outcome === 'wasted') continue

    const expiryDate = estimateExpiryDate(item)
    if (!expiryDate || getDaysUntilExpiry(expiryDate, now) !== 1) continue

    const key = `${item.id}:${expiryDate}`
    if (existingKeys.has(key)) continue

    updated.unshift({
      id: globalThis.crypto?.randomUUID?.() ?? `${key}:${now.getTime()}`,
      key,
      itemId: item.id,
      foodName: item.name,
      expiryDate,
      message: `Your ${item.name} expires tomorrow. Consider using it before it goes bad!`,
      createdAt: now.toISOString(),
      readAt: null,
    })
    existingKeys.add(key)
    created = true
  }

  return created ? updated : notifications
}
