import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
    <Card className="m-4">
      <CardHeader>
        <CardTitle>Expiry notifications</CardTitle>
      </CardHeader>

      <CardContent className="space-y-2">
        {expired.length > 0 && (
          <Alert variant="destructive">
            <AlertTitle>Expired items: {expired.length}</AlertTitle>
            <AlertDescription>{expired.map(item => item.name).join(', ')}</AlertDescription>
          </Alert>
        )}

        {today.length > 0 && (
          <Alert className="border-orange-200 bg-orange-100 text-orange-700">
            <AlertTitle>Expiring today: {today.length}</AlertTitle>
            <AlertDescription className="text-orange-700">{today.map(item => item.name).join(', ')}</AlertDescription>
          </Alert>
        )}

        {soon.length > 0 && (
          <Alert className="border-yellow-200 bg-yellow-100 text-yellow-800">
            <AlertTitle>Expiring within 2 days: {soon.length}</AlertTitle>
            <AlertDescription className="text-yellow-800">{soon.map(item => item.name).join(', ')}</AlertDescription>
          </Alert>
        )}

        {expired.length + today.length + soon.length === 0 && (
          <p className="text-green-700">
            No expiry alerts at the moment.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export default Notifications
