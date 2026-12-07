import { useState } from 'react'
import { Refrigerator } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import ItemDetails from '@/components/ItemDetails'
import { getActiveItems, getExpiryStatus } from '@/lib/expiry'
import {
  statusColors, getCategoryIcon, formatCategory, formatShortDate, getExpiryMessage,
} from '@/lib/itemDisplay'



const VISIBLE_ITEMS = 16

const FridgeList = ({ items, onUpdate, onDelete }) => {
  const [showAll, setShowAll] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const openDetails = (item) => {
    setSelectedItem(item)
    setDetailsOpen(true)
  }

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
        <div className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground">
          <Refrigerator className="size-10" />
          <p>Your fridge is empty.</p>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {visible.map((item) => {
          const status = getExpiryStatus(item.expiry_date)
          const CategoryIcon = getCategoryIcon(item.category)

          return (
            <Card
              key={item.id}
              onClick={() => openDetails(item)}
              className="relative cursor-pointer flex-row items-center gap-3 p-3 transition-colors active:bg-muted sm:flex-col sm:items-stretch"
            >
              <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted sm:aspect-square sm:size-auto sm:w-full">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} className="size-full object-contain" />
                ) : (
                  <CategoryIcon className="size-6 text-muted-foreground sm:size-12" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <CardTitle className="line-clamp-1 text-sm sm:line-clamp-2 sm:min-h-10" title={item.name}>
                  {item.name}
                </CardTitle>
                <CardDescription className="text-xs">
                  {formatCategory(item.category)} · {formatShortDate(item.expiry_date)}
                </CardDescription>
              </div>

              <Badge className={`shrink-0 sm:absolute sm:top-5 sm:right-5 ${statusColors[status]}`}>
                {getExpiryMessage(item.expiry_date)}
              </Badge>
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

      <ItemDetails
        item={selectedItem}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onUpdate={onUpdate}
        onDelete={onDelete}
      />
    </div>
  )
}

export default FridgeList
