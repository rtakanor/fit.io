from models import db
from models.macro_goals import MacroGoals

DEFAULT_GOALS = {
    "calories": 2000,
    "protein": 150,
    "carbs": 200,
    "fats": 65
}

def get_goals(user_id):
    # Returns existing goals or creates a row with defaults if none exist yet
    goals = MacroGoals.query.filter_by(user_id=user_id).first()
    if not goals:
        return DEFAULT_GOALS.copy()  # Return a copy of the default goals
    return {
        "calories": goals.calories,
        "protein": goals.protein,
        "carbs": goals.carbs,
        "fats": goals.fats
    }

def update_goals(user_id, data):
    # Updates the user's macro goals with the provided values
    goals = MacroGoals.query.filter_by(user_id=user_id).first()
    if not goals:
        goals = MacroGoals(user_id=user_id, **DEFAULT_GOALS)
        db.session.add(goals)
    goals.calories = data.get("calories", goals.calories)
    goals.protein = data.get("protein", goals.protein)
    goals.carbs = data.get("carbs", goals.carbs)
    goals.fats = data.get("fats", goals.fats)
    db.session.commit()
    return goals
