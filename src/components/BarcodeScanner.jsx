import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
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
    <div className="rounded-lg border p-3">
      {error ? (
        <p className="mb-3 rounded-md bg-red-100 p-3 text-sm text-red-700">{error}</p>
      ) : (
        <>
          <video ref={videoRef} className="w-full rounded-md bg-black" muted playsInline />
          <p className="mt-2 text-sm text-gray-500">Point the camera at the barcode.</p>
        </>
      )}
      <Button variant="outline" className="mt-3 w-full" onClick={onClose}>
        Cancel
      </Button>
    </div>
  )
}

export default BarcodeScanner
