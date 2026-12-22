import os
import uuid
from datetime import datetime, timezone
from flask import Flask, jsonify, request, g
from flask_cors import CORS
from dotenv import load_dotenv

from auth import get_supabase, require_auth, require_admin

load_dotenv()

app = Flask(__name__)
frontend_origin = os.environ.get("FRONTEND_ORIGIN", "http://localhost:3000")
CORS(app, resources={r"/api/*": {"origins": [frontend_origin, "http://127.0.0.1:3000"]}})

VALID_PAYMENTS = {"COD", "UPI", "CARD", "EMI"}
VALID_STATUSES = {"Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"}


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


# ------------------------------------------------------------------
# Auth / Customer Profile
# ------------------------------------------------------------------
@app.get("/api/me")
@require_auth
def get_me():
    return jsonify({"user": g.user})


# ------------------------------------------------------------------
# Products & Categories (public read, admin write)
# ------------------------------------------------------------------
@app.get("/api/categories")
def list_categories():
    sb = get_supabase()
    res = sb.table("products").select("category").eq("is_active", True).execute()
    cats = sorted({r["category"] for r in (res.data or []) if r.get("category")})
    return jsonify({"categories": cats})


@app.get("/api/products")
def list_products():
    sb = get_supabase()
    category = request.args.get("category")
    search = request.args.get("q")
    include_inactive = request.args.get("all") == "1"

    query = sb.table("products").select("*")
    if not include_inactive:
        query = query.eq("is_active", True)
    if category and category != "All":
        query = query.eq("category", category)
    if search:
        query = query.ilike("name", f"%{search}%")

    res = query.order("created_at", desc=True).execute()
    return jsonify({"products": res.data or []})


@app.get("/api/products/<product_id>")
def get_product(product_id: str):
    sb = get_supabase()
    res = sb.table("products").select("*").eq("id", product_id).maybe_single().execute()
    if not res.data:
        return jsonify({"error": "Product not found"}), 404
    return jsonify({"product": res.data})


