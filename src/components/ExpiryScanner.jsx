import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cameraErrorMessage } from '@/lib/barcode'
import { startCamera, readExpiryDate, SCAN_BOX } from '@/lib/ocr'



const ExpiryScanner = ({ onDetected, onClose }) => {
  const videoRef = useRef(null)
  const [error, setError] = useState(null)
  const [reading, setReading] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    let stop = null
    let cancelled = false

    startCamera(videoRef.current)
      .then((stopFn) => {
        if (cancelled) {
          stopFn()
        } else {
          stop = stopFn
        } 
      })
      .catch((err) => setError(cameraErrorMessage(err)))

    return () => {
      cancelled = true
      if (stop) {
        stop()
      }
    }
  }, [])

  const handleCapture = async () => {
    setReading(true)
    setMessage(null)

    try {
      const date = await readExpiryDate(videoRef.current)

      if (date) {
        onDetected(date)
      } else {
        setMessage('Could not read the date. Try again or enter it manually.')
      }
    } catch {
      setMessage('Could not read the date. Try again or enter it manually.')
    } finally {
      setReading(false)
    }
  }

  return (
    <div>
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : (
        <>
          <div className="relative mx-auto w-fit">
            <video ref={videoRef} className="block max-h-[50dvh] max-w-full rounded-md bg-black" muted playsInline />
            <div
              className="pointer-events-none absolute rounded-md border-2 border-white"
              style={{
                left: `${SCAN_BOX.left * 100}%`,
                top: `${SCAN_BOX.top * 100}%`,
                width: `${SCAN_BOX.width * 100}%`,
                height: `${SCAN_BOX.height * 100}%`,
              }}
            />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Fit the date inside the box. Keep the phone far enough away that the date is sharp.
          </p>

          {message && (
            <Alert variant="destructive" className="mt-3">
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}

          <Button className="mt-3 w-full" disabled={reading} onClick={handleCapture}>
            {reading ? 'Reading…' : 'Capture'}
          </Button>
        </>
      )}
      <Button variant="outline" className="mt-3 w-full" onClick={onClose}>
        Cancel
      </Button>
    </div>
  )
}

export default ExpiryScanner
