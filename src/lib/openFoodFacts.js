// Barcode lookup with the OpenFoodFacts API (T03).
// lookupBarcode("6411401012345") -> { barcode, name, category, image_url } or null

const API_URL = 'https://world.openfoodfacts.org/api/v2/product'
const FIELDS = 'product_name,brands,categories_tags,image_front_small_url,image_front_url'

// OpenFoodFacts category tags -> the app's categories (see data/DATA_README.md).
// Order matters: the first match wins, so specific words come before general ones.
const CATEGORY_RULES = [
  ['eggs', ['en:eggs', 'en:egg']],
  ['fish', ['en:fishes', 'en:fish', 'en:seafood', 'en:herrings', 'en:salmon']],
  ['meat', ['en:meats', 'en:meat', 'en:sausages', 'en:hams', 'en:poultry', 'en:bacon', 'en:beef', 'en:pork']],
  ['dairy', ['en:dairies', 'en:dairy', 'en:milks', 'en:cheeses', 'en:yogurts', 'en:butters', 'en:creams', 'en:fermented-milk-products']],
  ['bread', ['en:breads', 'en:bread', 'en:bakery-products']],
  ['fruit', ['en:fruits', 'en:fruit', 'en:fresh-fruits', 'en:berries']],
  ['vegetable', ['en:vegetables', 'en:vegetable', 'en:fresh-vegetables', 'en:salads']],
  ['ready_meal', ['en:meals', 'en:ready-meals', 'en:prepared-meals', 'en:pizzas', 'en:soups']],
  ['condiment', ['en:condiments', 'en:sauces', 'en:spreads', 'en:dressings', 'en:ketchup', 'en:mustards']],
]

export const mapCategory = (tags = []) => {
  for (const [category, keywords] of CATEGORY_RULES) {
    if (tags.some((tag) => keywords.includes(tag))) return category
  }
  return null // unknown: the form lets the user choose
}

// Barcodes are 8 (EAN-8), 12 (UPC-A) or 13 (EAN-13) digits
export const isValidBarcode = (code) => /^\d{8}$|^\d{12,13}$/.test(code)

export const lookupBarcode = async (barcode) => {
  const code = String(barcode).trim()
  if (!isValidBarcode(code)) throw new Error('Barcode must be 8, 12 or 13 digits.')

  const response = await fetch(`${API_URL}/${code}.json?fields=${FIELDS}`)

  // OpenFoodFacts answers 404 for unknown products
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`OpenFoodFacts error (${response.status})`)

  const data = await response.json()
  if (data.status !== 1 || !data.product) return null

  const product = data.product
  const name = product.product_name?.trim()
  if (!name) return null

  return {
    barcode: code,
    name: product.brands ? `${name} (${product.brands.split(',')[0].trim()})` : name,
    category: mapCategory(product.categories_tags),
    image_url: product.image_front_small_url || product.image_front_url || null,
  }
}
