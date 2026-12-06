// Barcode scanning from the camera with ZXing (T07).
import { BrowserMultiFormatReader } from '@zxing/browser'
import { BarcodeFormat, DecodeHintType } from '@zxing/library'

// Only food-product formats; fewer formats = faster and fewer false reads
const hints = new Map()
hints.set(DecodeHintType.POSSIBLE_FORMATS, [
  BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8,
  BarcodeFormat.UPC_A,
  BarcodeFormat.UPC_E,
])

// Starts the camera in <video> and calls onDetected(text) once for the first barcode.
// Returns a function that stops the camera.
export const startBarcodeScan = async (videoElement, onDetected) => {
  const reader = new BrowserMultiFormatReader(hints)
  let done = false

  const controls = await reader.decodeFromVideoDevice(undefined, videoElement, (result, error, scanControls) => {
    // the callback also fires with an error on every frame without a barcode: ignore those
    if (result && !done) {
      done = true
      scanControls.stop()
      onDetected(result.getText())
    }
  })

  return () => controls.stop()
}

// Human-readable message for camera errors
export const cameraErrorMessage = (error) => {
  if (error?.name === 'NotAllowedError') return 'Camera permission was denied. Allow it in your browser, or type the barcode.'
  if (error?.name === 'NotFoundError') return 'No camera found. Type the barcode instead.'
  return 'Could not start the camera. Type the barcode instead.'
}
