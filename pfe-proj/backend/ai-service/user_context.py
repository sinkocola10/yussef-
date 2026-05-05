"""Fetch user context from tij-api for Tijjani prompt injection."""
from __future__ import annotations

import httpx
from config import TIJ_API_URL


async def fetch_user_context(authorization_header: str | None) -> dict | None:
    """Call tij-api GET /api/user/context with the user's JWT. Returns parsed JSON or None."""
    if not authorization_header or not authorization_header.strip():
        return None
    url = f"{TIJ_API_URL}/api/user/context"
    headers = {"Authorization": authorization_header}
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=headers, timeout=10.0)
        if response.status_code != 200:
            return None
        return response.json()
    except Exception:
        return None


def format_context_for_prompt(ctx: dict | None) -> str:
    """Turn user context JSON into a text block for the system prompt."""
    if not ctx:
        return "Current user context: unavailable (could not load)."
    parts = []
    user = ctx.get("user")
    if user:
        bits = [f"User: {user.get('fullName', 'N/A')} (authenticator: {user.get('authenticator', 'N/A')}, role: {user.get('role', 'N/A')})"]
        if user.get("email"):
            bits.append(f"email: {user.get('email')}")
        if user.get("phone"):
            bits.append(f"phone: {user.get('phone')}")
        if user.get("agencyName"):
            bits.append(f"agency: {user.get('agencyName')}")
        parts.append("; ".join(bits))
    account = ctx.get("account")
    if account is not None and isinstance(account, dict):
        balance = account.get("balance")
        if balance is not None:
            parts.append(f"Account balance: {balance} TND")
    cards = ctx.get("cards") or []
    if cards:
        card_summaries = [f"{c.get('type', 'card')} ****{c.get('last4', '')} ({c.get('status', '')})" for c in cards]
        parts.append("Cards: " + "; ".join(card_summaries))
    saving_plans = ctx.get("savingPlans") or []
    if saving_plans:
        plan_bits = [f"{p.get('name', 'Plan')}: {p.get('currentAmount', 0)} / {p.get('targetAmount', 0)} TND" for p in saving_plans]
        parts.append("Saving plans: " + "; ".join(plan_bits))
    last_tx = ctx.get("lastTransactions") or []
    if last_tx:
        tx_bits = [f"{t.get('type', '')} {t.get('amount', 0)} TND" for t in last_tx[:5]]
        parts.append("Last transactions: " + "; ".join(tx_bits))
    appointments = ctx.get("appointments") or []
    if appointments:
        app_bits = [f"{a.get('service', '')} at {a.get('branch', '')} - {a.get('status', '')}" for a in appointments]
        parts.append("Appointments: " + "; ".join(app_bits))
    if not parts:
        return "Current user context: no details available."
    return "Current user context (for reference only):\n" + "\n".join(parts)
