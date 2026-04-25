import pytest

from app import app
from models import db
from models.user import User
from models.workout import Workout
from models.badge_definition import BadgeDefinition
from models.badge_award import BadgeAward
from services.badges import check_and_award_workout_badges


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
        username="testuser_badges",
        email="testuser_badges@example.com",
        password_hash="hashed_pw"
    )
    db.session.add(user)
    db.session.commit()
    return user


def create_test_workout(user_id):
    workout = Workout(user_id=user_id, notes="Test workout")
    db.session.add(workout)
    db.session.commit()
    return workout


def test_check_and_award_workout_badges_first_workout():
    with app.app_context():
        db.drop_all()
        db.create_all()

        seed_first_workout_badge()
        user = create_test_user()
        create_test_workout(user.id)

        awarded = check_and_award_workout_badges(user.id)

        assert len(awarded) == 1
        assert awarded[0]["code"] == "FIRST_WORKOUT"
        assert awarded[0]["name"] == "First Workout"
        assert awarded[0]["description"] == "Log your first workout"


def test_check_and_award_workout_badges_no_duplicate_award():
    with app.app_context():
        db.drop_all()
        db.create_all()

        seed_first_workout_badge()
        user = create_test_user()
        create_test_workout(user.id)

        first_award = check_and_award_workout_badges(user.id)
        second_award = check_and_award_workout_badges(user.id)

        assert len(first_award) == 1
        assert first_award[0]["code"] == "FIRST_WORKOUT"
        assert second_award == []

        badge = BadgeDefinition.query.filter_by(code="FIRST_WORKOUT").first()
        awards = BadgeAward.query.filter_by(user_id=user.id, badge_id=badge.id).all()
        assert len(awards) == 1