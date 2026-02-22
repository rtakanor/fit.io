from flask import Blueprint, request, jsonify
from models import db, Exercise, Workout, User
from routes.auth import token_required

exercises_bp = Blueprint("exercises_bp", __name__, url_prefix="/api/exercises")

# -------------------------------------
# GET all exercises for a specific workout
# -------------------------------------

@exercises_bp.route("/<int:exercise_id>", methods=["GET"])
@token_required
def get_set(current_user_email, exercise_id):
    #Retrieve all exercises for a specific workout for the logged-in user
    
    #Finds the user in the database
    user = User.query.filter_by(email=current_user_email).first() #LINE TO BE UPDATE WHEN WE FIX USER TO THE DB
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    #Find exercise in database and confirms ownership
    workout = Workout.query.get(exercise_id)
    if not workout or workout.user_id != user.id: #LINE TO BE UPDATE WHEN WE FIX USER TO THE DB
        return jsonify({"error": "Exercise not found"})
    
    #Get all sets for the exercise
    exercises = Exercise.query.filter_by(workout_id=workout_id).all()
    exercises_list = [
        {
            "id": e.id,
            "name": e.name,
            "tags": e.tags
        }
        for e in exercises
    ]

    return jsonify({"exercises": exercises_list}), 200

# ---------------------------------------
# POST a new set for a specific exercise
# ---------------------------------------

@exercises_bp.route("/<int:workout_id>", methods=["POST"])
@token_required
def created_set(current_user_email, workout_id): #NEED TO CHANGE current_user_email when user is in DB
    #Create a new exercise for a specific workout

    data = request.get_json() or {}
    name = data.get("name")
    tags = data.get("tags", "")

    if not name:
        return jsonify({"error": "Exercise name is required"}), 400

    #Finds the user in the database
    user = User.query.filter_by(email=current_user_email).first() #LINE TO BE UPDATE WHEN WE FIX USER TO THE DB
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    #Find workout in database and confirms ownership
    workout = Workout.query.get(workout_id)
    if not workout or workout.user_id != user.id: #LINE TO BE UPDATE WHEN WE FIX USER TO THE DB
        return jsonify({"error": "Exercise not found"})

    #Create a new exercise
    new_exercise = Exercise(
        name=name,
        tags=tags,
        workout_id=workout.id
    )

    db.session.add(new_exercise)
    db.session.commit()

    return jsonify({
        "message": "Exercise created successfully",
        "exercise": {
            "id": new_exercise.id,
            "name": new_exercise.reps,
            "tags": new_exercise.weight
        }
    }), 201


    