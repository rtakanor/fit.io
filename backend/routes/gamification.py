from flask import Blueprint
from models import db
from models.xp import UserXP, XPHistory

xp_bp = Blueprint("xp_bp", __name__, url_prefix="/api/xp")

# Define XP amounts per activity type
XP_AMOUNTS = {
    "meal": 10,
    "workout": 25
}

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