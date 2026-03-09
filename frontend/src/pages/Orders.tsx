import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getOrders } from '../api'
import type { Order } from '../types'
import './Orders.css'

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return iso
  }
}

export function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="loading">Loading orders…</p>

  return (
    <div className="orders-page">
      <h1 className="page-title">Your orders</h1>
      {orders.length === 0 ? (
        <p className="empty">You have no orders yet.</p>
      ) : (
        <ul className="orders-list">
          {orders.map((order) => (
            <li key={order.id} className="order-card">
              <div className="order-card-header">
                <span className="order-id">Order {order.id}</span>
                <span className="order-date">{formatDate(order.created_at)}</span>
                <span className={`order-status status-${order.status}`}>{order.status}</span>
              </div>
              <p className="order-summary">
                {order.items.length} item(s) · ${order.subtotal.toFixed(2)}
              </p>
              <Link to={`/orders/${order.id}`} className="order-link">View details & logistics →</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
