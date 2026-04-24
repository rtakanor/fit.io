from flask import Blueprint, request, jsonify
from routes.auth import token_required

# Import services
from services.exercise_service import (
    get_exercises_for_workout_service,
    create_exercise_service
)

exercises_bp = Blueprint("exercises_bp", __name__, url_prefix="/api/exercises")

# -------------------------------------
# GET all exercises for a specific workout
# -------------------------------------

@exercises_bp.route("/<int:workout_id>", methods=["GET"])
@token_required
def get_exercises(current_user_email, workout_id):
    result = get_exercises_for_workout_service(current_user_email, workout_id)
    if isinstance(result, tuple):
        return result
    return jsonify(result), 200

# ---------------------------------------
# POST a new exercise for a specific workout
# ---------------------------------------

@exercises_bp.route("/<int:workout_id>", methods=["POST"])
@token_required
def create_exercise(current_user_email, workout_id):
    data = request.get_json() or {}
    result = create_exercise_service(current_user_email, workout_id, data)
    if isinstance(result, tuple):
        return result
    return jsonify(result), 201