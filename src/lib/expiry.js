import catalogue from '../../data/products_catalogue.json' with { type: 'json' }

const DAY_MS = 24 * 60 * 60 * 1000

const CATEGORY_SHELF_LIFE_DAYS = {
  dairy: 10,
  eggs: 28,
  meat: 5,
  fish: 4,
  bread: 7,
  vegetable: 10,
  fruit: 7,
  ready_meal: 4,
  condiment: 30,
  leftovers: 3,
}

const catalogueByName = new Map(
  catalogue.map((product) => [product.name.trim().toLocaleLowerCase(), product])
)

// Food dates are calendar dates, not instants. UTC arithmetic avoids DST and
// timezone offsets changing the number of days between two dates.
export const parseCalendarDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null
  }

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }

  return date
}

export const toCalendarDate = (date = new Date()) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const addDaysToCalendarDate = (dateString, days) => {
  const date = parseCalendarDate(dateString)
  if (!date || !Number.isInteger(days)) return null
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export const estimateExpiryDate = (item) => {
  if (parseCalendarDate(item?.expiry_date)) return item.expiry_date

  const addedDate = parseCalendarDate(item?.added_date)
  if (!addedDate) return null

  const product = item?.name
    ? catalogueByName.get(item.name.trim().toLocaleLowerCase())
    : null
  const shelfLife = product?.shelf_life_days ??
    CATEGORY_SHELF_LIFE_DAYS[item?.category?.toLocaleLowerCase()]

  if (!Number.isInteger(shelfLife) || shelfLife < 1) return null
  return addDaysToCalendarDate(item.added_date, shelfLife)
}

export const getDaysUntilExpiry = (expiryDate, now = new Date()) => {
  const expiry = parseCalendarDate(expiryDate)
  if (!expiry || !(now instanceof Date) || Number.isNaN(now.getTime())) return NaN

  const today = parseCalendarDate(toCalendarDate(now))
  return Math.round((expiry.getTime() - today.getTime()) / DAY_MS)
}

export const getExpiryStatus = (expiryDate, now = new Date()) => {
  const days = getDaysUntilExpiry(expiryDate, now)

  if (!Number.isFinite(days)) return 'unknown'
  if (days < 0) return 'expired'
  if (days === 1) return 'tomorrow'
  if (days <= 7) return 'soon'
  return 'fresh'
}

export const predictFoodExpiry = (item, now = new Date()) => {
  const expiryDate = estimateExpiryDate(item)
  const remainingDays = getDaysUntilExpiry(expiryDate, now)

  return {
    expiryDate,
    remainingDays,
    status: getExpiryStatus(expiryDate, now),
  }
}

export const getActiveItems = (items) => items.filter((item) =>
  !item.removed_date && item.outcome !== 'eaten' && item.outcome !== 'wasted'
)

export const getCategoryShelfLifeDays = (category) =>
  CATEGORY_SHELF_LIFE_DAYS[category?.toLocaleLowerCase()] ?? null
