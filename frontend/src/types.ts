export interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  stock: number
}

export interface CartItemWithProduct extends Product {
  quantity: number
  subtotal: number
}

export interface Category {
  id: string
  name: string
}

export interface ShippingAddress {
  full_name: string
  line1: string
  line2?: string
  city: string
  state: string
  zip_code: string
  country: string
}

export interface OrderItem {
  product_id: string
  name: string
  quantity: number
  price: number
  image: string
}

export interface Logistics {
  carrier: string
  tracking_number: string
  status: string
  shipped_at: string | null
  estimated_delivery: string | null
  delivered_at: string | null
}

export interface Order {
  id: string
  created_at: string
  status: string
  items: OrderItem[]
  subtotal: number
  shipping_address: ShippingAddress
  logistics: Logistics | null
}

export interface OrderReturn {
  id: string
  order_id: string
  status: string
  reason: string | null
  created_at: string
}
