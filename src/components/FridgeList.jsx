import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const VISIBLE_ITEMS = 8



const FridgeList = ({ items }) => {
  const [showAll, setShowAll] = useState(false)

  // sort by exp date
  let visible = [...items].sort((a, b) => b.expiry_date.localeCompare(a.expiry_date))
  if (!showAll) {
    // display only 8 on the page and hide rest behind the dropdown
    visible = visible.slice(0, VISIBLE_ITEMS)
  }

  return (
    <div className="p-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((item) => (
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
              <p>Expires: {item.expiry_date}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {items.length > VISIBLE_ITEMS && (
        <Button
          variant="outline"
          className="mt-4 w-full"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? 'Show less' : `Show all (${items.length})`}
        </Button>
      )}
    </div>
  )
}

export default FridgeList
