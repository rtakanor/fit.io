from flask import Blueprint, request, jsonify
from routes.auth import token_required

# Import services
from services.set_service import (
    get_sets_for_exercise_service,
    create_set_service
)

sets_bp = Blueprint("sets_bp", __name__, url_prefix="/api/sets")

# -------------------------------------
# GET all sets for a specific exercise
# -------------------------------------

@sets_bp.route("/<int:exercise_id>", methods=["GET"])
@token_required
def get_sets(current_user_email, exercise_id):
    result = get_sets_for_exercise_service(current_user_email, exercise_id)
    return jsonify(result), 200

# ---------------------------------------
# POST a new set for a specific exercise
# ---------------------------------------

@sets_bp.route("/<int:exercise_id>", methods=["POST"])
@token_required
def create_set(current_user_email, exercise_id):
    data = request.get_json() or {}
    result = create_set_service(current_user_email, exercise_id, data)
    return jsonify(result), 201