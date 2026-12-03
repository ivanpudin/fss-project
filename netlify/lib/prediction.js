const FALLBACK_SHELF_LIFE = {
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

export const isCalendarDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export const estimateExpiryDate = (item) => {
  if (isCalendarDate(item?.expiry_date)) return item.expiry_date
  if (!isCalendarDate(item?.added_date)) return null

  const shelfLife = FALLBACK_SHELF_LIFE[item.category?.toLocaleLowerCase()]
  if (!Number.isInteger(shelfLife) || shelfLife < 1) return null

  const expiry = new Date(`${item.added_date}T00:00:00Z`)
  expiry.setUTCDate(expiry.getUTCDate() + shelfLife)
  return expiry.toISOString().slice(0, 10)
}
