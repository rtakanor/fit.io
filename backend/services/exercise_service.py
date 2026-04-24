from models import db, Exercise, Workout, User
from flask import request, jsonify


# -------------------------------------
# Get all exercises for a workout
# -------------------------------------
def get_exercises_for_workout_service(email, workout_id):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    workout = Workout.query.get(workout_id)
    if not workout or workout.user_id != user.id:
        return {"error": "Workout not found"}

    exercises = Exercise.query.filter_by(workout_id=workout_id).all()

    return {
        "exercises": [
            {
                "id": e.id,
                "name": e.name,
                "tags": e.tags
            }
            for e in exercises
        ]
    }


# ---------------------------------------
# Create a new exercise for a workout
# ---------------------------------------
def create_exercise_service(email, workout_id, data):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    workout = Workout.query.get(workout_id)
    if not workout or workout.user_id != user.id:
        return {"error": "Workout not found"}

    data = request.get_json()
    name = data.get("name")

    if not name or name.strip() == "":
        return jsonify({"error": "Exercise name is required"}), 400
    tags = data.get("tags", "")

    # Validation
    if not name or not isinstance(name, str) or len(name.strip()) == 0:
        return {"error": "Exercise name is required and cannot be empty"}

    if tags is not None and not isinstance(tags, str):
        return {"error": "Tags must be a string"}

    new_exercise = Exercise(
        name=name.strip(),
        tags=tags,
        workout_id=workout.id
    )

    db.session.add(new_exercise)
    db.session.commit()

    return {
        "message": "Exercise created successfully",
        "exercise": {
            "id": new_exercise.id,
            "name": new_exercise.name,
            "tags": new_exercise.tags
        }
    }