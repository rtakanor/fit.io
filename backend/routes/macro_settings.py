from flask import Blueprint, request, jsonify
from routes.auth import token_required
from models.user import User
from services.macro_goals_service import get_goals, update_goals

macro_goals_bp = Blueprint("macro_goals_bp", __name__, url_prefix="/api/macros")

@macro_goals_bp.route("/goals", methods=["GET"])
@token_required
def fetch_goals(current_user_email):
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    goals = get_goals(user.id) # now returns a dict
    return jsonify(goals), 200

@macro_goals_bp.route("/goals", methods=["PUT"])
@token_required
def save_goals(current_user_email):
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    data = request.get_json() or {}
    goals = update_goals(user.id, data)
    return jsonify({
        "calories": goals.calories,
        "protein": goals.protein,
        "carbs": goals.carbs,
        "fats": goals.fats
    }), 200
