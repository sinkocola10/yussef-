"""Tool declarations for Gemini and sync execution against tij-api."""
from __future__ import annotations

import json
import httpx
from config import TIJ_API_URL

# Base URL for tij-api (no trailing slash)
def _api(url: str) -> str:
    return f"{TIJ_API_URL.rstrip('/')}{url}"


def get_tool_declarations() -> list[dict]:
    """Return Gemini function declaration dicts for Tijjani tools."""
    return [
        {
            "name": "transfer_money",
            "description": "Transfer money from the current user's account to another user. You must ask the user for the recipient's authenticator (e.g. 1002) and the amount in TND. Only call after the user has confirmed and provided both. Check that the user has sufficient balance (use current user context).",
            "parameters": {
                "type": "object",
                "properties": {
                    "recipient_authenticator": {
                        "type": "string",
                        "description": "The recipient's authenticator (e.g. 1002)",
                    },
                    "amount": {
                        "type": "number",
                        "description": "Amount to transfer in TND (positive number)",
                    },
                    "reference": {
                        "type": "string",
                        "description": "Optional transfer reference or note",
                    },
                },
                "required": ["recipient_authenticator", "amount"],
            },
        },
        {
            "name": "get_services",
            "description": "Get the list of available bank services (e.g. for booking appointments). Call this when the user wants to book an appointment so you can show them service options.",
            "parameters": {"type": "object", "properties": {}},
        },
        {
            "name": "get_branches",
            "description": "Get the list of bank branches/agencies. Call this when the user wants to book an appointment so you can show them branch/agency options.",
            "parameters": {"type": "object", "properties": {}},
        },
        {
            "name": "create_appointment",
            "description": "Book an appointment for the current user at a branch for a service. Only call after the user has chosen a service_id and branch_id (from get_services and get_branches) and provided date and time. Date format: YYYY-MM-DD. Time format: HH:MM (24h) or e.g. 10:00 AM.",
            "parameters": {
                "type": "object",
                "properties": {
                    "service_id": {"type": "integer", "description": "ID of the service (from get_services)"},
                    "branch_id": {"type": "integer", "description": "ID of the branch/agency (from get_branches)"},
                    "date": {"type": "string", "description": "Date YYYY-MM-DD"},
                    "time": {"type": "string", "description": "Time e.g. 10:00 or 02:30 PM"},
                },
                "required": ["service_id", "branch_id", "date", "time"],
            },
        },
    ]


def execute_tool_sync(name: str, args: dict, auth_header: str | None) -> str:
    """Execute a tool by calling tij-api. Returns a string result for the LLM. Sync for use in thread."""
    if not auth_header or not auth_header.strip():
        return "Error: Not authenticated."
    headers = {"Authorization": auth_header, "Content-Type": "application/json"}
    try:
        with httpx.Client(timeout=15.0) as client:
            if name == "transfer_money":
                amount = args.get("amount")
                recipient = args.get("recipient_authenticator", "").strip()
                reference = args.get("reference") or ""
                if not recipient or amount is None:
                    return "Error: recipient_authenticator and amount are required."
                if not isinstance(amount, (int, float)) or float(amount) <= 0:
                    return "Error: amount must be a positive number."
                r = client.post(
                    _api("/api/user/transfers/by-authenticator"),
                    headers=headers,
                    json={
                        "recipientAuthenticator": recipient,
                        "amount": float(amount),
                        "reference": reference[:500] if reference else None,
                    },
                )
                if r.status_code == 201:
                    data = r.json()
                    return f"Transfer successful. Transferred {data.get('amount', amount)} TND to recipient. Reference: {data.get('reference', '') or 'N/A'}."
                body = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
                return f"Transfer failed: {body.get('message', r.text or str(r.status_code))}"

            if name == "get_services":
                r = client.get(_api("/api/user/services"), headers=headers)
                if r.status_code != 200:
                    return f"Failed to load services: {r.status_code}"
                data = r.json()
                items = [f"- id={s['id']}: {s.get('name', s.get('key', ''))}" for s in (data if isinstance(data, list) else [])]
                return "Available services:\n" + "\n".join(items) if items else "No services found."

            if name == "get_branches":
                r = client.get(_api("/api/user/branches"), headers=headers)
                if r.status_code != 200:
                    return f"Failed to load branches: {r.status_code}"
                data = r.json()
                items = [f"- id={b['id']}: {b.get('name', '')} ({b.get('address', '')})" for b in (data if isinstance(data, list) else [])]
                return "Available branches/agencies:\n" + "\n".join(items) if items else "No branches found."

            if name == "create_appointment":
                service_id = args.get("service_id")
                branch_id = args.get("branch_id")
                date = args.get("date", "").strip()
                time_str = args.get("time", "").strip()
                if None in (service_id, branch_id) or not date or not time_str:
                    return "Error: service_id, branch_id, date and time are required."
                # Backend accepts "HH:mm" (24h) or "h:mm AM/PM"
                r = client.post(
                    _api("/api/user/appointments"),
                    headers=headers,
                    json={
                        "serviceId": int(service_id),
                        "branchId": int(branch_id),
                        "date": date,
                        "time": time_str if ":" in time_str else f"{time_str}:00",
                    },
                )
                if r.status_code in (200, 201):
                    data = r.json()
                    return f"Appointment booked successfully. Service: {data.get('service', '')}, Branch: {data.get('branch', '')}, Date: {data.get('date', date)}, Time: {data.get('time', time_str)}. Status: {data.get('status', 'upcoming')}."
                body = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
                return f"Booking failed: {body.get('message', r.text or str(r.status_code))}"

    except Exception as e:
        return f"Error calling tool: {e!s}"
    return f"Unknown tool: {name}"
