import { api } from './client.js'

export function normalizeProducts(payload) {
  const findProductArray = (value) => {
    if (Array.isArray(value)) {
      return value.some((item) => item && typeof item === 'object' && ('id' in item || 'name' in item || 'product_name' in item))
        ? value
        : null
    }

    if (!value || typeof value !== 'object') return null

    for (const key of ['products', 'data', 'items', 'result', 'records']) {
      const found = findProductArray(value[key])
      if (found) return found
    }

    return null
  }

  return findProductArray(payload) || []
}

export async function fetchProducts() {
  const response = await api.get('/api/admin/products')

  return normalizeProducts(response.data)
}

export function getProductName(product) {
  return product?.product_name || product?.name || 'Unnamed product'
}

export function getProductCategoryName(product) {
  return product?.category?.name || product?.category_name || product?.category || `Category ${product?.category_id || ''}`.trim()
}

export function getProductImage(product) {
  return product?.product_image || product?.image || product?.image_url || product?.photo || ''
}
