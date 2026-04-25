import pytest
import jwt
from datetime import datetime, timedelta

from models import db
from models.user import User
from models.badge_definition import BadgeDefinition
from app import app, JWT_SECRET, JWT_ALG


def seed_first_workout_badge():
    badge = BadgeDefinition.query.filter_by(code="FIRST_WORKOUT").first()
    if not badge:
        badge = BadgeDefinition(
            code="FIRST_WORKOUT",
            name="First Workout",
            description="Log your first workout",
            is_active=True
        )
        db.session.add(badge)
        db.session.commit()
    return badge


def create_test_user():
    user = User(
        username="testuser_api",
        email="testuser_api@example.com",
        password_hash="hashed_pw"
    )
    db.session.add(user)
    db.session.commit()
    return user


def make_token(user):
    payload = {
        "sub": user.email,
        "username": user.username,
        "iat": datetime.utcnow(),
        "exp": datetime.utcnow() + timedelta(minutes=60)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


def test_create_workout_returns_new_badges_first_workout():
    with app.app_context():
        db.drop_all()
        db.create_all()

        seed_first_workout_badge()
        user = create_test_user()
        token = make_token(user)

        client = app.test_client()
        response = client.post(
            "/api/workouts/",
            json={"notes": "First workout test"},
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 201

        data = response.get_json()
        assert "message" in data
        assert "workout" in data
        assert "xp" in data
        assert "new_badges" in data
        assert len(data["new_badges"]) == 1
        assert data["new_badges"][0]["code"] == "FIRST_WORKOUT"