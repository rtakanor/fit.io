from models import db, Workout, User
from models.template import WorkoutTemplate, TemplateExercise
from models.exercise import Exercise
from models.set import Set
from datetime import datetime
from services.xp_service import award_xp
from services.badges import check_and_award_workout_badges

# ---------------------------------------
# Get all workouts for user
# ---------------------------------------
def get_user_workouts_service(email):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    workouts = Workout.query.filter_by(user_id=user.id).all()

    return {
        "workouts": [
            {
                "id": w.id,
                "date": w.date.strftime("%Y-%m-%d %H:%M:%S"),
                "notes": w.notes
            }
            for w in workouts
        ]
    }


# ---------------------------------------
# Create new workout
# ---------------------------------------
def create_workout_service(email, data):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    notes = data.get("notes", "")

    new_workout = Workout(
        user_id=user.id,
        notes=notes
    )

    db.session.add(new_workout)
    db.session.commit()

    xp_result = award_xp(user.id, "workout")
    new_badges = check_and_award_workout_badges(user.id)

    return {
        "message": "Workout created successfully",
        "xp": xp_result,
        "workout": {
            "id": new_workout.id,
            "date": new_workout.date.strftime("%Y-%m-%d %H:%M:%S"),
            "notes": new_workout.notes
        },
        "new_badges": new_badges
    }


# ---------------------------------------
# Start workout from template
# ---------------------------------------
def start_workout_from_template_service(email, template_id):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    template = WorkoutTemplate.query.get(template_id)
    if not template:
        return {"error": "Template not found"}

    new_workout = Workout(
        user_id=user.id,
        notes=f"Started from template: {template.name}"
    )

    db.session.add(new_workout)
    db.session.flush()

    # Copy exercises
    for te in template.exercises:
        new_exercise = Exercise(
            name=te.name,
            tags=template.goal,
            workout_id=new_workout.id
        )
        db.session.add(new_exercise)
        db.session.flush()

        for _ in range(te.sets):
            db.session.add(Set(
                reps=te.reps,
                weight=0,
                exercise_id=new_exercise.id
            ))

    db.session.commit()

    return {
        "message": "Workout started from template",
        "workout_id": new_workout.id
    }