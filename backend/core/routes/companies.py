from http import HTTPStatus

from flask import Blueprint

from sqlalchemy import or_

from ..extensions import db
from ..models import CompanyPlan
from ..utils import get_gemini_service, get_user_from_request

companies_bp = Blueprint("companies", __name__, url_prefix="/api/companies")


@companies_bp.get("")
def list_company_plans():
    user = get_user_from_request()
    plans = CompanyPlan.query.filter(
        or_(CompanyPlan.user_id == user.id, CompanyPlan.user_id.is_(None))
    ).order_by(CompanyPlan.created_at.desc()).all()
    return {"plans": [plan.to_dict() for plan in plans]}, HTTPStatus.OK


@companies_bp.post("/refresh")
def refresh_plans():
    user = get_user_from_request()
    gemini = get_gemini_service()
    answers = {}
    if user.questionnaire_responses:
        answers = user.questionnaire_responses[-1].answers or {}

    CompanyPlan.query.filter_by(user_id=user.id).delete(synchronize_session=False)
    plans = gemini.recommend_company_plans(answers, count=3)
    created = []
    for plan in plans:
        record = CompanyPlan(
            user_id=user.id,
            title=plan.get("title", "Renewable Plan"),
            provider=plan.get("provider"),
            description=plan.get("description", ""),
            incentive=plan.get("incentive"),
            action_url=plan.get("actionUrl"),
            payload=plan,
        )
        db.session.add(record)
        created.append(record)

    db.session.commit()
    return {"plans": [plan.to_dict() for plan in created]}, HTTPStatus.CREATED

