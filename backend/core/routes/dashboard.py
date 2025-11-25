from http import HTTPStatus

from flask import Blueprint

from ..models import ChallengeAssignment, CompanyPlan, EnergyMetric, PointsLedger, ProductRecommendation
from ..utils import get_user_from_request

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@dashboard_bp.get("")
def dashboard_summary():
    user = get_user_from_request()

    metrics = (
        EnergyMetric.query.filter_by(user_id=user.id)
        .order_by(EnergyMetric.metric_date.asc())
        .all()
    )
    challenges = (
        ChallengeAssignment.query.filter_by(user_id=user.id)
        .order_by(ChallengeAssignment.created_at.desc())
        .limit(3)
        .all()
    )
    products = (
        ProductRecommendation.query.filter_by(user_id=user.id)
        .order_by(ProductRecommendation.created_at.desc())
        .limit(3)
        .all()
    )
    plans = (
        CompanyPlan.query.filter_by(user_id=user.id)
        .order_by(CompanyPlan.created_at.desc())
        .limit(3)
        .all()
    )
    ledger = (
        PointsLedger.query.filter_by(user_id=user.id)
        .order_by(PointsLedger.created_at.desc())
        .limit(5)
        .all()
    )

    thermometer = _build_thermometer(metrics)
    energy_summary = _build_energy_summary(metrics)

    return {
        "user": user.to_dict(),
        "thermometer": thermometer,
        "emissions": [metric.to_dict() for metric in metrics],
        "energy": energy_summary,
        "challenges": [challenge.to_dict() for challenge in challenges],
        "products": [product.to_dict() for product in products],
        "companyPlans": [plan.to_dict() for plan in plans],
        "ledger": [entry.to_dict() for entry in ledger],
    }, HTTPStatus.OK


def _build_thermometer(metrics):
    if not metrics:
        return {"value": 0, "target": 0}
    latest = metrics[-1]
    value = latest.gas_usage
    target = latest.gas_target or 1
    percent = round((value / target) * 100, 2) if target else 0
    return {"value": value, "target": target, "percent": percent}


def _build_energy_summary(metrics):
    if not metrics:
        return {"gasUsage": 0, "electricity": 0, "emissions": 0}

    latest = metrics[-1]
    avg_gas = sum(metric.gas_usage for metric in metrics) / len(metrics)
    avg_emission = sum(metric.emission_estimate for metric in metrics) / len(metrics)
    return {
        "gasUsage": round(latest.gas_usage, 2),
        "electricity": round(latest.energy_consumption, 2),
        "emissions": round(avg_emission, 2),
        "trend": "down" if latest.gas_usage <= avg_gas else "up",
    }

