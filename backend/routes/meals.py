import base64

from flask import Blueprint, request, jsonify
from models import db, Meal, User
from routes.auth import token_required
# DIP — Depend on the service abstraction, not the route module.
from services.xp_service import award_xp, deduct_xp
from services.food_tracking_service import FoodTrackingService
from services.openai_vision_service import analyze_meal_image
from services.meal_vision_mapper import map_openai_chat_response_to_meal_payload
from datetime import datetime
from sqlalchemy import func
import requests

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
    
    # Award any meal-related badges
    new_badges = []

    return jsonify({
        "message": "Meal created successfully",
        "xp": xp_result,
        "new_badges": new_badges,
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


@meals_bp.route("/analyze-image", methods=["POST"])
@token_required
def analyze_meal_image_route(current_user_email):
    """
    Send a meal photo to OpenAI vision and return mapped meal fields for user verification.

    JSON body: { "image_base64": "<raw or data URL>", "mime_type": "image/jpeg" (optional) }

    Full contract (request/response, errors, confidence): docs/cv-meal-photo-api.md
    """
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    image_base64 = None
    mime_type = None

    # Support multipart/form-data uploads: image file under "image".
    uploaded_file = request.files.get("image")
    if uploaded_file:
        image_bytes = uploaded_file.read()
        if not image_bytes:
            return jsonify({"error": "Uploaded image is empty", "error_code": "missing_image"}), 400
        image_base64 = base64.b64encode(image_bytes).decode("ascii")
        mime_type = (uploaded_file.mimetype or "").strip().lower() or None
    else:
        # Backward compatibility: JSON body with base64 image.
        data = request.get_json(silent=True) or {}
        image_base64 = data.get("image_base64")
        mime_type = data.get("mime_type")

    if not image_base64 or not isinstance(image_base64, str):
        return jsonify({"error": "image is required (multipart file or image_base64)", "error_code": "missing_image"}), 400

    try:
        raw_openai = analyze_meal_image(image_base64, mime_type)
    except RuntimeError as e:
        return jsonify({"error": str(e), "error_code": "not_configured"}), 503
    except ValueError as e:
        return jsonify({"error": str(e), "error_code": "invalid_image"}), 400
    except requests.Timeout:
        return jsonify(
            {"error": "The vision service timed out. Try again with a smaller image.", "error_code": "timeout"}
        ), 504
    except requests.HTTPError as e:
        resp = getattr(e, "response", None)
        if resp is not None and resp.status_code == 429:
            err_type = "rate_limit"
            err_msg = None
            try:
                body = resp.json()
                oerr = body.get("error") if isinstance(body, dict) else None
                if isinstance(oerr, dict):
                    otype = (oerr.get("type") or oerr.get("code") or "").strip().lower()
                    err_msg = oerr.get("message")
                    if otype == "insufficient_quota":
                        err_type = "insufficient_quota"
            except ValueError:
                pass
            if err_type == "insufficient_quota":
                return jsonify(
                    {
                        "error": err_msg
                        or "OpenAI reports no quota or billing is required. Add credits or a payment method at platform.openai.com.",
                        "error_code": "insufficient_quota",
                    }
                ), 429
            return jsonify(
                {
                    "error": err_msg
                    or "Vision API rate limit reached. Please wait a minute and try again.",
                    "error_code": "rate_limit",
                }
            ), 429
        detail = "Upstream vision API error."
        if resp is not None and resp.text:
            try:
                body = resp.json()
                err = body.get("error") if isinstance(body, dict) else None
                if isinstance(err, dict) and err.get("message"):
                    detail = err["message"]
                elif isinstance(err, str):
                    detail = err
            except ValueError:
                # Do not forward raw response bodies; they may be HTML or opaque upstream details.
                detail = "Upstream vision API error."
        return jsonify({"error": detail, "error_code": "upstream_error"}), 502

    payload, parse_err = map_openai_chat_response_to_meal_payload(raw_openai)
    if parse_err:
        return jsonify(
            {
                "error": parse_err,
                "error_code": payload.get("error_code") or "parse_error",
                **{k: v for k, v in payload.items() if k != "error_code"},
            }
        ), 422

    if payload.get("unrecognized"):
        return jsonify(
            {
                "message": "No clear meal detected in the image.",
                "error_code": payload.get("error_code") or "unrecognized",
                "unrecognized": True,
                "meal": None,
                "portion_description": payload.get("portion_description", ""),
                "confidence": payload.get("confidence", "low"),
            }
        ), 200

    return jsonify(
        {
            "message": "Meal analyzed — review and edit before logging.",
            "unrecognized": False,
            "meal": payload["meal"],
            "portion_description": payload.get("portion_description", ""),
            "confidence": payload.get("confidence", "medium"),
        }
    ), 200