@app.post("/api/products")
@require_admin
def create_product():
    data = request.get_json(silent=True) or {}
    required = ("name", "category", "price")
    missing = [k for k in required if data.get(k) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required fields: {', '.join(missing)}"}), 400

    payload = {
        "product_code": (str(data.get("product_code") or "").strip() or f"PROD-{uuid.uuid4().hex[:6].upper()}"),
        "name": str(data["name"]).strip(),
        "category": str(data["category"]).strip(),
        "sub_category": str(data.get("sub_category") or "").strip() or None,
        "description": str(data.get("description") or "").strip(),
        "price": float(data["price"]),
        "stock": int(data.get("stock", 50)),
        "image_url": data.get("image_url"),
        "is_active": bool(data.get("is_active", True)),
    }
    res = get_supabase().table("products").insert(payload).execute()
    return jsonify({"product": res.data[0]}), 201


@app.patch("/api/products/<product_id>")
@require_admin
def update_product(product_id: str):
    data = request.get_json(silent=True) or {}
    allowed = {"product_code", "name", "category", "sub_category", "description", "price", "stock", "image_url", "is_active"}
    updates = {k: v for k, v in data.items() if k in allowed}
    if not updates:
        return jsonify({"error": "No valid fields to update"}), 400

    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    res = get_supabase().table("products").update(updates).eq("id", product_id).execute()
    if not res.data:
        return jsonify({"error": "Product not found"}), 404
    return jsonify({"product": res.data[0]})


@app.delete("/api/products/<product_id>")
@require_admin
def delete_product(product_id: str):
    res = get_supabase().table("products").delete().eq("id", product_id).execute()
    if not res.data:
        return jsonify({"error": "Product not found"}), 404
    return jsonify({"deleted": product_id})


# ------------------------------------------------------------------
# Orders (authenticated customer; admin routes below)
# ------------------------------------------------------------------
@app.get("/api/orders")
@require_auth
def list_orders():
    sb = get_supabase()
    res = (
        sb.table("orders")
        .select("*, order_details(*, products(name, category, image_url))")
        .eq("customer_id", g.user["id"])
        .order("order_date", desc=True)
        .execute()
    )
    return jsonify({"orders": res.data or []})


@app.get("/api/orders/<order_id>")
@require_auth
def get_order(order_id: str):
    sb = get_supabase()
    res = (
        sb.table("orders")
        .select("*, order_details(*, products(name, category, image_url))")
        .eq("id", order_id)
        .maybe_single()
        .execute()
    )
    if not res.data:
        return jsonify({"error": "Order not found"}), 404
    if g.user.get("role") != "admin" and res.data.get("customer_id") != g.user["id"]:
        return jsonify({"error": "Forbidden"}), 403
    return jsonify({"order": res.data})


@app.post("/api/orders")
@require_auth
def create_order():
    data = request.get_json(silent=True) or {}
    items = data.get("items") or []
    if not isinstance(items, list) or len(items) == 0:
        return jsonify({"error": "Order must contain at least one item"}), 400

    payment_method = str(data.get("payment_method") or "COD").upper()
    if payment_method not in VALID_PAYMENTS:
        return jsonify({"error": f"Invalid payment_method. Choose one of: {', '.join(sorted(VALID_PAYMENTS))}"}), 400

    sb = get_supabase()
    details = []
    total_amount = 0.0

    for item in items:
        product_id = item.get("product_id")
        qty = int(item.get("quantity", 1))
        if qty <= 0 or not product_id:
            return jsonify({"error": "Each item needs a valid product_id and quantity > 0"}), 400

        prod_res = sb.table("products").select("id, price").eq("id", product_id).maybe_single().execute()
        if not prod_res.data:
            return jsonify({"error": f"Product not found: {product_id}"}), 404

        unit_price = float(prod_res.data["price"])
        total_amount += unit_price * qty
        details.append(
            {
                "product_id": prod_res.data["id"],
                "quantity": qty,
                "unit_price": unit_price,
                "profit": round(unit_price * qty * 0.25, 2),
            }
        )

    order_code = f"ORD-{uuid.uuid4().hex[:8].upper()}"
    order_payload = {
        "order_code": order_code,
        "customer_id": g.user["id"],
        "order_date": datetime.now(timezone.utc).isoformat(),
        "status": "Confirmed",
        "payment_method": payment_method,
        "payment_status": "Pending" if payment_method == "COD" else "Simulated",
        "total_amount": round(total_amount, 2),
        "shipping_addr": data.get("shipping_address") or {},
    }

    order_res = sb.table("orders").insert(order_payload).execute()
    order = order_res.data[0]

    for d in details:
        d["order_id"] = order["id"]
    details_res = sb.table("order_details").insert(details).execute()
    order["order_details"] = details_res.data or []

    return jsonify({"order": order}), 201


# ------------------------------------------------------------------
# Admin Routes
# ------------------------------------------------------------------
@app.get("/api/admin/orders")
@require_admin
def admin_list_orders():
    sb = get_supabase()
    res = (
        sb.table("orders")
        .select("*, customers(full_name, email, city), order_details(*)")
        .order("order_date", desc=True)
        .execute()
    )
    return jsonify({"orders": res.data or []})


@app.patch("/api/orders/<order_id>/status")
@require_admin
def update_order_status(order_id: str):
    data = request.get_json(silent=True) or {}
    new_status = (data.get("status") or "").strip()
    if new_status not in VALID_STATUSES:
        return jsonify({"error": f"Invalid status. Choose one of: {', '.join(sorted(VALID_STATUSES))}"}), 400

    res = get_supabase().table("orders").update({"status": new_status}).eq("id", order_id).execute()
    if not res.data:
        return jsonify({"error": "Order not found"}), 404
    return jsonify({"order": res.data[0]})


@app.get("/api/admin/analytics/summary")
@require_admin
def admin_analytics_summary():
    sb = get_supabase()
    orders = sb.table("orders").select("total_amount, status, payment_method").execute().data or []
    customers = sb.table("customers").select("id", count="exact").execute()
    products = sb.table("products").select("id", count="exact").execute()

    total_revenue = sum(float(o.get("total_amount") or 0) for o in orders if o.get("status") != "Cancelled")
    by_payment: dict[str, int] = {}
    for o in orders:
        pm = o.get("payment_method") or "COD"
        by_payment[pm] = by_payment.get(pm, 0) + 1

    return jsonify(
        {
            "total_revenue": round(total_revenue, 2),
            "total_orders": len(orders),
            "total_customers": customers.count or 0,
            "total_products": products.count or 0,
            "orders_by_payment": by_payment,
        }
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=True)
