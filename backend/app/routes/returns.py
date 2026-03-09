import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException

from app.models.schemas import ReturnRequest
from app.routes.orders import orders_store

router = APIRouter()

# In-memory returns
returns_store: list[dict] = []


@router.post("")
def request_return(order_id: str, body: ReturnRequest):
    order = next((o for o in orders_store if o["id"] == order_id), None)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order["status"] == "returned":
        raise HTTPException(status_code=400, detail="Order already returned")
    existing = next((r for r in returns_store if r["order_id"] == order_id), None)
    if existing:
        raise HTTPException(status_code=400, detail="Return already requested for this order")
    return_id = str(uuid.uuid4())[:8].upper()
    r = {
        "id": return_id,
        "order_id": order_id,
        "status": "requested",
        "reason": body.reason or None,
        "created_at": datetime.utcnow().isoformat(),
    }
    returns_store.append(r)
    return r


@router.get("")
def list_returns():
    return {"returns": list(reversed(returns_store))}


@router.get("/{return_id}")
def get_return(return_id: str):
    for r in returns_store:
        if r["id"] == return_id:
            return r
    raise HTTPException(status_code=404, detail="Return not found")


@router.get("/order/{order_id}")
def get_returns_for_order(order_id: str):
    items = [r for r in returns_store if r["order_id"] == order_id]
    return {"returns": items}
