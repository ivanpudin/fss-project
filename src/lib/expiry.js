
// Calculate the number of days until the expiry date
export const getDaysUntilExpiry = (expiryDate) => {
  if (!expiryDate) return NaN

  const today = new Date()

  const currentDate = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  )

  const expiry = new Date(expiryDate)
  const difference = expiry.getTime() - currentDate

  return Math.round(difference / (1000 * 60 * 60 * 24))
}

// Determine the expiry status of a food item
export const getExpiryStatus = (expiryDate) => {
  const days = getDaysUntilExpiry(expiryDate)

  if (!Number.isFinite(days)) {
    return "unknown"
  }

  if (days < 0) {
    return "expired"
  } else if (days === 0) {
    return "today"
  } else if (days <= 2) {
    return "soon"
  } else {
    return "normal"
  }
}

// Return only food items currently in the fridge
export const getActiveItems = (items) => {
  return items.filter(item =>
    !item.removed_date &&
    item.outcome !== "eaten" &&
    item.outcome !== "wasted"
  )
}


export const today = () => {
  const now = new Date()

  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const day = now.getDate()

  const monthText = String(month).padStart(2, '0')
  const dayText = String(day).padStart(2, '0')

  return `${year}-${monthText}-${dayText}`
}

export const dateInDays = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)

  const monthText = String(date.getMonth() + 1).padStart(2, '0')
  const dayText = String(date.getDate()).padStart(2, '0')

  return `${date.getFullYear()}-${monthText}-${dayText}`
}
