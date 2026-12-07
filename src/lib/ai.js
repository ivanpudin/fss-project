import { getActiveItems, getDaysUntilExpiry, getExpiryStatus, dateInDays } from '@/lib/expiry'
import { getAtRiskIds } from '@/lib/predict'



export const suggestRecipe = async (items, exclude) => {
  const activeItems = getActiveItems(items)
  const usable = activeItems.filter((item) => getExpiryStatus(item.expiry_date) !== 'expired')

  if (usable.length === 0) {
    return null
  }

  const atRiskIds = await getAtRiskIds(usable)

  const sorted = [...usable].sort((a, b) => a.expiry_date.localeCompare(b.expiry_date))

  const fridgeItems = []
  for (const item of sorted.slice(0, 15)) {
    const daysLeft = getDaysUntilExpiry(item.expiry_date)

    fridgeItems.push({
      name: item.name,
      category: item.category,
      days_left: daysLeft,
      opened: Boolean(item.opened_date),
      priority: daysLeft <= 2 || atRiskIds.includes(item.id),
    })
  }

  const response = await fetch('/.netlify/functions/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: 'recipe', items: fridgeItems, exclude }),
  })

  if (!response.ok) {
    throw new Error('Could not get a recipe')
  }

  return response.json()
}

export const estimateExpiryDate = async (name, category, opened = false) => {
  const response = await fetch('/.netlify/functions/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: 'shelf_life', item: { name, category, opened } }),
  })

  if (!response.ok) {
    throw new Error('Could not estimate the date')
  }

  const result = await response.json()

  if (!result.found) {
    return null
  }

  return dateInDays(result.days)
}
