from datetime import date, timedelta
from http import HTTPStatus
import random
import re

from flask import Blueprint, request
from werkzeug.security import check_password_hash, generate_password_hash

from ..extensions import db
from ..models import (
    ChallengeAssignment,
    CompanyPlan,
    EnergyMetric,
    ProductRecommendation,
    QuestionnaireResponse,
    User,
)
from ..utils import add_points, get_gemini_service, get_user_from_request

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.post("/signup")
def signup():
    payload = request.get_json(force=True)
    required_fields = ["name", "email", "password", "answers"]
    if not all(field in payload for field in required_fields):
        return {"message": "Missing fields"}, HTTPStatus.BAD_REQUEST

    email = payload["email"].lower().strip()
    if User.query.filter_by(email=email).first():
        return {"message": "Email already registered"}, HTTPStatus.CONFLICT

    answers = payload["answers"]
    gemini = get_gemini_service()
    profile = gemini.score_user_profile(answers)

    user = User(
        name=payload["name"],
        email=email,
        password_hash=generate_password_hash(payload["password"]),
        user_type=answers.get("userType"),
        housing_type=answers.get("housingType"),
        ownership=answers.get("ownership"),
        home_size=answers.get("homeSize"),
        household_adults=_parse_numeric_answer(answers.get("adults")),
        household_children=_parse_numeric_answer(answers.get("children")),
        occupants=_parse_numeric_answer(answers.get("occupants")),
        has_gas_vehicle=answers.get("hasGasVehicle") in ("yes", True),
        baseline_points=profile.get("score", 50),
        current_points=profile.get("score", 50),
        profile_summary=profile,
    )
    db.session.add(user)
    db.session.flush()

    questionnaire = QuestionnaireResponse(user_id=user.id, answers=answers, gemini_payload=profile)
    db.session.add(questionnaire)

    ledger_entry = add_points(
        user,
        profile.get("score", 50),
        reason="signup",
        metadata={"tier": profile.get("tier")},
    )

    _create_energy_metrics(user, profile)
    _create_challenges(user, answers)
    _create_products(user, answers)
    _create_company_plans(user, answers)

    db.session.commit()

    return {
        "user": user.to_dict(),
        "ledger": ledger_entry.to_dict(),
    }, HTTPStatus.CREATED


@auth_bp.post("/login")
def login():
    payload = request.get_json(force=True)
    email = payload.get("email", "").lower().strip()
    password = payload.get("password", "")

    user = User.query.filter_by(email=email).first()
    if not user:
        return {"message": "Invalid credentials"}, HTTPStatus.UNAUTHORIZED

    if not check_password_hash(user.password_hash, password):
        return {"message": "Invalid credentials"}, HTTPStatus.UNAUTHORIZED

    return {"user": user.to_dict()}, HTTPStatus.OK


@auth_bp.get("/me")
def me():
    user = get_user_from_request()
    return {"user": user.to_dict()}, HTTPStatus.OK


def _create_energy_metrics(user: User, profile: dict) -> None:
    target = float(profile.get("targetGasUsage") or 120)
    today = date.today()
    base_usage = target + 40

    for weeks_ago in range(5, -1, -1):
        metric_date = today - timedelta(weeks=weeks_ago * 2)
        noise = random.uniform(-10, 15)
        usage = max(10, base_usage - weeks_ago * 5 + noise)
        consumption = usage * 1.5
        emission = usage * 0.9

        db.session.add(
            EnergyMetric(
                user_id=user.id,
                metric_date=metric_date,
                gas_usage=round(usage, 2),
                gas_target=round(target, 2),
                energy_consumption=round(consumption, 2),
                emission_estimate=round(emission, 2),
            )
        )


def _create_challenges(user: User, answers: dict) -> None:
    gemini = get_gemini_service()
    challenges = gemini.generate_challenges(answers, count=3)
    for challenge in challenges:
        db.session.add(
            ChallengeAssignment(
                user_id=user.id,
                title=challenge.get("title", "Custom Challenge"),
                description=challenge.get("description", ""),
                category=challenge.get("category"),
                points=challenge.get("estimatedPoints", 25),
                status="assigned",
                payload=challenge,
            )
        )


def _create_products(user: User, answers: dict) -> None:
    gemini = get_gemini_service()
    recommendations = gemini.recommend_products(answers, count=3)
    for product in recommendations:
        db.session.add(
            ProductRecommendation(
                user_id=user.id,
                title=product.get("title", "Electrification Upgrade"),
                description=product.get("description", ""),
                category=product.get("category"),
                action_url=product.get("actionUrl"),
                potential_points=random.randint(10, 40),
                payload=product,
            )
        )


def _create_company_plans(user: User, answers: dict) -> None:
    gemini = get_gemini_service()
    plans = gemini.recommend_company_plans(answers, count=3)
    for plan in plans:
        db.session.add(
            CompanyPlan(
                user_id=user.id,
                title=plan.get("title", "Renewable Plan"),
                provider=plan.get("provider"),
                description=plan.get("description", ""),
                incentive=plan.get("incentive"),
                action_url=plan.get("actionUrl"),
                payload=plan,
            )
        )


def _parse_numeric_answer(value) -> int:
    if value is None:
        return 0
    if isinstance(value, (int, float)):
        return int(value)
    if isinstance(value, str):
        stripped = value.strip()
        if stripped.isdigit():
            return int(stripped)
        match = re.search(r"\d+", stripped)
        if match:
            return int(match.group())
    return 0

