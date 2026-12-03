import { useMemo, useState } from 'react'
import { CalendarDays, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  estimateExpiryDate,
  getDaysUntilExpiry,
  getExpiryStatus,
  toCalendarDate,
} from '@/lib/expiry'

const statusDetails = {
  expired: { label: 'Expired', color: 'bg-red-100 text-red-800 ring-red-200' },
  tomorrow: { label: 'Expires tomorrow', color: 'bg-orange-100 text-orange-800 ring-orange-200' },
  soon: { label: 'Expiring soon', color: 'bg-amber-100 text-amber-800 ring-amber-200' },
  fresh: { label: 'Fresh', color: 'bg-emerald-100 text-emerald-800 ring-emerald-200' },
  unknown: { label: 'Add an expiry date', color: 'bg-stone-100 text-stone-700 ring-stone-200' },
}

const getExpiryMessage = (expiryDate, now) => {
  const days = getDaysUntilExpiry(expiryDate, now)
  if (!Number.isFinite(days)) return 'Expiry date unavailable'
  if (days < 0) return `Expired ${Math.abs(days)} day${days === -1 ? '' : 's'} ago`
  if (days === 0) return 'Expires today'
  if (days === 1) return '1 day left'
  return `${days} days left`
}

const FridgeList = ({ items, now, onAddItem, onExpiryChange, onRemove }) => {
  const [sortBy, setSortBy] = useState('expiry')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [nameFilter, setNameFilter] = useState('')
  const [expiryFilter, setExpiryFilter] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('dairy')
  const [addedDate, setAddedDate] = useState(toCalendarDate())
  const [expiryDate, setExpiryDate] = useState('')

  const categories = useMemo(() => [...new Set(items.map((item) => item.category).filter(Boolean))].sort(), [items])

  const visibleItems = useMemo(() => {
    const filtered = items.filter((item) => {
      const expiry = estimateExpiryDate(item)
      return (statusFilter === 'all' || getExpiryStatus(expiry, now) === statusFilter) &&
        (categoryFilter === 'all' || item.category === categoryFilter) &&
        (!nameFilter || item.name?.toLocaleLowerCase().includes(nameFilter.trim().toLocaleLowerCase())) &&
        (!expiryFilter || expiry === expiryFilter)
    })

    return filtered.sort((a, b) => {
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '')
      if (sortBy === 'category') return (a.category || '').localeCompare(b.category || '')
      if (sortBy === 'status') {
        const order = { expired: 0, tomorrow: 1, soon: 2, fresh: 3, unknown: 4 }
        return order[getExpiryStatus(estimateExpiryDate(a), now)] - order[getExpiryStatus(estimateExpiryDate(b), now)]
      }
      return (estimateExpiryDate(a) || '9999-12-31').localeCompare(estimateExpiryDate(b) || '9999-12-31')
    })
  }, [items, now, sortBy, statusFilter, categoryFilter, nameFilter, expiryFilter])

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim() || !addedDate) return
    onAddItem({ name, category, addedDate, expiryDate })
    setName('')
    setExpiryDate('')
    setAddedDate(toCalendarDate())
  }

  return (
    <section aria-labelledby="inventory-title" className="space-y-5">
      <Card className="border-stone-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle id="inventory-title" className="text-xl">Fridge inventory</CardTitle>
          <p className="text-sm text-stone-500">Add food, update dates, or filter items by what needs attention.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-3 rounded-xl bg-stone-50 p-4 sm:grid-cols-2 xl:grid-cols-5">
            <label className="text-xs font-medium text-stone-600 sm:col-span-2 xl:col-span-1">
              Food name
              <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Milk" className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="text-xs font-medium text-stone-600">
              Category
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900">
                {['dairy', 'eggs', 'meat', 'fish', 'bread', 'vegetable', 'fruit', 'ready_meal', 'condiment', 'leftovers'].map((value) => <option key={value} value={value}>{value.replace('_', ' ')}</option>)}
              </select>
            </label>
            <label className="text-xs font-medium text-stone-600">
              Added to fridge
              <input required type="date" value={addedDate} onChange={(event) => setAddedDate(event.target.value)} className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900" />
            </label>
            <label className="text-xs font-medium text-stone-600">
              Expiration date <span className="font-normal">(optional)</span>
              <input type="date" value={expiryDate} onChange={(event) => setExpiryDate(event.target.value)} className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900" />
            </label>
            <Button type="submit" className="mt-auto h-10 gap-2 bg-emerald-800 text-white hover:bg-emerald-900"><Plus size={16} /> Add food</Button>
          </form>

          <div className="mt-5 flex flex-wrap items-end gap-3">
            <label className="text-xs font-medium text-stone-500">Food name
              <input type="search" value={nameFilter} onChange={(event) => setNameFilter(event.target.value)} placeholder="Search name" className="mt-1 block w-36 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800" />
            </label>
            <label className="text-xs font-medium text-stone-500">Expiration date
              <input type="date" value={expiryFilter} onChange={(event) => setExpiryFilter(event.target.value)} className="mt-1 block rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800" />
            </label>
            <label className="text-xs font-medium text-stone-500">Sort by
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="mt-1 block rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800">
                <option value="expiry">Expiration date</option><option value="name">Food name</option><option value="category">Food category</option><option value="status">Food status</option>
              </select>
            </label>
            <label className="text-xs font-medium text-stone-500">Status
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="mt-1 block rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800">
                <option value="all">All statuses</option><option value="fresh">Fresh</option><option value="soon">Expiring soon</option><option value="tomorrow">Expires tomorrow</option><option value="expired">Expired</option><option value="unknown">Unknown</option>
              </select>
            </label>
            <label className="text-xs font-medium text-stone-500">Category
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="mt-1 block rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800">
                <option value="all">All categories</option>{categories.map((value) => <option key={value} value={value}>{value.replace('_', ' ')}</option>)}
              </select>
            </label>
            <span className="ml-auto pb-2 text-sm text-stone-500">{visibleItems.length} item{visibleItems.length === 1 ? '' : 's'}</span>
          </div>
        </CardContent>
      </Card>

      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
          <div className="mx-auto mb-3 w-fit rounded-full bg-emerald-50 p-3 text-emerald-800"><CalendarDays size={22} /></div>
          <h3 className="font-medium">{items.length ? 'No items match these filters' : 'Your fridge is ready to track'}</h3>
          <p className="mt-1 text-sm text-stone-500">Add an item above to see its predicted shelf life and reminders.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map((item) => {
            const predictedExpiry = estimateExpiryDate(item)
            const status = getExpiryStatus(predictedExpiry, now)
            const badge = statusDetails[status]

            return (
              <Card key={item.id} className="border-stone-200 bg-white shadow-sm">
                <CardHeader className="flex-row items-start justify-between gap-3">
                  <div className="min-w-0"><CardTitle className="truncate text-base">{item.name}</CardTitle><p className="mt-1 text-sm capitalize text-stone-500">{(item.category || 'other').replace('_', ' ')}</p></div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${badge.color}`}>{badge.label}</span>
                </CardHeader>
                <CardContent>
                  <p className="mb-3 text-sm text-stone-600">{getExpiryMessage(predictedExpiry, now)}</p>
                  <label className="block text-xs font-medium text-stone-500">Predicted expiration
                    <input aria-label={`Expiration date for ${item.name}`} type="date" value={predictedExpiry || ''} onChange={(event) => onExpiryChange(item.id, event.target.value)} className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900" />
                  </label>
                  <div className="mt-3 flex items-center justify-between text-xs text-stone-400"><span>Added {item.added_date || 'date unknown'}</span><button type="button" onClick={() => onRemove(item.id)} className="inline-flex items-center gap-1 rounded px-2 py-1 text-stone-500 hover:bg-red-50 hover:text-red-700" aria-label={`Remove ${item.name}`}><Trash2 size={14} /> Remove</button></div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default FridgeList
