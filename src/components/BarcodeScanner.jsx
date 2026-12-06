import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { startBarcodeScan, cameraErrorMessage } from '@/lib/barcode'

// Camera view that reads a barcode. onDetected(code) is called once.
const BarcodeScanner = ({ onDetected, onClose }) => {
  const videoRef = useRef(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let stop = null
    let cancelled = false

    startBarcodeScan(videoRef.current, onDetected)
      .then((stopFn) => {
        // the component may already be closed by the time the camera is ready
        if (cancelled) stopFn()
        else stop = stopFn
      })
      .catch((err) => setError(cameraErrorMessage(err)))

    return () => {
      cancelled = true
      if (stop) stop()
    }
    // onDetected is intentionally not a dependency: the camera must start only once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div>
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : (
        <>
          <video ref={videoRef} className="aspect-[4/3] w-full rounded-md bg-black object-cover" muted playsInline />
          <p className="mt-2 text-sm text-muted-foreground">Point the camera at the barcode.</p>
        </>
      )}
      <Button variant="outline" className="mt-3 w-full" onClick={onClose}>
        Cancel
      </Button>
    </div>
  )
}

export default BarcodeScanner
