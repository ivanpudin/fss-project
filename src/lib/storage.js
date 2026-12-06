import history from '../../data/fridge_history.json'

const KEY = "fridge_items"

export const loadItems = () => {
  const saved = localStorage.getItem(KEY)

  if (saved === null) {
    localStorage.setItem(KEY, JSON.stringify(history))
    return history
  }

  return JSON.parse(saved)
}

export const saveItems = (items) => {
  localStorage.setItem(KEY, JSON.stringify(items))
}

// Adds a new item with the next free id. Returns the updated list.
export const addItem = (item) => {
  const items = loadItems()

  let maxId = 0
  for (const i of items) {
    if (i.id > maxId) maxId = i.id
  }
  const id = maxId + 1
  
  const updated = [...items, { ...item, id }]
  saveItems(updated)
  return updated
}


export const updateItem = (id, changes) => {
  const items = loadItems()

  const oldItem = items.find((item) => item.id === id)
  const newItem = { ...oldItem, ...changes }
  const otherItems = items.filter((item) => item.id !== id)

  const updated = [...otherItems, newItem]

  saveItems(updated)
  return updated
}

export const deleteItem = (id) => {
  const items = loadItems()

  const updated = items.filter((item) => item.id !== id)

  saveItems(updated)
  return updated
}
