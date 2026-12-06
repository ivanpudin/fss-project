import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import BarcodeScanner from '@/components/BarcodeScanner'
import { lookupBarcode, isValidBarcode } from '@/lib/openFoodFacts'
import { formatCategory } from '@/lib/itemDisplay'

const CATEGORIES = [
  'dairy', 'eggs', 'meat', 'fish', 'bread',
  'vegetable', 'fruit', 'ready_meal', 'condiment', 'leftovers',
]

// const today = () => new Date().toISOString().slice(0, 10)

// .toISOString() gave UTC time for every user, regardless of a timezone.
// now it considers timezone
const today = () => {
  const now = new Date()

  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const day = now.getDate()

  const monthText = String(month).padStart(2, '0')
  const dayText = String(day).padStart(2, '0')

  return `${year}-${monthText}-${dayText}`
}

// Add item form: scan or type a barcode, or fill everything in manually.
// onAdd(item) receives the new item (without id, storage adds it).
const AddItem = ({ onAdd }) => {
  const [barcode, setBarcode] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [imageUrl, setImageUrl] = useState(null)

  const [scanning, setScanning] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null) // { type: 'error' | 'info', text }

  const lookup = async (code) => {
    setLoading(true)
    setMessage(null)
    try {
      const product = await lookupBarcode(code)
      if (!product) {
        setMessage({ type: 'info', text: 'Product not found. Please fill in the details manually.' })
        return
      }
      setName(product.name)
      if (product.category) setCategory(product.category)
      setImageUrl(product.image_url)
      setMessage({ type: 'info', text: 'Product found. Check the details and add the expiry date.' })
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Lookup failed. Fill in the details manually.' })
    } finally {
      setLoading(false)
    }
  }

  const handleScanned = (code) => {
    setScanning(false)
    setBarcode(code)
    lookup(code)
  }

  const reset = () => {
    setBarcode('')
    setName('')
    setCategory('')
    setExpiryDate('')
    setImageUrl(null)
  }

  const handleSubmit = () => {
    if (!name.trim() || !category || !expiryDate) {
      setMessage({ type: 'error', text: 'Name, category and expiry date are required.' })
      return
    }

    onAdd({
      name: name.trim(),
      category,
      barcode: barcode.trim() || null,
      added_date: today(),
      expiry_date: expiryDate,
      opened_date: null,
      removed_date: null,
      outcome: null,
      consumed_by: null,
      dish_id: null,
      image_url: imageUrl,
    })

    reset()
  }

  return (
    <div className="space-y-3 px-4 pb-4">
      {scanning ? (
        <BarcodeScanner onDetected={handleScanned} onClose={() => setScanning(false)} />
      ) : (
        <>
          <div className="space-y-1">
            <Label htmlFor="barcode">Barcode</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="barcode"
                inputMode="numeric"
                placeholder="e.g. 6411401012345"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2 sm:flex">
                <Button variant="outline" onClick={() => setScanning(true)}>Scan</Button>
                <Button
                  variant="outline"
                  disabled={loading || !isValidBarcode(barcode.trim())}
                  onClick={() => lookup(barcode)}
                >
                  {loading ? 'Looking up…' : 'Look up'}
                </Button>
              </div>
            </div>
          </div>

          {imageUrl && <img src={imageUrl} alt={name} className="h-24 object-contain" />}

          <div className="space-y-1">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="space-y-1">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="category" className="w-full">
                <SelectValue placeholder="Select…" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{formatCategory(c)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="expiry">Expiry date</Label>
            {/* TODO (T08): expiry date scanner can fill this field */}
            <Input id="expiry" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
          </div>

          {message && (
            <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
              <AlertDescription>{message.text}</AlertDescription>
            </Alert>
          )}

          <Button className="w-full" onClick={handleSubmit}>Add to fridge</Button>
        </>
      )}
    </div>
  )
}

export default AddItem
