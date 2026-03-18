from models import db, WorkoutTemplate, TemplateExercise
from app import app

def seed_data():
    with app.app_context():
        db.create_all()

        # Prevent duplication during early development
        if WorkoutTemplate.query.first():
            print("Templates already seeded. Skipping...")
            return
        
        template_date = [
            
            # Push Day
            {
                # Workout
                "name": "Push Day (Chest, Shoulders, Tricepts)",
                "description" : "A strength-focused workout targeting pushing muscles including chest, shoulders, and tricepts.",
                "goal" : "strength",
                "difficulty" : "intermediate",
                "duration" : 45,
                # Exercise
                "exercises" : [
                    {
                        "name" : "Bench Press",
                        "description" : "Lie flat on a bench, lower the dumbbell to your chest, then press it upward until arms are fully extended.",
                        "sets" : 3,
                        "reps" : 8
                    },
                    {
                        "name" : "Shoulder Press",
                        "description" : "Press dumbbells or a barbell overhead from shoulder level until arms are straight, then lower slowly.",
                        "sets" : 3,
                        "reps" : 10
                    },
                    {
                        "name" : "Tricep Dips",
                        "description" : "Lower your body using parallel bars or a bench by bending your elbows, then push back up to starting position.",
                        "sets" : 3,
                        "reps" : 12
                    }
                ]
            }
        ]