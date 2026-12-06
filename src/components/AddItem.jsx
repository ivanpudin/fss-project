import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { lookupBarcode, isValidBarcode } from '@/lib/openFoodFacts'
import { formatCategory } from '@/lib/itemDisplay'
import { today } from '@/lib/expiry'
import { estimateExpiryDate } from '@/lib/ai'
import BarcodeScanner from '@/components/BarcodeScanner'
import ExpiryScanner from '@/components/ExpiryScanner'

const CATEGORIES = [
  'dairy', 'eggs', 'meat', 'fish', 'bread',
  'vegetable', 'fruit', 'ready_meal', 'condiment', 'leftovers',
]

// .toISOString() gave UTC time for every user, regardless of a timezone.
// functionality moved to expiry.js
// const today = () => new Date().toISOString().slice(0, 10)



// Add item form: scan or type a barcode, or fill everything in manually.
// onAdd(item) receives the new item (without id, storage adds it).
const AddItem = ({ onAdd }) => {
  const [barcode, setBarcode] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [imageUrl, setImageUrl] = useState(null)

  const [scanning, setScanning] = useState(false)
  const [scanningDate, setScanningDate] = useState(false)
  const [loading, setLoading] = useState(false)
  const [estimating, setEstimating] = useState(false)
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

  const handleDateScanned = (date) => {
    setScanningDate(false)
    setExpiryDate(date)
    setMessage({ type: 'info', text: 'Date found. Check that it is correct.' })
  }

  const handleEstimate = async () => {
    setEstimating(true)
    setMessage(null)

    try {
      const date = await estimateExpiryDate(name.trim(), category)

      if (date === null) {
        setMessage({ type: 'error', text: 'Product not recognised. Check the name or enter the date manually.' })
        return
      }

      setExpiryDate(date)
      setMessage({ type: 'info', text: 'Date estimated. If the package has a date, use that instead.' })

    } catch {
      setMessage({ type: 'error', text: 'Could not estimate the date. Enter it manually.' })

    } finally {
      setEstimating(false)
      
    }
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
    <div className="flex min-h-full flex-col gap-3 px-4 pb-4">
      {scanning && (
        <BarcodeScanner onDetected={handleScanned} onClose={() => setScanning(false)} />
      )}

      {scanningDate && (
        <ExpiryScanner onDetected={handleDateScanned} onClose={() => setScanningDate(false)} />
      )}

      {!scanning && !scanningDate && (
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
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input id="expiry" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
              <div className="grid grid-cols-2 gap-2 sm:flex">
                <Button variant="outline" onClick={() => setScanningDate(true)}>Scan</Button>
                <Button
                  variant="outline"
                  disabled={estimating || !name.trim() || !category}
                  onClick={handleEstimate}
                >
                  {estimating ? 'Estimating…' : 'Estimate'}
                </Button>
              </div>
            </div>
          </div>

          {message && (
            <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
              <AlertDescription>{message.text}</AlertDescription>
            </Alert>
          )}

          <Button className="mt-auto w-full" onClick={handleSubmit}>Add to fridge</Button>
        </>
      )}
    </div>
  )
}

export default AddItem
