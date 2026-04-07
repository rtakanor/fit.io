from flask import Blueprint, request, jsonify
from models import db, Meal, User
from routes.auth import token_required
# DIP — Depend on the service abstraction, not the route module.
from services.xp_service import award_xp, deduct_xp
from services.food_tracking_service import FoodTrackingService
from datetime import datetime
from sqlalchemy import func

meals_bp = Blueprint("meals_bp", __name__, url_prefix="/api/meals")

# GET all meals for the logged-in user
@meals_bp.route("/", methods=["GET"])
@token_required
def get_meals(current_user_email):
    # Find the user in the database
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    # Get all the meal stats for this user
    meals = Meal.query.filter_by(user_id=user.id).all()
    meals_list = [
        {
            "id": m.id,
            "food_name": m.food_name,
            "calories": m.calorie,
            "protein": m.protein,
            "carbs": m.carb,
            "fats": m.fat,
            "date": m.date.strftime("%Y-%m-%d %H:%M:%S")
        }
        for m in meals
    ]

    return jsonify({"meals": meals_list}),200

# POST a new meal for the logged-in user
@meals_bp.route("/", methods=["POST"])
@token_required
def create_meal(current_user_email):
    data = request.get_json() or {}

    # Check fields and validate
    food_name = data.get("food_name")
    calorie = data.get("calories")
    protein = data.get("protein")
    carb = data.get("carbs")
    fat = data.get("fats")

    if not all([food_name, calorie, protein, carb, fat]):
        return jsonify({"error": "Missing meal information"}), 400
    
    # Find the user in the database
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    # Create the meal
    new_meal = Meal(
        food_name=food_name,
        user_id=user.id,
        calorie=calorie,
        protein=protein,
        carb=carb,
        fat=fat,
        date=datetime.now()
    )

    db.session.add(new_meal)
    db.session.commit()

    # Track food frequency for recent/frequent foods feature
    FoodTrackingService.track_food_entry(
        user_id=user.id,
        food_name=food_name,
        protein=protein,
        carb=carb,
        fat=fat,
        calorie=calorie
    )

    # Award XP for creating a meal
    xp_result =award_xp(user.id, "meal")

    return jsonify({
        "message": "Meal created successfully",
        "xp": xp_result,
        "meal": {
            "id": new_meal.id,
            "food_name": new_meal.food_name,
            "calories": new_meal.calorie,
            "protein": new_meal.protein,
            "carbs": new_meal.carb,
            "fats": new_meal.fat,
            "date": new_meal.date.strftime("%Y-%m-%d %H:%M:%S")
        }
    }), 201

@meals_bp.route("/daily-totals", methods=["GET"])
@token_required
def daily_totals(current_user_email):
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    today = datetime.now().date()

    calorie, protein, carb, fat = (
        db.session.query(
            func.coalesce(func.sum(Meal.calorie), 0.0),
            func.coalesce(func.sum(Meal.protein), 0.0),
            func.coalesce(func.sum(Meal.carb), 0.0),
            func.coalesce(func.sum(Meal.fat), 0.0),
        )
        .filter(Meal.user_id == user.id)
        .filter(func.date(Meal.date) == today.isoformat())
        .first()
    )

    return jsonify({
        "date": today.isoformat(),
        "calories": float(calorie),
        "protein": float(protein),
        "carbs": float(carb),
        "fats": float(fat),
    }), 200

@meals_bp.route("/<int:meal_id>", methods=["DELETE"])
@token_required
def delete_meal(current_user_email, meal_id):
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    meal = Meal.query.filter_by(id=meal_id, user_id=user.id).first()
    if not meal:
        return jsonify({"error": "Meal not found"}), 404

    db.session.delete(meal)
    db.session.commit()
    deduct_xp(user.id, "meal") # Deduct XP for deleting a meal

    return jsonify({"message": "Meal deleted successfully"}), 200

@meals_bp.route("/<int:meal_id>", methods=["PUT"])
@token_required
def update_meal(current_user_email, meal_id):
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    meal = Meal.query.filter_by(id=meal_id, user_id=user.id).first()
    if not meal:
        return jsonify({"error": "Meal not found"}), 404
    
    data = request.get_json() or {}
    meal.food_name = data.get("food_name", meal.food_name)
    meal.calorie = data.get("calories", meal.calorie)
    meal.protein = data.get("protein", meal.protein)
    meal.carb = data.get("carbs", meal.carb)
    meal.fat = data.get("fats", meal.fat)
    
    db.session.commit()
    return jsonify({
        "message": "Meal updated successfully",
        "meal": {
            "id": meal.id,
            "food_name": meal.food_name,
            "calories": meal.calorie,
            "protein": meal.protein,
            "carbs": meal.carb,
            "fats": meal.fat,
            "date": meal.date.strftime("%Y-%m-%d %H:%M:%S")
        }
    }), 200


@meals_bp.route("/recent-foods", methods=["GET"])
@token_required
def get_recent_foods(current_user_email):
    """
    Get recently logged foods for quick re-logging.
    Combines recent and frequent foods with intelligent scoring.
    
    Query Parameters:
        limit: Maximum number of foods to return (default: 8)
    """
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    limit = request.args.get("limit", 8, type=int)
    limit = min(max(limit, 1), 20)  # Enforce bounds: 1-20
    
    # Get top foods combining recency and frequency
    top_foods = FoodTrackingService.get_top_foods(user.id, limit=limit)
    
    foods_data = [FoodTrackingService.serialize_food(food) for food in top_foods]
    
    return jsonify({
        "recent_foods": foods_data,
        "count": len(foods_data)
    }), 200


@meals_bp.route("/frequent-foods", methods=["GET"])
@token_required
def get_frequent_foods(current_user_email):
    """
    Get most frequently logged foods.
    
    Query Parameters:
        limit: Maximum number of foods to return (default: 5)
        min_frequency: Minimum number of logs required (default: 2)
    """
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    limit = request.args.get("limit", 5, type=int)
    min_frequency = request.args.get("min_frequency", 2, type=int)
    limit = min(max(limit, 1), 20)
    min_frequency = max(min_frequency, 1)
    
    frequent_foods = FoodTrackingService.get_frequent_foods(
        user.id,
        limit=limit,
        min_frequency=min_frequency
    )
    
    foods_data = [FoodTrackingService.serialize_food(food) for food in frequent_foods]
    
    return jsonify({
        "frequent_foods": foods_data,
        "count": len(foods_data)
    }), 200