import * as ort from 'onnxruntime-web'
import columns from '../../model/model_columns.json'
import { getDaysUntilExpiry, today } from '@/lib/expiry'



let modelPromise = null
const loadModel = () => {
  if (modelPromise === null) {
    modelPromise = ort.InferenceSession.create('/model.onnx')
  }
  return modelPromise
}

const getWeekday = () => {
  const jsDay = new Date().getDay()

  if (jsDay === 0) {
    return 6
  }
  return jsDay - 1
}

// model_columns.json
const buildFeatures = (item) => {
  const values = {
    days_left: getDaysUntilExpiry(item.expiry_date),
    opened: item.opened_date && item.opened_date < today() ? 1 : 0,
    days_since_added: -getDaysUntilExpiry(item.added_date),
    weekday: getWeekday(),
  }

  const row = []
  for (const column of columns) {
    if (column.startsWith('category_')) {
      row.push(column === `category_${item.category}` ? 1 : 0)
    } else {
      row.push(values[column])
    }
  }

  return row
}

// 2 day rule is handled by the app, what's beyond that we handle with the model
const predictAtRisk = async (items) => {
  const candidates = items.filter((item) => getDaysUntilExpiry(item.expiry_date) > 2)

  if (candidates.length === 0) {
    return []
  }

  const model = await loadModel()

  const data = []
  for (const item of candidates) {
    data.push(...buildFeatures(item))
  }

  const shape = [candidates.length, columns.length]
  const input = new ort.Tensor('float32', Float32Array.from(data), shape)

  const inputName = model.inputNames[0]
  const results = await model.run({ [inputName]: input })

  // outputNames[0] - labels. outputNames[1] - probabilities
  const probabilities = results[model.outputNames[1]].data

  // probabilites that are inside outputNames[1] originally supposed to be in a form of a
  // multidimensional matrix, but they arrive in a form of a single dimensional array
  // e.g.
  // [0.80, 0.20]
  // [0.35, 0.65]
  // [0.55, 0.45]
  // arrives as  [ 0.80, 0.20, 0.35, 0.65, 0.55, 0.45 ]
  // each item pair starts at i * 2
  // eaten is the first number, wasted is the second, so the end index should be i * 2 + 1
  const ids = []
  for (let i = 0; i < candidates.length; i++) {
    const wastedProbability = probabilities[i * 2 + 1]

    if (wastedProbability > 0.5) {
      ids.push(candidates[i].id)
    }
  }

  return ids
}


let queue = Promise.resolve()

export const getAtRiskIds = (items) => {
  const result = queue.then(() => predictAtRisk(items))
  queue = result.catch(() => {})
  return result
}
