import os
from functools import wraps
from flask import request, jsonify, g
from supabase import create_client, Client

_supabase_client: Client | None = None


def get_supabase() -> Client:
    global _supabase_client
    if _supabase_client is None:
        url = os.environ.get("SUPABASE_URL")
        key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
        if not url or not key:
            raise RuntimeError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.")
        _supabase_client = create_client(url, key)
    return _supabase_client


def _extract_bearer_token() -> str | None:
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        return auth_header.removeprefix("Bearer ").strip()
    return None


def require_auth(fn):
    """Verify the Supabase JWT access token and attach customer + role to flask.g."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _extract_bearer_token()
        if not token:
            return jsonify({"error": "Missing Authorization Bearer token"}), 401

        try:
            sb = get_supabase()
            user_resp = sb.auth.get_user(token)
            user = getattr(user_resp, "user", None)
            if not user:
                return jsonify({"error": "Invalid or expired token"}), 401

            cust_resp = (
                sb.table("customers")
                .select("id, role, full_name, email, phone, city, state")
                .eq("auth_user_id", user.id)
                .maybe_single()
                .execute()
            )
            cust = cust_resp.data or {}

            # Ensure a customer row exists even if the trigger didn't run
            if not cust:
                inserted = (
                    sb.table("customers")
                    .upsert(
                        {
                            "auth_user_id": user.id,
                            "email": user.email,
                            "full_name": (user.user_metadata or {}).get("full_name") or user.email.split("@")[0],
                            "role": "customer",
                        },
                        on_conflict="email",
                    )
                    .execute()
                )
                cust = (inserted.data or [{}])[0]

            g.user = {
                "id": cust.get("id"),
                "auth_user_id": user.id,
                "email": user.email,
                "role": cust.get("role", "customer"),
                "full_name": cust.get("full_name", ""),
                "phone": cust.get("phone"),
                "city": cust.get("city"),
                "state": cust.get("state"),
            }
        except Exception as exc:
            return jsonify({"error": "Token verification failed", "details": str(exc)}), 401

        return fn(*args, **kwargs)

    return wrapper


def require_admin(fn):
    """Require an authenticated user whose customer role is 'admin'."""

    @wraps(fn)
    @require_auth
    def wrapper(*args, **kwargs):
        if g.user.get("role") != "admin":
            return jsonify({"error": "Admin access required"}), 403
        return fn(*args, **kwargs)

    return wrapper
