import FridgeList from './components/FridgeList'
import { loadItems } from './lib/storage'



const App = () => {
  const items = loadItems()

  return (
    <>
      <FridgeList items={items} />
    </>
  )
}

export default App
