from flask import Blueprint, request, jsonify
from routes.auth import token_required
from services.workout_service import get_workout_service

# Import services
from services.workout_service import (
    get_user_workouts_service,
    create_workout_service,
    start_workout_from_template_service,
    get_active_workout_service,
    complete_workout_service,
    clone_workout_service,
    delete_workout_service
)

from services.template_service import (
    get_templates_service,
    copy_template_service,
)

workouts_bp = Blueprint("workouts_bp", __name__, url_prefix="/api/workouts")

# ---------------------------------------
# GET all workouts for the logged-in user
# ---------------------------------------

@workouts_bp.route("/", methods=["GET"])
@token_required
def get_workouts(current_user_email):
    result = get_user_workouts_service(current_user_email)
    return jsonify(result), 200
 
# -----------------------------------------------------------------------
# GET all template workouts and filter/browse them on specific paramaters
# -----------------------------------------------------------------------

@workouts_bp.route("/templates", methods=["GET"])
@token_required
def get_templates(current_user_email):
    filters = request.args
    result = get_templates_service(current_user_email, filters)
    return jsonify(result), 200

# -----------------------------------------
# POST a new workout for the logged-in user
# -----------------------------------------

@workouts_bp.route("/", methods=["POST"])
@token_required
def create_workouts(current_user_email):
    data = request.get_json() or {}
    result = create_workout_service(current_user_email, data)
    return jsonify(result), 201

# ----------------------------------------------
# POST templated workouts for the logged-in user
# ----------------------------------------------

@workouts_bp.route("/start-from-template", methods=["POST"])
@token_required
def start_workout_from_template(current_user_email):
    data = request.get_json() or {}
    template_id = data.get("template_id")

    result = start_workout_from_template_service(
        current_user_email,
        template_id,
        data
    )

    return jsonify(result), 201

# ----------------------------------------------
# POST copy templated workouts to user's account
# ----------------------------------------------

@workouts_bp.route("/copy-template", methods=["POST"])
@token_required
def copy_template(current_user_email):
    data = request.get_json() or {}
    template_id = data.get("template_id")

    result = copy_template_service(current_user_email, template_id)
    return jsonify(result), 201

# -------------------
# GET active workout
# -------------------
@workouts_bp.route("/active", methods=["GET"])
@token_required
def get_active_workout(current_user_email):
    result = get_active_workout_service(current_user_email)
    return jsonify(result), 200

# --------------------------
# Update workout to complete
# --------------------------
@workouts_bp.route("/<int:workout_id>/complete", methods=["PATCH"])
@token_required
def complete_workout(current_user_email, workout_id):
    result = complete_workout_service(current_user_email, workout_id)
    return jsonify(result), 200

@workouts_bp.route("/<int:workout_id>", methods=["GET"])
@token_required
def get_workout(current_user_email, workout_id):
    result = get_workout_service(current_user_email, workout_id)

    if "error" in result:
        return jsonify(result), 404

    return jsonify(result), 200

@workouts_bp.route("/<int:workout_id>/clone", methods=["POST"])
@token_required
def clone_workout(current_user_email, workout_id):
    result = clone_workout_service(current_user_email, workout_id)
    return jsonify(result), 201

@workouts_bp.route("/<int:workout_id>", methods=["DELETE"])
@token_required
def delete_workout(current_user_email, workout_id):
    result = delete_workout_service(current_user_email, workout_id)
    return jsonify(result), 200