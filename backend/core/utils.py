from http import HTTPStatus
from typing import Any, Dict, Optional

from flask import abort, current_app, request

from .extensions import db
from .models import PointsLedger, User


def get_user_from_request() -> User:
    """Resolve the current user from header `X-User-Id` or query string."""
    user_identifier = request.headers.get("X-User-Id") or request.args.get("userId")
    if not user_identifier or user_identifier in ("undefined", "null", ""):
        abort(HTTPStatus.UNAUTHORIZED, description="Missing user identifier")

    # Handle cases where the value might be a stringified number or have extra chars
    try:
        # Strip any whitespace or quotes
        cleaned = str(user_identifier).strip().strip('"').strip("'")
        user_id = int(float(cleaned))  # float first handles "1.0" style strings
    except (ValueError, TypeError):
        abort(HTTPStatus.BAD_REQUEST, description=f"Invalid user identifier: {user_identifier}")

    user = User.query.get(user_id)
    if not user:
        abort(HTTPStatus.NOT_FOUND, description="User not found")

    return user


def add_points(user: User, delta: int, reason: str, metadata: Optional[Dict[str, Any]] = None) -> PointsLedger:
    ledger = PointsLedger(user_id=user.id, delta=delta, reason=reason, payload=metadata or {})
    user.current_points = (user.current_points or 0) + delta
    db.session.add(ledger)
    return ledger


def get_gemini_service():
    return current_app.extensions.get("gemini_service")

