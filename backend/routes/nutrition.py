from flask import Blueprint, request
from routes.auth import token_required
from services import nutrition_service

nutrition_bp = Blueprint("nutrition", __name__)


@nutrition_bp.route("/api/nutrition/search", methods=["GET"])
@token_required
def search_food(_current_user_email):
    """Food search via USDA FoodData Central (key from backend/.env)."""
    return nutrition_service.handle_nutrition_search(request)
