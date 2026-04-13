from flask import Blueprint, request, jsonify
from routes.auth import token_required
from models.user import User
from services.user_profile_service import get_profile, update_profile

user_profile_bp = Blueprint("user_profile_bp", __name__, url_prefix="/api/profile")

@user_profile_bp.route("/stats", methods=["GET"])
@token_required
def get_stats(current_user_email):
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    profile = get_profile(user.id) # now returns a dict
    return jsonify(profile), 200

@user_profile_bp.route("/stats", methods=["PUT"])
@token_required
def save_stats(current_user_email):
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    data = request.get_json() or {}
    
    age = data.get("age")
    height = data.get("height")
    weight = data.get("weight")

    errors = []

    if age is not None and (not isinstance(age, (int, float)) or not (1 <= age <= 120)):
        errors.append("Age must be between 1 and 120")
    if height is not None and (not isinstance(height, (int, float)) or height <= 0):
        errors.append("Height must be a positive number")
    if weight is not None and (not isinstance(weight, (int, float)) or weight <= 0):
        errors.append("Weight must be a positive number")
    if errors:
        return jsonify({"errors": errors}), 400
    
    profile = update_profile(user.id, data)
    return jsonify({
        "height": profile.height,
        "weight": profile.weight,
        "age": profile.age,
        "sex": profile.sex,
        "activity_level": profile.activity_level
    }), 200
