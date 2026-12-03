
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  getActiveItems,
  getExpiryStatus,
  getDaysUntilExpiry
} from '@/lib/expiry'

const VISIBLE_ITEMS = 8

// Colours for different expiry statuses
const statusColors = {
  expired: 'text-red-700 bg-red-100',
  today: 'text-orange-700 bg-orange-100',
  soon: 'text-yellow-800 bg-yellow-100',
  normal: 'text-green-700 bg-green-100',
  unknown: 'text-gray-700 bg-gray-100'
}

// Create a readable expiry message
const getExpiryMessage = (expiryDate) => {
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

const FridgeList = ({ items }) => {
  const [showAll, setShowAll] = useState(false)

  // Only display food currently in the fridge
  const activeItems = getActiveItems(items)

  // Sort by earliest expiry date
  let visible = activeItems.sort((a, b) =>
    (a.expiry_date || '9999-12-31').localeCompare(
      b.expiry_date || '9999-12-31'
    )
  )

  if (!showAll) {
    visible = visible.slice(0, VISIBLE_ITEMS)
  }

  return (
    <div className="p-4">
      {activeItems.length === 0 && (
        <p className="text-center text-gray-500">
          Your fridge is empty.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((item) => {
          const status = getExpiryStatus(item.expiry_date)

          return (
            <Card key={item.id}>
              <img
                src={item.image_url ?? '/placeholder.jpg'}
                alt={item.name}
                className="h-32 w-full object-contain"
              />

              <CardHeader>
                <CardTitle>{item.name}</CardTitle>
              </CardHeader>

              <CardContent>
                <p>Expires: {item.expiry_date || 'Unknown'}</p>

                <p className={`mt-2 rounded-md p-2 text-sm font-medium ${statusColors[status]}`}>
                  {getExpiryMessage(item.expiry_date)}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {activeItems.length > VISIBLE_ITEMS && (
        <Button
          variant="outline"
          className="mt-4 w-full"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? 'Show less' : `Show all (${activeItems.length})`}
        </Button>
      )}
    </div>
  )
}

export default FridgeList
