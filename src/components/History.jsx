import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getCategoryIcon, formatCategory, formatShortDate } from '@/lib/itemDisplay'



const VISIBLE_ITEMS = 16

const History = ({ items }) => {
  const [showAll, setShowAll] = useState(false)

  const removed = items.filter((item) => item.removed_date).reverse()
  
  const sorted = removed.sort((a, b) => b.removed_date.localeCompare(a.removed_date))

  let visible = sorted
  if (!showAll) {
    visible = visible.slice(0, VISIBLE_ITEMS)
  }

  return (
    <div className="p-4 animate-in fade-in slide-in-from-right-8 duration-200">
      <header className="mb-4 flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/" aria-label="Back">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="text-lg font-semibold">History</h1>
      </header>

      {sorted.length === 0 && (
        <p className="py-10 text-center text-muted-foreground">No items yet.</p>
      )}

      <div className="grid gap-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {visible.map((item) => {
          const CategoryIcon = getCategoryIcon(item.category)

          return (
            <Card
              key={item.id}
              className="relative flex-row items-center gap-3 p-3 sm:flex-col sm:items-stretch"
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
                  {formatCategory(item.category)} · {formatShortDate(item.removed_date)}
                </CardDescription>
              </div>

              <Badge
                variant={item.outcome === 'wasted' ? 'destructive' : 'secondary'}
                className="shrink-0 sm:absolute sm:top-5 sm:left-5"
              >
                {item.outcome === 'wasted' ? 'Wasted' : 'Eaten'}
              </Badge>
            </Card>
          )
        })}
      </div>

      {sorted.length > VISIBLE_ITEMS && (
        <Button
          variant="outline"
          className="mt-4 w-full"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? 'Show less' : `Show all (${sorted.length})`}
        </Button>
      )}
    </div>
  )
}

export default History
