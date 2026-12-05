import { useState } from 'react'
import AddItem from './components/AddItem'
import FridgeList from './components/FridgeList'
import Notifications from './components/Notifications'
import { loadItems, addItem } from './lib/storage'

const App = () => {
  const [items, setItems] = useState(loadItems)

  return (
    <>
      <Notifications items={items} />
      <AddItem onAdd={(item) => setItems(addItem(item))} />
      <FridgeList items={items} />
    </>
  )
}

export default App
