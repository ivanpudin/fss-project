import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import BarcodeScanner from '@/components/BarcodeScanner'
import { lookupBarcode, isValidBarcode } from '@/lib/openFoodFacts'

const CATEGORIES = [
  'dairy', 'eggs', 'meat', 'fish', 'bread',
  'vegetable', 'fruit', 'ready_meal', 'condiment', 'leftovers',
]

const today = () => new Date().toISOString().slice(0, 10)

const inputClass = 'w-full rounded-md border px-2 py-1.5 text-sm'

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
    setMessage({ type: 'info', text: 'Item added to the fridge.' })
  }

  return (
    <Card className="m-4">
      <CardHeader>
        <CardTitle>Add item</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        {scanning ? (
          <BarcodeScanner onDetected={handleScanned} onClose={() => setScanning(false)} />
        ) : (
          <>
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="barcode">Barcode</label>
              <div className="flex gap-2">
                <input
                  id="barcode"
                  className={inputClass}
                  inputMode="numeric"
                  placeholder="e.g. 6411401012345"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                />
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

            {imageUrl && <img src={imageUrl} alt={name} className="h-24 object-contain" />}

            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="name">Name</label>
              <input id="name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="category">Category</label>
              <select id="category" className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Select…</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c.replace('_', ' ')}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="expiry">Expiry date</label>
              {/* TODO (T08): expiry date scanner can fill this field */}
              <input id="expiry" type="date" className={inputClass} value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
            </div>

            {message && (
              <p className={`rounded-md p-3 text-sm ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-800'}`}>
                {message.text}
              </p>
            )}

            <Button className="w-full" onClick={handleSubmit}>Add to fridge</Button>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default AddItem
