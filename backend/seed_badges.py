from pathlib import Path
from dotenv import load_dotenv
import os
from flask import Flask
from models import db
from models.badge_definition import BadgeDefinition

load_dotenv(Path(__file__).resolve().parent / ".env")

DEFAULT_BADGES = [
    ("FIRST_WORKOUT", "First Workout", "Log your first workout"),
    ("TEN_WORKOUTS", "10 Workouts", "Complete 10 workouts"),
    ("TWENTYFIVE_WORKOUTS", "25 Workouts", "Complete 25 workouts"),
    ("THREE_DAY_STREAK", "3-Day Streak", "Stay active for 3 days in a row"),
    ("SEVEN_DAY_STREAK", "7-Day Streak", "Stay active for 7 days in a row"),
]

def create_app():
    app = Flask(__name__)
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    db.init_app(app)
    return app

def seed_badges():
    app = create_app()
    with app.app_context():
        db.create_all()

        added = 0
        for code, name, desc in DEFAULT_BADGES:
            exists = BadgeDefinition.query.filter_by(code=code).first()
            if not exists:
                db.session.add(BadgeDefinition(code=code, name=name, description=desc))
                added += 1

        db.session.commit()
        print(f"Seeded badge definitions. Added {added} new badge(s).")

if __name__ == "__main__":
    seed_badges()