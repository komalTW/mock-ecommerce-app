import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getCart } from '../api'
import './Header.css'

export function Header() {
  const [cartCount, setCartCount] = useState(0)

  function refreshCartCount() {
    getCart()
      .then(({ items }) => setCartCount(items.reduce((n, i) => n + i.quantity, 0)))
      .catch(() => {})
  }

  useEffect(() => {
    refreshCartCount()
    window.addEventListener('cart-updated', refreshCartCount)
    return () => window.removeEventListener('cart-updated', refreshCartCount)
  }, [])

  return (
    <header className="header">
      <Link to="/" className="logo">
        Mock Shop
      </Link>
      <nav className="nav">
        <Link to="/">Products</Link>
        <Link to="/orders">Orders</Link>
        <Link to="/cart" className="cart-link">
          Cart
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </Link>
      </nav>
    </header>
  )
}
