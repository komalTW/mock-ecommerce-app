# Mock E-Commerce Website

A mock e-commerce site with a **FastAPI** backend and **React** (Vite) frontend.

## Structure

- `backend/` — FastAPI app: products API, categories, cart (in-memory)
- `frontend/` — React + TypeScript + Vite: product list, product detail, cart

## Run the backend

```bash
cd mock/backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

## Run the frontend

```bash
cd mock/frontend
npm install
npm run dev
```

App: http://localhost:5173

The frontend proxies `/api` to the backend when both are running, so use the frontend URL to browse and add to cart.

## Features

- **Products**: List with category filter and search, product detail page
- **Cart**: Add/remove/update quantity, in-memory on the backend (resets on server restart)
- **UI**: Dark theme, responsive layout
# mock-ecommerce-app
