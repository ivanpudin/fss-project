import { getActiveItems, getExpiryStatus } from '@/lib/expiry'

const Notifications = ({ items }) => {
  const activeItems = getActiveItems(items)

  // Group food items by expiry status
  const expired = activeItems.filter(item =>
    getExpiryStatus(item.expiry_date) === 'expired'
  )

  const today = activeItems.filter(item =>
    getExpiryStatus(item.expiry_date) === 'today'
  )

  const soon = activeItems.filter(item =>
    getExpiryStatus(item.expiry_date) === 'soon'
  )

  return (
    <div className="m-4 rounded-lg border p-4">
      <h2 className="mb-3 text-lg font-semibold">
        Expiry notifications
      </h2>

      {expired.length > 0 && (
        <div className="mb-2 rounded-md bg-red-100 p-3 text-red-700">
          <p className="font-semibold">
            Expired items: {expired.length}
          </p>
          <p>{expired.map(item => item.name).join(', ')}</p>
        </div>
      )}

      {today.length > 0 && (
        <div className="mb-2 rounded-md bg-orange-100 p-3 text-orange-700">
          <p className="font-semibold">
            Expiring today: {today.length}
          </p>
          <p>{today.map(item => item.name).join(', ')}</p>
        </div>
      )}

      {soon.length > 0 && (
        <div className="mb-2 rounded-md bg-yellow-100 p-3 text-yellow-800">
          <p className="font-semibold">
            Expiring within 2 days: {soon.length}
          </p>
          <p>{soon.map(item => item.name).join(', ')}</p>
        </div>
      )}

      {expired.length + today.length + soon.length === 0 && (
        <p className="text-green-700">
          No expiry alerts at the moment.
        </p>
      )}
    </div>
  )
}

export default Notifications