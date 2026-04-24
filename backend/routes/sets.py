from flask import Blueprint, request, jsonify
from routes.auth import token_required
from flask_jwt_extended import jwt_required, get_jwt_identity

# Import services
from services.set_service import (
    get_sets_for_exercise_service,
    create_set_service,
    update_set_service, 
    delete_set_service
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
    if isinstance(result, tuple):
        return result
    return jsonify(result), 201

# ---------------------
# PATCH a set to update
# ---------------------

@sets_bp.route("/<int:set_id>", methods=["PATCH"])
@token_required
def update_set(email, set_id):
    data = request.get_json()
    return update_set_service(email, set_id, data)

# ---------------------
# DELETE a set
# ---------------------
@sets_bp.route("/<int:set_id>", methods=["DELETE"])
@token_required
def delete_set(email, set_id):
    return delete_set_service(email, set_id)