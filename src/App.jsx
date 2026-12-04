import FridgeList from './components/FridgeList'
import Notifications from './components/Notifications'
import { loadItems } from './lib/storage'

const App = () => {
  const items = loadItems()

  return (
    <>
      <Notifications items={items} />
      <FridgeList items={items} />
    </>
  )
}

export default App
