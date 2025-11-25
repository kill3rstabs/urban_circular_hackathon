from datetime import datetime

from sqlalchemy import UniqueConstraint

from .extensions import db


class TimestampMixin:
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class User(db.Model, TimestampMixin):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)

    user_type = db.Column(db.String(64))
    housing_type = db.Column(db.String(64))
    ownership = db.Column(db.String(64))
    home_size = db.Column(db.String(64))
    household_adults = db.Column(db.Integer, default=0)
    household_children = db.Column(db.Integer, default=0)
    occupants = db.Column(db.Integer, default=0)
    has_gas_vehicle = db.Column(db.Boolean, default=False)

    baseline_points = db.Column(db.Integer, default=0)
    current_points = db.Column(db.Integer, default=0)
    profile_summary = db.Column(db.JSON, default=dict)

    questionnaire_responses = db.relationship("QuestionnaireResponse", backref="user", lazy=True)
    points_ledger = db.relationship("PointsLedger", backref="user", lazy=True)
    energy_metrics = db.relationship("EnergyMetric", backref="user", lazy=True)
    challenges = db.relationship("ChallengeAssignment", backref="user", lazy=True)
    products = db.relationship("ProductRecommendation", backref="user", lazy=True)
    company_plans = db.relationship("CompanyPlan", backref="user", lazy=True)
    posts = db.relationship("SocialPost", backref="user", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "userType": self.user_type,
            "housingType": self.housing_type,
            "ownership": self.ownership,
            "homeSize": self.home_size,
            "household": {
                "adults": self.household_adults,
                "children": self.household_children,
                "occupants": self.occupants,
            },
            "hasGasVehicle": self.has_gas_vehicle,
            "baselinePoints": self.baseline_points,
            "currentPoints": self.current_points,
            "profileSummary": self.profile_summary or {},
        }


class QuestionnaireResponse(db.Model, TimestampMixin):
    __tablename__ = "questionnaire_responses"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    answers = db.Column(db.JSON, nullable=False)
    gemini_payload = db.Column(db.JSON)

    def to_dict(self):
        return {"id": self.id, "answers": self.answers, "geminiPayload": self.gemini_payload}


class PointsLedger(db.Model, TimestampMixin):
    __tablename__ = "points_ledger"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    delta = db.Column(db.Integer, nullable=False)
    reason = db.Column(db.String(120), nullable=False)
    payload = db.Column("metadata", db.JSON, default=dict)

    def to_dict(self):
        return {
            "id": self.id,
            "delta": self.delta,
            "reason": self.reason,
            "timestamp": self.created_at.isoformat(),
            "metadata": self.payload or {},
        }


class EnergyMetric(db.Model, TimestampMixin):
    __tablename__ = "energy_metrics"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    metric_date = db.Column(db.Date, nullable=False)
    gas_usage = db.Column(db.Float, default=0.0)
    gas_target = db.Column(db.Float, default=0.0)
    energy_consumption = db.Column(db.Float, default=0.0)
    emission_estimate = db.Column(db.Float, default=0.0)

    def to_dict(self):
        return {
            "date": self.metric_date.isoformat(),
            "gasUsage": self.gas_usage,
            "gasTarget": self.gas_target,
            "energyConsumption": self.energy_consumption,
            "emissionEstimate": self.emission_estimate,
        }


class ChallengeAssignment(db.Model, TimestampMixin):
    __tablename__ = "challenge_assignments"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(64))
    points = db.Column(db.Integer, default=10)
    status = db.Column(db.String(32), default="assigned")
    payload = db.Column("metadata", db.JSON, default=dict)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "category": self.category,
            "points": self.points,
            "status": self.status,
            "metadata": self.payload or {},
        }


class ProductRecommendation(db.Model, TimestampMixin):
    __tablename__ = "product_recommendations"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(64))
    action_url = db.Column(db.String(500))
    status = db.Column(db.String(32), default="suggested")
    potential_points = db.Column(db.Integer, default=15)
    payload = db.Column("metadata", db.JSON, default=dict)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "category": self.category,
            "actionUrl": self.action_url,
            "status": self.status,
            "potentialPoints": self.potential_points,
            "metadata": self.payload or {},
        }


class CompanyPlan(db.Model, TimestampMixin):
    __tablename__ = "company_plans"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    title = db.Column(db.String(255), nullable=False)
    provider = db.Column(db.String(255))
    description = db.Column(db.Text, nullable=False)
    incentive = db.Column(db.String(255))
    action_url = db.Column(db.String(500))
    payload = db.Column("metadata", db.JSON, default=dict)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "provider": self.provider,
            "description": self.description,
            "incentive": self.incentive,
            "actionUrl": self.action_url,
            "metadata": self.payload or {},
        }


class SocialPost(db.Model, TimestampMixin):
    __tablename__ = "social_posts"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    content = db.Column(db.Text, nullable=False)
    media_url = db.Column(db.String(500))
    likes_count = db.Column(db.Integer, default=0)

    likes = db.relationship("SocialLike", backref="post", lazy=True)

    def to_dict(self, current_user_id: int | None = None):
        has_liked = False
        if current_user_id is not None:
            has_liked = any(like.user_id == current_user_id for like in self.likes)
        return {
            "id": self.id,
            "userId": self.user_id,
            "content": self.content,
            "mediaUrl": self.media_url,
            "likes": self.likes_count,
            "createdAt": self.created_at.isoformat(),
            "hasLiked": has_liked,
            "author": {
                "name": self.user.name if self.user else "Unknown",
            },
        }


class SocialLike(db.Model, TimestampMixin):
    __tablename__ = "social_likes"
    __table_args__ = (UniqueConstraint("user_id", "post_id", name="uq_like_user_post"),)

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey("social_posts.id"), nullable=False)


