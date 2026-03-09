import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getOrder, requestReturn, getReturnsForOrder } from '../api'
import type { Order } from '../types'
import './OrderDetail.css'

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return iso
  }
}

function formatStatus(s: string) {
  return s.replace(/_/g, ' ')
}

export function OrderDetail() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | null>(null)
  const [returns, setReturns] = useState<{ id: string; status: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [returning, setReturning] = useState(false)
  const [returnReason, setReturnReason] = useState('')
  const [returnError, setReturnError] = useState<string | null>(null)

  useEffect(() => {
    if (!orderId) return
    getOrder(orderId)
      .then(setOrder)
      .catch(() => setOrder(null))
      .finally(() => setLoading(false))
  }, [orderId])

  useEffect(() => {
    if (!orderId) return
    getReturnsForOrder(orderId)
      .then(setReturns)
      .catch(() => setReturns([]))
  }, [orderId, order])

  async function handleRequestReturn() {
    if (!orderId) return
    setReturnError(null)
    setReturning(true)
    try {
      await requestReturn(orderId, returnReason || undefined)
      const list = await getReturnsForOrder(orderId)
      setReturns(list)
      setReturnReason('')
    } catch (err) {
      setReturnError(err instanceof Error ? err.message : 'Failed to request return')
    } finally {
      setReturning(false)
    }
  }

  if (loading) return <p className="loading">Loading order…</p>
  if (!order) return <p className="error">Order not found.</p>

  const hasReturn = returns.length > 0
  const addr = order.shipping_address
  const logistics = order.logistics

  return (
    <div className="order-detail-page">
      <button type="button" className="back" onClick={() => navigate(-1)}>← Back</button>
      <h1 className="page-title">Order {order.id}</h1>
      <p className="order-meta">Placed on {formatDate(order.created_at)} · Status: <strong>{formatStatus(order.status)}</strong></p>

      <section className="order-section">
        <h2>Items</h2>
        <ul className="order-items-list">
          {order.items.map((item) => (
            <li key={item.product_id} className="order-detail-item">
              <img src={item.image} alt={item.name} className="order-detail-item-img" />
              <div>
                <p className="order-detail-item-name">{item.name}</p>
                <p className="order-detail-item-meta">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
              </div>
              <p className="order-detail-item-subtotal">${(item.quantity * item.price).toFixed(2)}</p>
            </li>
          ))}
        </ul>
        <p className="order-subtotal">Subtotal: <strong>${order.subtotal.toFixed(2)}</strong></p>
      </section>

      <section className="order-section">
        <h2>Shipping address</h2>
        <address className="shipping-address">
          {addr.full_name}<br />
          {addr.line1}<br />
          {addr.line2 && <>{addr.line2}<br /></>}
          {addr.city}, {addr.state} {addr.zip_code}<br />
          {addr.country}
        </address>
      </section>

      {logistics && (
        <section className="order-section logistics-section">
          <h2>Logistics & tracking</h2>
          <div className="logistics-card">
            <div className="logistics-row">
              <span className="logistics-label">Carrier</span>
              <span>{logistics.carrier}</span>
            </div>
            <div className="logistics-row">
              <span className="logistics-label">Tracking number</span>
              <span className="logistics-tracking">{logistics.tracking_number}</span>
            </div>
            <div className="logistics-row">
              <span className="logistics-label">Status</span>
              <span className={`logistics-status status-${logistics.status}`}>{formatStatus(logistics.status)}</span>
            </div>
            {logistics.shipped_at && (
              <div className="logistics-row">
                <span className="logistics-label">Shipped</span>
                <span>{formatDate(logistics.shipped_at)}</span>
              </div>
            )}
            {logistics.estimated_delivery && (
              <div className="logistics-row">
                <span className="logistics-label">Estimated delivery</span>
                <span>{formatDate(logistics.estimated_delivery)}</span>
              </div>
            )}
            {logistics.delivered_at && (
              <div className="logistics-row">
                <span className="logistics-label">Delivered</span>
                <span>{formatDate(logistics.delivered_at)}</span>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="order-section">
        <h2>Returns</h2>
        {hasReturn ? (
          <div className="returns-info">
            <p>Return requested for this order.</p>
            <ul>
              {returns.map((r) => (
                <li key={r.id}>Return {r.id} — {formatStatus(r.status)}</li>
              ))}
            </ul>
          </div>
        ) : order.status !== 'returned' && (
          <div className="return-request">
            <p className="return-intro">Need to return this order? Request a return (no refund flow in this mock).</p>
            <textarea
              placeholder="Reason (optional)"
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              className="return-reason-input"
              rows={2}
            />
            {returnError && <p className="form-error">{returnError}</p>}
            <button
              type="button"
              className="request-return-btn"
              onClick={handleRequestReturn}
              disabled={returning}
            >
              {returning ? 'Submitting…' : 'Request return'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
