from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import products, cart, orders, returns
from app.data.products import PRODUCTS, CATEGORIES

app = FastAPI(
    title="Mock E-Commerce API",
    description="Mock API for e-commerce frontend",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router, prefix="/api/products", tags=["products"])
app.include_router(cart.router, prefix="/api/cart", tags=["cart"])
app.include_router(orders.router, prefix="/api/orders", tags=["orders"])
app.include_router(returns.router, prefix="/api/returns", tags=["returns"])


@app.get("/api")
def root():
    return {"message": "Mock E-Commerce API", "docs": "/docs"}


@app.get("/api/categories")
def get_categories():
    return {"categories": CATEGORIES}
