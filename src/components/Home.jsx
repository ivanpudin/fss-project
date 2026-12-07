import { useState } from 'react'
import { Link } from 'react-router'
import { History } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import Notifications from '@/components/Notifications'
import FridgeList from '@/components/FridgeList'
import AddItem from '@/components/AddItem'
import Recipe from '@/components/Recipe'



const Home = ({ items, onAdd, onUpdate, onDelete }) => {
  const [adding, setAdding] = useState(false)
  const [suggesting, setSuggesting] = useState(false)

  const handleAdd = (item) => {
    onAdd(item)
    setAdding(false)
  }

  return (
    <div className="pb-24 animate-in fade-in slide-in-from-left-8 duration-200">
      <header className="flex items-center justify-between px-4 pt-4">
        <h1 className="text-lg font-semibold">Fridge</h1>

        <Button variant="ghost" size="icon" asChild>
          <Link to="/history" aria-label="History">
            <History />
          </Link>
        </Button>
      </header>

      <Notifications items={items} />
      <FridgeList items={items} onUpdate={onUpdate} onDelete={onDelete} />

      <div className="fixed inset-x-4 bottom-4 grid grid-cols-2 gap-2 sm:inset-x-auto sm:right-4">
        <Drawer open={adding} onOpenChange={setAdding}>
          <DrawerTrigger asChild>
            <Button size="lg">Add item</Button>
          </DrawerTrigger>
          <DrawerContent className="h-[95dvh] data-[vaul-drawer-direction=bottom]:max-h-[95dvh]">
            <DrawerHeader>
              <DrawerTitle>Add item</DrawerTitle>
            </DrawerHeader>
            <div className="flex-1 overflow-y-auto">
              <AddItem onAdd={handleAdd} />
            </div>
          </DrawerContent>
        </Drawer>

        <Drawer open={suggesting} onOpenChange={setSuggesting}>
          <DrawerTrigger asChild>
            <Button size="lg" variant="outline">Suggest recipe</Button>
          </DrawerTrigger>
          <DrawerContent className="h-[95dvh] data-[vaul-drawer-direction=bottom]:max-h-[95dvh]">
            <DrawerHeader>
              <DrawerTitle>Recipe</DrawerTitle>
            </DrawerHeader>
            <div className="flex-1 overflow-y-auto">
              <Recipe items={items} />
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  )
}

export default Home
