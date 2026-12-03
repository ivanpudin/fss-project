import { getActiveItems, predictFoodExpiry } from './expiry.js'

// Small, replaceable prediction boundary. A learned model can be introduced
// here later without tying the UI or notification service to model details.
export const predictItem = (item, now = new Date()) => {
  const prediction = predictFoodExpiry(item, now)

  return {
    ...prediction,
    // The date-based estimate is the safety boundary; a future model may add
    // a separate probability without changing the predicted expiry date.
    wasteWarning: prediction.status === 'expired' ||
      prediction.status === 'tomorrow' ||
      prediction.status === 'soon',
  }
}

export const predictInventory = (items, now = new Date()) =>
  getActiveItems(items).map((item) => ({
    ...item,
    prediction: predictItem(item, now),
  }))
