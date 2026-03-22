from flask import Blueprint, request, jsonify
from models import db
from models.xp import UserXP, XPHistory
from models.user import User 
from routes.auth import token_required

xp_bp = Blueprint("xp_bp", __name__, url_prefix="/api/xp")

# Define XP amounts per activity type
XP_AMOUNTS = {
    "meal": 10,
    "workout": 25
}

LEVEL_THRESHOLDS = [
    0,
    100,
    250,
    500,
    1000,
    2000,
    5000
]

def award_xp(user_id, activity_type):
    xp_amount = XP_AMOUNTS.get(activity_type, 0)
    if xp_amount == 0:
        return
    
    # Update user's total XP
    user_xp = UserXP.query.filter_by(user_id=user_id).first()
    if not user_xp:
        user_xp = UserXP(user_id=user_id, total_xp=0, level=1)
        db.session.add(user_xp)

    # Add XP to user's total
    user_xp.total_xp += xp_amount

    # Record this event in history 
    history = XPHistory(user_id=user_id, activity_type=activity_type, xp_amount=xp_amount)
    db.session.add(history)
    db.session.commit()

@xp_bp.route("/", methods=["GET"])
@token_required
def get_xp(current_user_email):
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    user_xp = UserXP.query.filter_by(user_id=user.id).first()
    if not user_xp:
        user_xp = UserXP(user_id=user.id, total_xp = 0, level=1)
        db.session.add(user_xp)
        db.session.commit()

    total_xp = user_xp.total_xp
    level = user_xp.level

    if level < len(LEVEL_THRESHOLDS):
        xp_to_next_level = LEVEL_THRESHOLDS[level] - total_xp
        progress_percentage = round((total_xp - LEVEL_THRESHOLDS[level - 1]) / (LEVEL_THRESHOLDS[level] - LEVEL_THRESHOLDS[level -1]) * 100)
    else:
        xp_to_next_level = 0
        progress_percentage = 100
    
    return jsonify({
        "total_xp": total_xp,
        "level": level,
        "xp_to_next_level": max(xp_to_next_level, 0),
        "progress_percentage": min(max(progress_percentage, 0), 100)
    }), 200