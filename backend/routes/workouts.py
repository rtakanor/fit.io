from flask import Blueprint, request, jsonify
from routes.auth import token_required

# Import services
from services.workout_service import (
    get_user_workouts_service,
    create_workout_service,
    start_workout_from_template_service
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
        template_id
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