import { createWorker, PSM } from 'tesseract.js'
import { today } from '@/lib/expiry'



export const SCAN_BOX = { left: 0.1, top: 0.42, width: 0.8, height: 0.16 }

export const startCamera = async (videoElement) => {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
  })

  videoElement.srcObject = stream
  await videoElement.play()

  return () => {
    for (const track of stream.getTracks()) {
      track.stop()
    }
  }
}

const captureScanBox = (videoElement) => {
  const sourceX = videoElement.videoWidth * SCAN_BOX.left
  const sourceY = videoElement.videoHeight * SCAN_BOX.top
  const sourceWidth = videoElement.videoWidth * SCAN_BOX.width
  const sourceHeight = videoElement.videoHeight * SCAN_BOX.height

  const canvas = document.createElement('canvas')
  canvas.width = sourceWidth * 2
  canvas.height = sourceHeight * 2

  canvas.getContext('2d').drawImage(
    videoElement,
    sourceX, sourceY, sourceWidth, sourceHeight,
    0, 0, canvas.width, canvas.height
  )

  return canvas
}

const pad = (number) => String(number).padStart(2, '0')

const isValidDate = (year, month, day) => {
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

// finds dates like 12.03.2026, 12.3.26, 12/03/2026, 12.03
// returns as 'YYYY-MM-DD', or null
export const parseExpiryDate = (text) => {
  const normalized = text
    .replaceAll(' ', '')
    .replaceAll('/', '.')
    .replaceAll('-', '.')

  const lines = normalized.split('\n')
  const found = []

  // '12.03.2026' -> ['12', '03', '2026'], '12.03.' -> ['12', '03']
  for (const line of lines) {
    const parts = line.split('.').filter((part) => part !== '')

    if (parts.length < 2 || parts.length > 3) {
      continue
    }

    const dayText = parts[0]
    const monthText = parts[1]
    const yearText = parts[2]

    if (dayText.length > 2 || monthText.length > 2) {
      continue
    }

    if (yearText && yearText.length !== 2 && yearText.length !== 4) {
      continue
    }

    const day = Number(dayText)
    const month = Number(monthText)

    let year = new Date().getFullYear()
    if (yearText && yearText.length === 2) {
      year = 2000 + Number(yearText)
    } else if (yearText) {
      year = Number(yearText)
    }

    // no year printed and the date has passed this year -> next year
    if (!yearText && `${year}-${pad(month)}-${pad(day)}` < today()) {
      year = year + 1
    }

    if (isValidDate(year, month, day)) {
      found.push(`${year}-${pad(month)}-${pad(day)}`)
    }
  }

  if (found.length === 0) {
    return null
  }

  found.sort()
  return found[found.length - 1]
}

export const readExpiryDate = async (videoElement) => {
  const worker = await createWorker('eng')
  await worker.setParameters({
    tessedit_char_whitelist: '0123456789./-',
    tessedit_pageseg_mode: PSM.SINGLE_LINE,
  })

  const result = await worker.recognize(captureScanBox(videoElement))
  await worker.terminate()

  return parseExpiryDate(result.data.text)
}
