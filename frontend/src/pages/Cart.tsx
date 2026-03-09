import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCart, removeFromCart, updateCartItem } from '../api'
import type { CartItemWithProduct } from '../types'
import './Cart.css'

export function Cart() {
  const [items, setItems] = useState<CartItemWithProduct[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  function loadCart() {
    getCart()
      .then(({ items: i, total: t }) => {
        setItems(i)
        setTotal(t)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadCart()
  }, [])

  async function handleRemove(productId: string) {
    await removeFromCart(productId)
    loadCart()
    window.dispatchEvent(new CustomEvent('cart-updated'))
  }

  async function handleUpdateQty(productId: string, quantity: number) {
    await updateCartItem(productId, quantity)
    loadCart()
    window.dispatchEvent(new CustomEvent('cart-updated'))
  }

  if (loading) return <p className="loading">Loading cart…</p>

  return (
    <div className="cart-page">
      <h1 className="page-title">Your cart</h1>
      {items.length === 0 ? (
        <p className="empty">Your cart is empty.</p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.id} className="cart-item">
                <img src={item.image} alt={item.name} className="cart-item-image" />
                <div className="cart-item-info">
                  <h3 className="cart-item-name">{item.name}</h3>
                  <p className="cart-item-price">${item.price.toFixed(2)} each</p>
                  <div className="cart-item-actions">
                    <div className="qty-controls">
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(item.id, Math.max(1, item.quantity - 1))}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => handleRemove(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className="cart-item-subtotal">${item.subtotal.toFixed(2)}</p>
              </li>
            ))}
          </ul>
          <div className="cart-footer">
            <p className="cart-total">
              Total: <strong>${total.toFixed(2)}</strong>
            </p>
            <p className="cart-note">No payment required. Place order to complete checkout.</p>
            <Link to="/checkout" className="checkout-btn">Proceed to checkout</Link>
          </div>
        </>
      )}
    </div>
  )
}
