"""
Clean and import customers.csv, products.csv, orders.csv, and Order_Details.csv
from data/ into Supabase (PostgreSQL).

Handles and reports:
- Repeated header rows
- Duplicate primary keys
- Bad / inconsistent dates
- Missing required values & orphan foreign keys

Usage:
    set SUPABASE_URL=https://<project-ref>.supabase.co
    set SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
    python supabase/seed.py
"""

import csv
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from supabase import create_client, Client

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
VALID_PAYMENTS = {"COD", "UPI", "CARD", "EMI"}
VALID_STATUSES = {"Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"}


def load_clean_csv(path: Path, key_col: str | None = None):
    """Read a CSV, skip blank & repeated header rows, and deduplicate by key_col."""
    report = {"file": path.name, "repeated_headers": 0, "duplicates": 0, "blank": 0, "loaded": 0}
    if not path.exists():
        print(f"[SKIP] Missing file: {path}")
        return [], report

    rows = []
    seen_keys = set()
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        headers = [h.strip() for h in (reader.fieldnames or [])]
        for raw in reader:
            cleaned = {(k or "").strip(): (v or "").strip() for k, v in raw.items()}
            if not any(cleaned.values()):
                report["blank"] += 1
                continue
            # Detect repeated header rows
            if headers and cleaned.get(headers[0]) == headers[0]:
                report["repeated_headers"] += 1
                continue
            if key_col:
                kv = cleaned.get(key_col, "")
                if kv and kv in seen_keys:
                    report["duplicates"] += 1
                    continue
                if kv:
                    seen_keys.add(kv)
            rows.append(cleaned)

    report["loaded"] = len(rows)
    return rows, report


def parse_date(raw: str, bad_dates: list[str]) -> str:
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%m-%d-%Y", "%m-%d-%y", "%d/%m/%Y", "%m/%d/%Y"):
        try:
            return datetime.strptime(raw.strip(), fmt).replace(tzinfo=timezone.utc).isoformat()
        except ValueError:
            continue
    bad_dates.append(raw)
    return datetime.now(timezone.utc).isoformat()


def main():
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        print("Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.")
        sys.exit(1)

    sb: Client = create_client(url, key)
    bad_dates: list[str] = []

    # 1. Customers
    cust_rows, cust_report = load_clean_csv(DATA_DIR / "customers.csv", key_col="Customer ID")
    cust_payload = [
        {
            "customer_code": r.get("Customer ID") or None,
            "full_name": r.get("Customer Name") or "",
            "email": r.get("Email") or f"{r.get('Customer ID', 'user').lower()}@demo.local",
            "phone": r.get("Phone") or None,
            "city": r.get("City") or None,
            "state": r.get("State") or None,
            "role": "customer",
        }
        for r in cust_rows
    ]
    code_to_cust_id = {}
    if cust_payload:
        res = sb.table("customers").upsert(cust_payload, on_conflict="email").execute()
        code_to_cust_id = {c["customer_code"]: c["id"] for c in (res.data or []) if c.get("customer_code")}
    print(f"Customers: {cust_report}")

    # 2. Products
    prod_rows, prod_report = load_clean_csv(DATA_DIR / "products.csv", key_col="Product ID")
    prod_payload = [
        {
            "product_code": r.get("Product ID") or None,
            "name": r.get("Product Name") or "Untitled Product",
            "category": r.get("Category") or "General",
            "sub_category": r.get("Sub-Category") or None,
            "description": r.get("Description") or "",
            "price": float(r.get("Price") or 0),
            "stock": int(float(r.get("Stock") or 0)),
            "is_active": True,
        }
        for r in prod_rows
    ]
    code_to_prod = {}
    if prod_payload:
        res = sb.table("products").upsert(prod_payload, on_conflict="product_code").execute()
        code_to_prod = {p["product_code"]: p for p in (res.data or []) if p.get("product_code")}
    print(f"Products:  {prod_report}")

    # 3. Orders
    order_rows, order_report = load_clean_csv(DATA_DIR / "orders.csv", key_col="Order ID")
    code_to_order_id = {}
    for r in order_rows:
        order_code = r.get("Order ID")
        if not order_code:
            continue
        pm = (r.get("Payment Mode") or "COD").upper()
        if pm not in VALID_PAYMENTS:
            pm = "COD"
        st = (r.get("Status") or "Confirmed").title()
        if st not in VALID_STATUSES:
            st = "Confirmed"
        payload = {
            "order_code": order_code,
            "customer_id": code_to_cust_id.get(r.get("Customer ID", "")),
            "order_date": parse_date(r.get("Order Date", ""), bad_dates),
            "status": st,
            "payment_method": pm,
            "payment_status": "Simulated",
            "total_amount": float(r.get("Total Amount") or 0),
        }
        res = sb.table("orders").upsert(payload, on_conflict="order_code").execute()
        if res.data:
            code_to_order_id[order_code] = res.data[0]["id"]
    print(f"Orders:    {order_report} | bad_dates={len(bad_dates)}")

    # 4. Order Details
    detail_rows, detail_report = load_clean_csv(DATA_DIR / "Order_Details.csv")
    inserted_details = 0
    orphan_details = 0
    for r in detail_rows:
        order_id = code_to_order_id.get(r.get("Order ID", ""))
        if not order_id:
            orphan_details += 1
            continue
        prod = code_to_prod.get(r.get("Product ID", ""))
        # Clear existing only if you want full idempotency: skip if already has rows for this order+product
        sb.table("order_details").insert(
            {
                "order_id": order_id,
                "product_id": prod["id"] if prod else None,
                "quantity": max(1, int(float(r.get("Quantity") or 1))),
                "unit_price": float(r.get("Unit Price") or (prod["price"] if prod else 0)),
                "profit": float(r.get("Profit") or 0),
            }
        ).execute()
        inserted_details += 1
    print(f"Details:   {detail_report} | inserted={inserted_details} | orphans={orphan_details}")


if __name__ == "__main__":
    main()
