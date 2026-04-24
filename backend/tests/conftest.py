import os
import sys
import pytest
import bcrypt

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import app, limiter
from models import db
from models.user import User
from models.workout import Workout
from models.exercise import Exercise

app.config["TESTING"] = True
app.config["RATELIMIT_ENABLED"] = False
limiter.enabled = False

@pytest.fixture()
def client():
    test_db_path = os.path.join(os.path.dirname(__file__), "test_workouts.db")

    app.config["TESTING"] = True
    app.config["RATELIMIT_ENABLED"] = False
    limiter.disabled = True

    app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{test_db_path}"
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    with app.app_context():
        db.drop_all()
        db.create_all()

    with app.test_client() as client:
        yield client

    with app.app_context():
        db.session.remove()
        db.drop_all()

    if os.path.exists(test_db_path):
        os.remove(test_db_path)


def create_user(email="test@example.com", username="testuser", password="Pass123!"):
    password_hash = bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    user = User(
        username=username,
        email=email,
        password_hash=password_hash
    )

    db.session.add(user)
    db.session.commit()
    db.session.refresh(user)

    return user.id 


# -------------------------
# SEEDED USER
# -------------------------
@pytest.fixture
def seeded_user(client):
    with app.app_context():
        return create_user()


# -------------------------
# SEEDED WORKOUT
# -------------------------
@pytest.fixture
def seeded_workout(client, seeded_user):
    with app.app_context():
        workout = Workout(
            notes="Test Workout",
            user_id=seeded_user
        )

        db.session.add(workout)
        db.session.commit()
        db.session.refresh(workout)

        return workout.id


# -------------------------
# SEEDED EXERCISE 
# -------------------------
@pytest.fixture
def seeded_exercise(client, seeded_workout):
    with app.app_context():
        exercise = Exercise(
            name="Test Exercise",
            workout_id=seeded_workout
        )

        db.session.add(exercise)
        db.session.commit()
        db.session.refresh(exercise)

        return exercise.id