from models import db, Set, Exercise, User
from flask import request, jsonify

# -------------------------------------
# Get all sets for an exercise
# -------------------------------------
def get_sets_for_exercise_service(email, exercise_id):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    exercise = Exercise.query.get(exercise_id)
    if not exercise or exercise.workout.user_id != user.id:
        return {"error": "Exercise not found"}

    sets = Set.query.filter_by(exercise_id=exercise_id).all()

    return {
        "sets": [
            {
                "id": s.id,
                "reps": s.reps,
                "weight": s.weight
            }
            for s in sets
        ]
    }


# ---------------------------------------
# Create a new set for an exercise
# ---------------------------------------
def create_set_service(email, exercise_id, data):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    exercise = Exercise.query.get(exercise_id)
    if not exercise or exercise.workout.user_id != user.id:
        return {"error": "Exercise not found"}

    data = request.get_json()
    reps = data.get("reps")
    weight = data.get("weight")

    if reps is None or weight is None:
        return jsonify({"error": "Reps and weight are required"}), 400

    # Required validation
    if reps is None or weight is None:
        return {"error": "Reps and weight are required"}

    # Type validation
    try:
        reps = int(reps)
        weight = float(weight)
    except (ValueError, TypeError):
        return {"error": "Reps must be an integer and weight must be a number"}

    # Logic validation
    if reps <= 0:
        return {"error": "Reps must be greater than 0"}

    if weight < 0:
        return {"error": "Weight cannot be negative"}

    new_set = Set(
        reps=reps,
        weight=weight,
        exercise_id=exercise.id
    )

    db.session.add(new_set)
    db.session.commit()

    return {
        "message": "Set created successfully",
        "set": {
            "id": new_set.id,
            "reps": new_set.reps,
            "weight": new_set.weight
        }
    }

# -------------
# Update a set
# -------------
def update_set_service(email, set_id, data):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}
    
    s = Set.query.get(set_id)
    if not s or s.exercise.workout.user_id != user.id:
        return {"error": "Set not found"}
    
    if "reps" in data:
        s.reps = int(data["reps"])

    if "weight" in data:
        s.weight = float(data["weight"])
    
    db.session.commit()

    return {"message": "Set updated"}

# ------------
# Delete Set
# ------------
def delete_set_service(email,set_id):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}
    
    s = Set.query.get(set_id)
    if not s or s.exercise.workout.user_id != user.id:
        return {"error": "Set not found"}
    
    db.session.delete(s)
    db.session.commit()

    return{"message": "Set deleted"}