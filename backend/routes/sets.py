from flask import Blueprint, request, jsonify
from models import db, Set, Exercise, Workout, User
from routes.auth import token_required

sets_bp = Blueprint("sets_bp", __name__, url_prefix="/api/sets")

# -------------------------------------
# GET all sets for a specific exercise
# -------------------------------------

@sets_bp.route("/<int:exercise_id>", methods=["GET"])
@token_required
def get_set(current_user_email, exercise_id):
    #Retrieve all sets for a specific exercise for the logged-in user
    
    #Finds the user in the database
    user = User.query.filter_by(email=current_user_email).first() 
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    #Find exercise in database and confirms ownership
    exercise = Exercise.query.get(exercise_id)
    if not exercise or exercise.workout.user_id != user.id: 
        return jsonify({"error": "Exercise not found"}), 404
    
    #Get all sets for the exercise
    sets = Set.query.filter_by(exercise_id=exercise_id).all()
    sets_list = [
        {
            "id": s.id,
            "reps": s.reps,
            "weight": s.weight
        }
        for s in sets
    ]

    return jsonify({"sets": sets_list}), 200

# ---------------------------------------
# POST a new set for a specific exercise
# ---------------------------------------

@sets_bp.route("/<int:exercise_id>", methods=["POST"])
@token_required
def created_set(current_user_email, exercise_id): 
    #Create a new set for a specific exercise

    data = request.get_json() or {}
    reps = data.get("reps")
    weight = data.get("weight")

    #Required field validation
    if reps is None or weight is None:
        return jsonify({"error": "Reps and weight are required"}), 400
    
    #Type validation
    try:
        reps = int(reps)
        weight = float(weight)
    except (ValueError, TypeError):
        return jsonify({"error: Reps must be an integer and weight must be a number"}), 400
    
    #Logic validation
    if reps <= 0:
        return jsonify({"error": "Reps must be greater than 0"}), 400
    
    if weight < 0:
        return jsonify({"error": "Weight cannot be negative"}), 400
    
    #Finds the user in the database
    user = User.query.filter_by(email=current_user_email).first() 
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    #Find exercise in database and confirms ownership
    exercise = Exercise.query.get(exercise_id)
    if not exercise or exercise.workout.user_id != user.id:
        return jsonify({"error": "Exercise not found"}), 404

    #Create a new set
    new_set = Set(
        reps=reps,
        weight=weight,
        exercise_id=exercise.id
    )

    db.session.add(new_set)
    db.session.commit()

    return jsonify({
        "message": "Set created successfully",
        "set": {
            "id": new_set.id,
            "reps": new_set.reps,
            "weight": new_set.weight
        }
    }), 201


    