import { Bell, Check, Circle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const formatDate = (date) => {
  if (!date) return 'Date unavailable'
  const parsed = new Date(`${date}T00:00:00`)
  return Number.isNaN(parsed.getTime())
    ? date
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(parsed)
}

const Notifications = ({ notifications, onMarkRead }) => {
  const unreadCount = notifications.filter((notification) => !notification.readAt).length

  return (
    <Card className="border-stone-200 bg-white shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-xl"><Bell size={19} /> Reminders</CardTitle>
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">{unreadCount} unread</span>
        </div>
        <p className="text-sm text-stone-500">A reminder appears one calendar day before an item expires.</p>
      </CardHeader>
      <CardContent>
        {notifications.length === 0 ? (
          <div className="rounded-xl bg-stone-50 px-4 py-8 text-center">
            <Bell className="mx-auto mb-2 text-stone-300" size={22} />
            <p className="text-sm text-stone-500">No expiration reminders yet.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {notifications.map((notification) => (
              <li key={notification.id} className={`rounded-xl border p-4 ${notification.readAt ? 'border-stone-200 bg-white' : 'border-orange-200 bg-orange-50/70'}`}>
                <div className="flex items-start gap-3">
                  <Circle size={9} fill={notification.readAt ? 'transparent' : 'currentColor'} className={`mt-1.5 shrink-0 ${notification.readAt ? 'text-stone-300' : 'text-orange-500'}`} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-5 text-stone-800">{notification.message}</p>
                    <p className="mt-2 text-xs text-stone-500">{notification.foodName} · Expires {formatDate(notification.expiryDate)}</p>
                  </div>
                  {!notification.readAt && <Button type="button" variant="ghost" size="icon-sm" onClick={() => onMarkRead(notification.id)} aria-label={`Mark ${notification.foodName} reminder as read`} title="Mark as read"><Check size={16} /></Button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export default Notifications
