from flask import Blueprint, request, jsonify
from models import db
from models.xp import UserXP, XPHistory
from models.user import User
from routes.auth import token_required
# DIP - Import XP logic from the service layer rather than defining it here.
from services.xp_service import award_xp, deduct_xp, LEVEL_THRESHOLDS, get_xp_progress

xp_bp = Blueprint("xp_bp", __name__, url_prefix="/api/xp")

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
    xp_to_next_level, progress_percentage = get_xp_progress(total_xp, level)
    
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