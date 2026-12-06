import { createWorker, PSM } from 'tesseract.js'
import { today } from '@/lib/expiry'



export const SCAN_BOX = { left: 0.1, top: 0.3, width: 0.8, height: 0.4 }

export const startCamera = async (video) => {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
  })

  video.srcObject = stream
  await video.play()

  return () => {
    for (const track of stream.getTracks()) {
      track.stop()
    }
  }
}

const captureScanBox = (video) => {
  const scale = Math.max(video.clientWidth / video.videoWidth, video.clientHeight / video.videoHeight)
  const visibleWidth = video.clientWidth / scale
  const visibleHeight = video.clientHeight / scale

  const x = (video.videoWidth - visibleWidth) / 2 + visibleWidth * SCAN_BOX.left
  const y = (video.videoHeight - visibleHeight) / 2 + visibleHeight * SCAN_BOX.top
  const width = visibleWidth * SCAN_BOX.width
  const height = visibleHeight * SCAN_BOX.height

  const canvas = document.createElement('canvas')
  canvas.width = width * 2
  canvas.height = height * 2
  canvas.getContext('2d').drawImage(video, x, y, width, height, 0, 0, canvas.width, canvas.height)

  return canvas
}

// blur for dotted exp dates. tesseract performs poorly on them
const blur = (source) => {
  const small = document.createElement('canvas')
  small.width = source.width / 4
  small.height = source.height / 4
  small.getContext('2d').drawImage(source, 0, 0, small.width, small.height)

  const canvas = document.createElement('canvas')
  canvas.width = source.width
  canvas.height = source.height
  canvas.getContext('2d').drawImage(small, 0, 0, canvas.width, canvas.height)

  return canvas
}

const pad = (number) => String(number).padStart(2, '0')

const toDate = (text) => {
  let cleaned = ''
  for (const char of text) {
    if ('0123456789./-'.includes(char)) {
      cleaned += char
    }
  }

  cleaned = cleaned
    .replaceAll('/', '.')
    .replaceAll('-', '.')

  // '01.07.2027' -> ['01', '07', '2027'], '01.07.' -> ['01', '07']
  const parts = cleaned.split('.').filter((part) => part !== '')
  if (parts.length < 2 || parts.length > 3) {
    return null
  }

  const [dayText, monthText, yearText = ''] = parts
  if (dayText.length > 2 || monthText.length > 2) {
    return null
  }
  if (![0, 2, 4].includes(yearText.length)) {
    return null
  }

  const day = Number(dayText)
  const month = Number(monthText)

  let year = new Date().getFullYear()
  if (yearText.length === 2) {
    year = 2000 + Number(yearText)
  }
  if (yearText.length === 4) {
    year = Number(yearText)
  }

  const dateText = `${year}-${pad(month)}-${pad(day)}`
  // no year printed and the date has passed this year -> next year
  if (yearText === '' && dateText < today()) {
    year += 1
  }

  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null
  }

  return `${year}-${pad(month)}-${pad(day)}`
}

const parseExpiryDate = (text) => {
  const found = []

  for (const line of text.split('\n')) {
    const words = line.split(' ')
    const wholeLine = line.replaceAll(' ', '')
    const candidates = [wholeLine, ...words]

    for (const candidate of candidates) {
      const date = toDate(candidate)
      if (date) {
        found.push(date)
      }
    }
  }

  found.sort()
  return found.at(-1) ?? null
}

export const readExpiryDate = async (video) => {
  const worker = await createWorker('eng')
  await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT })

  const image = captureScanBox(video)

  // first the photo as it is, then a blurred version for dots
  let result = await worker.recognize(image)
  let date = parseExpiryDate(result.data.text)

  if (date === null) {
    result = await worker.recognize(blur(image))
    date = parseExpiryDate(result.data.text)
  }

  await worker.terminate()
  return date
}
