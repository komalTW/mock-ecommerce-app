import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createOrder, getCart } from '../api'
import type { ShippingAddress } from '../types'
import './Checkout.css'

const initialAddress: ShippingAddress = {
  full_name: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  zip_code: '',
  country: 'US',
}

export function Checkout() {
  const navigate = useNavigate()
  const [address, setAddress] = useState<ShippingAddress>(initialAddress)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const { items } = await getCart()
    if (items.length === 0) {
      setError('Your cart is empty.')
      return
    }
    if (!address.full_name.trim() || !address.line1.trim() || !address.city.trim() || !address.state.trim() || !address.zip_code.trim()) {
      setError('Please fill in all required fields.')
      return
    }
    setLoading(true)
    try {
      const order = await createOrder({ ...address, line2: address.line2 || undefined })
      window.dispatchEvent(new CustomEvent('cart-updated'))
      navigate(`/order-success/${order.id}`, { state: { order } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to place order.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="checkout-page">
      <h1 className="page-title">Checkout</h1>
      <p className="checkout-intro">Enter shipping details. No payment required.</p>
      <form onSubmit={handleSubmit} className="checkout-form">
        <div className="form-group">
          <label htmlFor="full_name">Full name *</label>
          <input
            id="full_name"
            value={address.full_name}
            onChange={(e) => setAddress((a) => ({ ...a, full_name: e.target.value }))}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="line1">Address line 1 *</label>
          <input
            id="line1"
            value={address.line1}
            onChange={(e) => setAddress((a) => ({ ...a, line1: e.target.value }))}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="line2">Address line 2 (optional)</label>
          <input
            id="line2"
            value={address.line2 || ''}
            onChange={(e) => setAddress((a) => ({ ...a, line2: e.target.value }))}
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="city">City *</label>
            <input
              id="city"
              value={address.city}
              onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="state">State *</label>
            <input
              id="state"
              value={address.state}
              onChange={(e) => setAddress((a) => ({ ...a, state: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="zip_code">ZIP code *</label>
            <input
              id="zip_code"
              value={address.zip_code}
              onChange={(e) => setAddress((a) => ({ ...a, zip_code: e.target.value }))}
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="country">Country</label>
          <input
            id="country"
            value={address.country}
            onChange={(e) => setAddress((a) => ({ ...a, country: e.target.value }))}
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="place-order-btn" disabled={loading}>
          {loading ? 'Placing order…' : 'Place order'}
        </button>
      </form>
    </div>
  )
}
