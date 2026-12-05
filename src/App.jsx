import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import Notifications from '@/components/Notifications'
import FridgeList from '@/components/FridgeList'
import AddItem from '@/components/AddItem'
import { loadItems, addItem } from '@/lib/storage'


const App = () => {
  const [items, setItems] = useState(loadItems)
  const [adding, setAdding] = useState(false)

  const handleAdd = (item) => {
    setItems(addItem(item))
    setAdding(false)
    toast.success(`${item.name} added to the fridge`)
  }

  return (
    <div className="pb-24">
      <Notifications items={items} />
      <FridgeList items={items} />

      <Drawer open={adding} onOpenChange={setAdding}>
        <DrawerTrigger asChild>
          <Button size="lg" className="fixed inset-x-4 bottom-4 sm:inset-x-auto sm:right-4">
            Add item
          </Button>
        </DrawerTrigger>
        <DrawerContent className="h-[95dvh] data-[vaul-drawer-direction=bottom]:max-h-[95dvh]">
          <DrawerHeader>
            <DrawerTitle>Add item</DrawerTitle>
          </DrawerHeader>
          <div className="overflow-y-auto">
            <AddItem onAdd={handleAdd} />
          </div>
        </DrawerContent>
      </Drawer>
      <Toaster position="top-center" />
    </div>
  )
}

export default App
