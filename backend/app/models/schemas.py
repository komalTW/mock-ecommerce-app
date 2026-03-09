from pydantic import BaseModel
from datetime import datetime


class Product(BaseModel):
    id: str
    name: str
    description: str
    price: float
    category: str
    image: str
    stock: int


class CartItem(BaseModel):
    product_id: str
    quantity: int


class Cart(BaseModel):
    items: list[CartItem] = []


class ShippingAddress(BaseModel):
    full_name: str
    line1: str
    line2: str | None = None
    city: str
    state: str
    zip_code: str
    country: str = "US"


class OrderItem(BaseModel):
    product_id: str
    name: str
    quantity: int
    price: float
    image: str


class Logistics(BaseModel):
    carrier: str
    tracking_number: str
    status: str  # pending, in_transit, out_for_delivery, delivered
    shipped_at: datetime | None = None
    estimated_delivery: datetime | None = None
    delivered_at: datetime | None = None


class CreateOrderRequest(BaseModel):
    shipping_address: ShippingAddress


class Order(BaseModel):
    id: str
    created_at: datetime
    status: str  # confirmed, shipped, delivered, returned
    items: list[OrderItem]
    subtotal: float
    shipping_address: ShippingAddress
    logistics: Logistics | None = None


class ReturnRequest(BaseModel):
    reason: str | None = None


class Return(BaseModel):
    id: str
    order_id: str
    status: str  # requested, approved, received, completed
    reason: str | None = None
    created_at: datetime
