import { useState } from 'react'
import { Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { Toaster } from '@/components/ui/sonner'
import Home from '@/components/Home'
import History from '@/components/History'
import { loadItems, addItem, updateItem, deleteItem } from '@/lib/storage'



const App = () => {
  const [items, setItems] = useState(loadItems)

  const handleAdd = (item) => {
    setItems(addItem(item))
    toast.success(`${item.name} added to the fridge`)
  }

  const handleUpdate = (id, changes) => {
    setItems(updateItem(id, changes))
  }

  const handleDelete = (id) => {
    setItems(deleteItem(id))
  }

  return (
    <>
      <Routes>
        <Route path="/" element={<Home items={items} onAdd={handleAdd} onUpdate={handleUpdate} onDelete={handleDelete} />} />
        <Route path="/history" element={<History items={items} />} />
      </Routes>
      <Toaster position="top-center" />
    </>
  )
}

export default App