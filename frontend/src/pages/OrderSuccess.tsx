import { useParams, useNavigate, Link } from 'react-router-dom'
import './OrderSuccess.css'

export function OrderSuccess() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()

  return (
    <div className="order-success-page">
      <div className="success-card">
        <span className="success-icon">✓</span>
        <h1 className="page-title">Order placed</h1>
        <p className="success-message">Your order has been confirmed. No payment was required.</p>
        <p className="order-id">Order ID: <strong>{orderId}</strong></p>
        <div className="success-actions">
          <Link to={`/orders/${orderId}`} className="btn primary">View order & logistics</Link>
          <Link to="/orders" className="btn secondary">All orders</Link>
          <button type="button" className="btn secondary" onClick={() => navigate('/')}>Continue shopping</button>
        </div>
      </div>
    </div>
  )
}
