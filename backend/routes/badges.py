from flask import Blueprint, jsonify
from models import db
from models.badge_award import BadgeAward
from models.badge_definition import BadgeDefinition
from models.user import User
from routes.auth import token_required

badges_bp = Blueprint("badges_bp", __name__, url_prefix="/api/badges")


@badges_bp.route("/", methods=["GET"])
@token_required
def get_user_badges(current_user_email):
    # Find user
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    # Get all badges for this user
    badges = (
        db.session.query(BadgeAward, BadgeDefinition)
        .join(BadgeDefinition, BadgeDefinition.id == BadgeAward.badge_id)
        .filter(BadgeAward.user_id == user.id)
        .order_by(BadgeAward.awarded_at.desc())
        .all()
    )

    result = []
    for award, definition in badges:
        result.append({
            "code": definition.code,
            "name": definition.name,
            "description": definition.description,
            "awarded_at": award.awarded_at.isoformat()
        })

    return jsonify(result), 200