from flask import Blueprint, jsonify
from models import db
from models.user import User
from models.user_stats import UserStats
from models.workout import Workout
from models.meal import Meal
from datetime import date
# SRP - token decoding responsibility belongs to the shared auth module
from routes.auth import token_required
# SRP - badge logic lives in services.badges, not here
from services.badges import check_and_award_streak_badges

# SRP - this blueprint owns only the streak endpoint
streak_bp = Blueprint("streak_bp", __name__, url_prefix="/api/user")

@streak_bp.route("/streak", methods=["GET"])
@token_required
def get_streak(current_user_email):
    user = User.query.filter_by(email=current_user_email).first()
    
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    stats = UserStats.query.filter_by(user_id=user.id).first()
    if not stats:
        stats = UserStats(user_id=user.id)
        db.session.add(stats)
        db.session.commit()

    today = date.today()

    # db.func.date() extracts just the date portion from the DateTime column for comparison
    has_workout = Workout.query.filter(Workout.user_id == user.id, db.func.date(Workout.date) == today).first() is not None

    has_meal = Meal.query.filter(Meal.user_id == user.id, db.func.date(Meal.date) == today).first() is not None

    has_activity = has_workout or has_meal

    if has_activity:
        stats.log_activity() # handles streak increment and points in UserStats
        db.session.commit()
    elif stats.last_activity_date is not None:
        # streak is broken if last activity was more than 1 day ago
        days_since = (today - stats.last_activity_date).days
        if days_since > 1:
            stats.current_streak = 0
            db.session.commit()
            
    new_badges = check_and_award_streak_badges(user.id)

    return jsonify({
        "current_streak": stats.current_streak,
        "longest_streak": stats.longest_streak,
        "total_points": stats.total_points,
        "last_activity_date": stats.last_activity_date.isoformat() if stats.last_activity_date else None,
        "new_badges": new_badges
    }), 200
