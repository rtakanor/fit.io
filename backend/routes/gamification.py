from flask import Blueprint, request, jsonify
from models import db
from models.xp import UserXP, XPHistory
from models.user import User
from models.user_stats import UserStats
from routes.auth import token_required

xp_bp = Blueprint("xp_bp", __name__, url_prefix="/api/xp")

# Define XP amounts per activity type
XP_AMOUNTS = {
    "meal": 10,
    "workout": 25
}

LEVEL_THRESHOLDS = [
    0,
    200,
    500,
    1000,
    2000,
    3500,
    5500,
    8000,
    12000,
    18000,
]

def award_xp(user_id, activity_type):
    xp_amount = XP_AMOUNTS.get(activity_type, 0)
    if xp_amount == 0:
        return {"leveled_up": False, "new_level": None, "xp_earned": 0}
    
    # Apply streak multiplier (streak >= 3 = 1.5x XP)
    user_stats = UserStats.query.filter_by(user_id=user_id).first()
    if user_stats and user_stats.current_streak >= 3:
        xp_amount = int(xp_amount * 1.5)
    
    # Update user's total XP
    user_xp = UserXP.query.filter_by(user_id=user_id).first()
    if not user_xp:
        user_xp = UserXP(user_id=user_id, total_xp=0, level=1)
        db.session.add(user_xp)

    # Add XP to user's total
    old_level = user_xp.level
    user_xp.total_xp += xp_amount

    # Check for level up
    new_level = old_level
    for i, threshold in enumerate(LEVEL_THRESHOLDS):
        if user_xp.total_xp >= threshold:
            new_level = i + 1
    new_level = min(new_level, len(LEVEL_THRESHOLDS))  # Cap level at max defined
    user_xp.level = new_level

    # Record this event in history 
    history = XPHistory(user_id=user_id, activity_type=activity_type, xp_amount=xp_amount)
    db.session.add(history)
    db.session.commit()

    return {
        "leveled_up": new_level > old_level,
        "new_level": new_level,
        "xp_earned": xp_amount
    }
def deduct_xp(user_id, activity_type):
    xp_amount = XP_AMOUNTS.get(activity_type, 0)
    if xp_amount == 0:
        return

    user_xp = UserXP.query.filter_by(user_id=user_id).first()
    if not user_xp:
        return

    user_xp.total_xp = max(0, user_xp.total_xp - xp_amount)

    # Recalculate level based on new total
    new_level = 1
    for i, threshold in enumerate(LEVEL_THRESHOLDS):
        if user_xp.total_xp >= threshold:
            new_level = i + 1
    user_xp.level = min(new_level, len(LEVEL_THRESHOLDS))

    # Remove most recent matching history entry
    history = XPHistory.query.filter_by(user_id=user_id, activity_type=activity_type)\
        .order_by(XPHistory.earned_at.desc()).first()
    if history:
        db.session.delete(history)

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
    
    recent_history = XPHistory.query.filter_by(user_id=user.id)\
        .order_by(XPHistory.earned_at.desc())\
        .limit(3).all()
    
    history_list = [
        {
            "activity_type": h.activity_type,
            "xp_amount": h.xp_amount,
            "earned_at": h.earned_at.strftime("%Y-%m-%d")
        }
        for h in recent_history
    ]
    
    return jsonify({
        "total_xp": total_xp,
        "level": level,
        "xp_to_next_level": max(xp_to_next_level, 0),
        "progress_percentage": min(max(progress_percentage, 0), 100),
        "recent_history": history_list
    }), 200