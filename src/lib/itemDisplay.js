// Moved Ozde's code here for reusability
import {
  Apple, Beef, Carrot, CookingPot, Croissant, Droplet,
  Egg, Fish, Milk, Package, Soup,
} from 'lucide-react'
import { getDaysUntilExpiry } from '@/lib/expiry'

// Colours for different expiry statuses
export const statusColors = {
  expired: 'text-red-700 bg-red-100',
  today: 'text-orange-700 bg-orange-100',
  soon: 'text-yellow-800 bg-yellow-100',
  normal: 'text-green-700 bg-green-100',
  unknown: 'text-gray-700 bg-gray-100'
}

const categoryIcons = {
  dairy: Milk,
  eggs: Egg,
  meat: Beef,
  fish: Fish,
  bread: Croissant,
  vegetable: Carrot,
  fruit: Apple,
  ready_meal: Soup,
  condiment: Droplet,
  leftovers: CookingPot,
}

const categoryLabels = {
  dairy: 'Dairy',
  eggs: 'Eggs',
  meat: 'Meat',
  fish: 'Fish',
  bread: 'Bread',
  vegetable: 'Vegetable',
  fruit: 'Fruit',
  ready_meal: 'Ready meal',
  condiment: 'Condiment',
  leftovers: 'Leftovers',
}

export const getCategoryIcon = (category) => {
  return categoryIcons[category] ?? Package
}

export const formatCategory = (category) => {
  return categoryLabels[category] ?? 'Other'
}

export const formatShortDate = (dateText) => {
  if (!dateText) return 'No date'
  const options = { day: 'numeric', month: 'short', timeZone: 'UTC' }
  return new Intl.DateTimeFormat('en-GB', options).format(new Date(dateText))
}

export const formatFullDate = (dateText) => {
  if (!dateText) return 'Unknown'
  const options = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }
  return new Intl.DateTimeFormat('en-GB', options).format(new Date(dateText))
}

// Create a readable expiry message
export const getExpiryMessage = (expiryDate) => {
  const days = getDaysUntilExpiry(expiryDate)

  if (!Number.isFinite(days)) {
    return 'Expiry date unknown'
  }

  if (days < 0) {
    return `Expired ${Math.abs(days)} day${days === -1 ? '' : 's'} ago`
  }

  if (days === 0) {
    return 'Expires today'
  }

  if (days === 1) {
    return '1 day left'
  }

  return `${days} days left`
}
