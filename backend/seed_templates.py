from models import db, WorkoutTemplate, TemplateExercise
from app import app

def seed_data():
    with app.app_context():
        db.create_all()

        # Prevent duplication during early development
        if WorkoutTemplate.query.first():
            print("Templates already seeded. Skipping...")
            return