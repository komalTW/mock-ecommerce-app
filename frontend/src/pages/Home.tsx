import { useEffect, useState } from 'react'
import { getProducts, getCategories } from '../api'
import { ProductCard } from '../components/ProductCard'
import type { Product, Category } from '../types'
import './Home.css'

export function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    getProducts({ category: category === 'all' ? undefined : category, search: search || undefined })
      .then(setProducts)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false))
  }, [category, search])

  return (
    <div className="home">
      <h1 className="page-title">Products</h1>
      <div className="filters">
        <div className="category-tabs">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`tab ${category === c.id ? 'active' : ''}`}
              onClick={() => setCategory(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="loading">Loading…</p>}
      {!loading && !error && (
        <div className="product-grid">
          {products.length === 0 ? (
            <p className="empty">No products match your filters.</p>
          ) : (
            products.map((p) => <ProductCard key={p.id} product={p} />)
          )}
        </div>
      )}
    </div>
  )
}
