from fastapi import APIRouter, HTTPException

from app.data.products import PRODUCTS
from app.models.schemas import CartItem

router = APIRouter()

# In-memory cart (replace with DB/session in real app)
cart_store: list[CartItem] = []


@router.get("")
def get_cart():
    items = []
    for item in cart_store:
        product = next((p for p in PRODUCTS if p["id"] == item.product_id), None)
        if product:
            items.append(
                {
                    **product,
                    "quantity": item.quantity,
                    "subtotal": round(product["price"] * item.quantity, 2),
                }
            )
    total = sum(i["subtotal"] for i in items)
    return {"items": items, "total": round(total, 2)}


@router.post("")
def add_to_cart(item: CartItem):
    product = next((p for p in PRODUCTS if p["id"] == item.product_id), None)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if item.quantity < 1:
        raise HTTPException(status_code=400, detail="Quantity must be at least 1")
    existing = next(
        (i for i in cart_store if i.product_id == item.product_id), None
    )
    if existing:
        existing.quantity += item.quantity
    else:
        cart_store.append(item)
    return {"message": "Added to cart"}


@router.delete("/{product_id}")
def remove_from_cart(product_id: str):
    for item in cart_store[:]:
        if item.product_id == product_id:
            cart_store.remove(item)
    return {"message": "Removed from cart"}


@router.patch("/{product_id}")
def update_cart_item(product_id: str, quantity: int):
    item = next((i for i in cart_store if i.product_id == product_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Item not in cart")
    if quantity <= 0:
        cart_store.remove(item)
        return {"message": "Item removed"}
    item.quantity = quantity
    return {"message": "Cart updated"}
