from http import HTTPStatus

from flask import Blueprint, request

from ..extensions import db
from ..models import ChallengeAssignment
from ..utils import add_points, get_gemini_service, get_user_from_request

challenges_bp = Blueprint("challenges", __name__, url_prefix="/api/challenges")


@challenges_bp.get("")
def list_challenges():
    user = get_user_from_request()
    challenges = (
        ChallengeAssignment.query.filter_by(user_id=user.id)
        .order_by(ChallengeAssignment.created_at.desc())
        .all()
    )
    return {"challenges": [challenge.to_dict() for challenge in challenges]}, HTTPStatus.OK


@challenges_bp.post("/<int:challenge_id>/complete")
def complete_challenge(challenge_id: int):
    user = get_user_from_request()
    challenge = ChallengeAssignment.query.filter_by(user_id=user.id, id=challenge_id).first()
    if not challenge:
        return {"message": "Challenge not found"}, HTTPStatus.NOT_FOUND

    status = request.json.get("status", "completed") if request.is_json else "completed"
    challenge.status = status
    delta = challenge.points if status == "completed" else 0

    ledger_entry = None
    if delta > 0:
        ledger_entry = add_points(user, delta, reason="challenge_completed", metadata={"challengeId": challenge.id})

    db.session.commit()

    response = {"challenge": challenge.to_dict()}
    if ledger_entry:
        response["ledger"] = ledger_entry.to_dict()
    return response, HTTPStatus.OK


@challenges_bp.post("/regenerate")
def regenerate_challenges():
    user = get_user_from_request()
    gemini = get_gemini_service()

    # remove incomplete challenges
    ChallengeAssignment.query.filter(
        ChallengeAssignment.user_id == user.id, ChallengeAssignment.status != "completed"
    ).delete(synchronize_session=False)

    answers = {}
    if user.questionnaire_responses:
        answers = user.questionnaire_responses[-1].answers or {}
    new_challenges = gemini.generate_challenges(answers, count=3)

    created = []
    for challenge in new_challenges:
        record = ChallengeAssignment(
            user_id=user.id,
            title=challenge.get("title", "Action"),
            description=challenge.get("description", ""),
            category=challenge.get("category"),
            points=challenge.get("estimatedPoints", 25),
            status="assigned",
            payload=challenge,
        )
        db.session.add(record)
        created.append(record)

    db.session.commit()
    return {"challenges": [challenge.to_dict() for challenge in created]}, HTTPStatus.CREATED

