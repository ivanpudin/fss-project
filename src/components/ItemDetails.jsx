import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle,
} from '@/components/ui/drawer'
import { getExpiryStatus, today } from '@/lib/expiry'
import {
  statusColors, getCategoryIcon, formatCategory, formatFullDate, getExpiryMessage,
} from '@/lib/itemDisplay'
import { estimateExpiryDate } from '@/lib/ai'



const ItemDetails = ({ item, open, onOpenChange, onUpdate, onDelete }) => {
  if (!item) {
    return null
  }

  const status = getExpiryStatus(item.expiry_date)
  const CategoryIcon = getCategoryIcon(item.category)

  const handleOpened = async () => {
    onOpenChange(false)

    const changes = { opened_date: today() }
    try {
      const openedExpiry = await estimateExpiryDate(item.name, item.category, true)

      if (openedExpiry && openedExpiry < item.expiry_date) {
        changes.expiry_date = openedExpiry
      }
    } catch {
      // keep old
    }

    onUpdate(item.id, changes)
    toast.success(`${item.name} marked as opened`)
  }

  const handleEaten = () => {
    onUpdate(item.id, { removed_date: today(), outcome: 'eaten' })
    toast.success(`${item.name} marked as eaten`)
    onOpenChange(false)
  }

  const handleWasted = () => {
    onUpdate(item.id, { removed_date: today(), outcome: 'wasted' })
    toast.success(`${item.name} marked as wasted`)
    onOpenChange(false)
  }

  const handleDelete = () => {
    onDelete(item.id)
    toast.success(`${item.name} deleted`)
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
              <Button onClick={handleEaten}>Eaten</Button>
              <Button variant="destructive" onClick={handleWasted}>Wasted</Button>
            </div>
            <Button variant="ghost" className="text-muted-foreground" onClick={handleDelete}>
              Delete
            </Button>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

export default ItemDetails
