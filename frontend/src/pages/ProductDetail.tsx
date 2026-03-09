import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getProduct, addToCart } from '../api'
import type { Product } from '../types'
import './ProductDetail.css'

export function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [product, setProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getProduct(id)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
  }, [id])

  async function handleAddToCart() {
    if (!product) return
    setAdding(true)
    setMessage(null)
    try {
      await addToCart(product.id, quantity)
      setMessage('Added to cart!')
      window.dispatchEvent(new CustomEvent('cart-updated'))
    } catch {
      setMessage('Failed to add to cart.')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return <p className="loading">Loading…</p>
  if (!product) return <p className="error">Product not found.</p>

  return (
    <div className="product-detail">
      <button type="button" className="back" onClick={() => navigate(-1)}>
        ← Back
      </button>
      <div className="product-detail-grid">
        <div className="product-detail-image-wrap">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="product-detail-info">
          <span className="product-detail-category">{product.category}</span>
          <h1 className="product-detail-name">{product.name}</h1>
          <p className="product-detail-desc">{product.description}</p>
          <p className="product-detail-price">${product.price.toFixed(2)}</p>
          <p className="product-detail-stock">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>
          <div className="product-detail-actions">
            <label className="quantity-label">
              Qty
              <input
                type="number"
                min={1}
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="quantity-input"
              />
            </label>
            <button
              type="button"
              className="add-cart-btn"
              onClick={handleAddToCart}
              disabled={adding || product.stock < 1}
            >
              {adding ? 'Adding…' : 'Add to cart'}
            </button>
          </div>
          {message && <p className="product-detail-message">{message}</p>}
        </div>
      </div>
    </div>
  )
}
