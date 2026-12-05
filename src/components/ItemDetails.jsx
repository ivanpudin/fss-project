import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle,
} from '@/components/ui/drawer'
import { getExpiryStatus } from '@/lib/expiry'
import {
  statusColors, getCategoryIcon, formatCategory, formatFullDate, getExpiryMessage,
} from '@/lib/itemDisplay'



const ItemDetails = ({ item, open, onOpenChange }) => {
  if (!item) {
    return null
  }

  const status = getExpiryStatus(item.expiry_date)
  const CategoryIcon = getCategoryIcon(item.category)

  const handleOpened = () => {
    toast.success(`${item.name} marked as opened`)
  }

  const handleRemoved = (text) => {
    toast.success(`${item.name} ${text}`)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <div className="mx-auto w-full max-w-md">
          <DrawerHeader>
            <div className="mx-auto mb-2 flex size-24 items-center justify-center overflow-hidden rounded-lg bg-muted">
              {item.image_url ? (
                <img src={item.image_url} alt={item.name} className="size-full object-contain" />
              ) : (
                <CategoryIcon className="size-12 text-muted-foreground" />
              )}
            </div>
            <DrawerTitle>{item.name}</DrawerTitle>
            <DrawerDescription>{formatCategory(item.category)}</DrawerDescription>
          </DrawerHeader>

          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-4 text-sm my-8">
            <dt className="text-muted-foreground">Expires</dt>
            <dd className="flex flex-wrap items-center gap-2">
              {formatFullDate(item.expiry_date)}
              <Badge className={statusColors[status]}>{getExpiryMessage(item.expiry_date)}</Badge>
            </dd>

            <dt className="text-muted-foreground">Added</dt>
            <dd>{formatFullDate(item.added_date)}</dd>

            {item.opened_date && (
              <>
                <dt className="text-muted-foreground">Opened</dt>
                <dd>{formatFullDate(item.opened_date)}</dd>
              </>
            )}
          </dl>

          <DrawerFooter>
            {!item.opened_date && (
              <Button variant="outline" onClick={handleOpened}>Mark opened</Button>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => handleRemoved('marked as eaten')}>Eaten</Button>
              <Button variant="destructive" onClick={() => handleRemoved('marked as wasted')}>Wasted</Button>
            </div>
            <Button variant="ghost" className="text-muted-foreground" onClick={() => handleRemoved('deleted')}>
              Delete
            </Button>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

export default ItemDetails
