import history from '../../data/fridge_history.json'



export const loadItems = () => {
  const saved = localStorage.getItem("fridge_items")

  if (saved === null) {
    localStorage.setItem("fridge_items", JSON.stringify(history))
    return history
  }

  return JSON.parse(saved)
}
