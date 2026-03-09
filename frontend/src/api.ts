import type { Product, CartItemWithProduct, Order, ShippingAddress } from './types'

const BASE = '/api'

export async function getProducts(params?: { category?: string; search?: string }): Promise<Product[]> {
  const url = new URL(`${BASE}/products`, window.location.origin)
  if (params?.category) url.searchParams.set('category', params.category)
  if (params?.search) url.searchParams.set('search', params.search)
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error('Failed to fetch products')
  const data = await res.json()
  return data.products
}

export async function getProduct(id: string): Promise<Product> {
  const res = await fetch(`${BASE}/products/${id}`)
  if (!res.ok) throw new Error('Product not found')
  return res.json()
}

export async function getCategories(): Promise<{ id: string; name: string }[]> {
  const res = await fetch(`${BASE}/categories`)
  if (!res.ok) throw new Error('Failed to fetch categories')
  const data = await res.json()
  return data.categories
}

export async function getCart(): Promise<{ items: CartItemWithProduct[]; total: number }> {
  const res = await fetch(`${BASE}/cart`)
  if (!res.ok) throw new Error('Failed to fetch cart')
  return res.json()
}

export async function addToCart(productId: string, quantity: number): Promise<void> {
  const res = await fetch(`${BASE}/cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ product_id: productId, quantity }),
  })
  if (!res.ok) throw new Error('Failed to add to cart')
}

export async function removeFromCart(productId: string): Promise<void> {
  const res = await fetch(`${BASE}/cart/${productId}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to remove from cart')
}

export async function updateCartItem(productId: string, quantity: number): Promise<void> {
  const res = await fetch(`${BASE}/cart/${productId}?quantity=${quantity}`, {
    method: 'PATCH',
  })
  if (!res.ok) throw new Error('Failed to update cart')
}

// Orders
export async function createOrder(shippingAddress: ShippingAddress): Promise<Order> {
  const res = await fetch(`${BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ shipping_address: shippingAddress }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || 'Failed to create order')
  }
  return res.json()
}

export async function getOrders(): Promise<Order[]> {
  const res = await fetch(`${BASE}/orders`)
  if (!res.ok) throw new Error('Failed to fetch orders')
  const data = await res.json()
  return data.orders
}

export async function getOrder(orderId: string): Promise<Order> {
  const res = await fetch(`${BASE}/orders/${orderId}`)
  if (!res.ok) throw new Error('Order not found')
  return res.json()
}

// Returns
export async function requestReturn(orderId: string, reason?: string): Promise<{ id: string }> {
  const res = await fetch(`${BASE}/returns?order_id=${encodeURIComponent(orderId)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason: reason || null }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || 'Failed to request return')
  }
  return res.json()
}

export async function getReturnsForOrder(orderId: string): Promise<{ id: string; status: string; created_at: string }[]> {
  const res = await fetch(`${BASE}/returns/order/${orderId}`)
  if (!res.ok) throw new Error('Failed to fetch returns')
  const data = await res.json()
  return data.returns
}
