import uuid
from datetime import datetime, timedelta
from fastapi import APIRouter, HTTPException

from app.data.products import PRODUCTS
from app.models.schemas import (
    CreateOrderRequest,
    Order,
    OrderItem,
    ShippingAddress,
    Logistics,
)
from app.routes.cart import cart_store

router = APIRouter()

# In-memory orders (replace with DB in real app)
orders_store: list[dict] = []


def _make_logistics() -> Logistics:
    """Generate mock logistics after order is placed."""
    shipped = datetime.utcnow()
    estimated = shipped + timedelta(days=3)
    return Logistics(
        carrier="Mock Express",
        tracking_number=f"ME{uuid.uuid4().hex[:12].upper()}",
        status="in_transit",
        shipped_at=shipped,
        estimated_delivery=estimated,
        delivered_at=None,
    )


@router.post("")
def create_order(body: CreateOrderRequest):
    if not cart_store:
        raise HTTPException(status_code=400, detail="Cart is empty")
    order_id = str(uuid.uuid4())[:8].upper()
    items: list[OrderItem] = []
    subtotal = 0.0
    for item in cart_store:
        product = next((p for p in PRODUCTS if p["id"] == item.product_id), None)
        if not product:
            continue
        price = product["price"]
        qty = item.quantity
        items.append(
            OrderItem(
                product_id=product["id"],
                name=product["name"],
                quantity=qty,
                price=price,
                image=product["image"],
            )
        )
        subtotal += price * qty
    if not items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    logistics = _make_logistics()
    now = datetime.utcnow()
    log_dict = logistics.model_dump()
    for k, v in log_dict.items():
        if isinstance(v, datetime):
            log_dict[k] = v.isoformat()
    order = {
        "id": order_id,
        "created_at": now.isoformat(),
        "status": "confirmed",
        "items": [i.model_dump() for i in items],
        "subtotal": round(subtotal, 2),
        "shipping_address": body.shipping_address.model_dump(),
        "logistics": log_dict,
    }
    orders_store.append(order)
    cart_store.clear()
    return order


@router.get("")
def list_orders():
    return {"orders": list(reversed(orders_store))}


@router.get("/{order_id}")
def get_order(order_id: str):
    for o in orders_store:
        if o["id"] == order_id:
            return o
    raise HTTPException(status_code=404, detail="Order not found")
