from fastapi import APIRouter, HTTPException

from app.data.products import PRODUCTS

router = APIRouter()


@router.get("")
def list_products(category: str | None = None, search: str | None = None):
    result = list(PRODUCTS)
    if category and category != "all":
        result = [p for p in result if p["category"] == category]
    if search:
        q = search.lower()
        result = [
            p
            for p in result
            if q in p["name"].lower() or q in p["description"].lower()
        ]
    return {"products": result}


@router.get("/{product_id}")
def get_product(product_id: str):
    for p in PRODUCTS:
        if p["id"] == product_id:
            return p
    raise HTTPException(status_code=404, detail="Product not found")
