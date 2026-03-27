from flask import Blueprint, jsonify, request
import requests
from routes.auth import token_required
from services import nutrition_service

nutrition_bp = Blueprint('nutrition', __name__)


@nutrition_bp.route('/api/nutrition/search', methods=['GET'])
@token_required
def search_food(current_user_email):
    """Search for food items by query with optional category filters."""
    query = request.args.get('q', '').strip()
    selected_serving_size_grams = nutrition_service.parse_serving_size_grams(
        request.args.get('serving_size')
    )
    requested_categories = request.args.getlist('category')
    selected_categories, invalid_categories = nutrition_service.parse_category_filters(
        requested_categories
    )

    if not query:
        return jsonify({"error": "Search query 'q' is required"}), 400

    if not nutrition_service.is_valid_food_query(query):
        return jsonify({"error": "Please enter a valid food name (at least 2 letters)."}), 400

    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Accept": "application/json"
        }
        response = requests.get(nutrition_service.OPEN_FOOD_FACTS_URL, params={
            "search_terms": query,
            "search_simple": 1,
            "action": "process",
            "json": 1,
            "page_size": 10
        }, headers=headers, timeout=(5, 30))

        if response.status_code != 200:
            return jsonify({
                "error": "Nutrition API is unavailable",
                "fallback": True,
                "message": "Please use manual meal entry instead"
            }), 502

        data = response.json()
        products = data.get("products", [])

        results = []
        for product in products:
            result_item = nutrition_service.build_result_item(
                product, selected_serving_size_grams
            )
            if result_item is None:
                continue

            category = result_item.get("category")
            if selected_categories and category not in selected_categories:
                continue

            results.append(result_item)

        return jsonify({
            "query": query,
            "selected_serving_size_grams": selected_serving_size_grams,
            "filters": {
                "categories": selected_categories,
                "invalid_categories": invalid_categories
            },
            "available_categories": sorted(list(nutrition_service.VALID_CATEGORIES)),
            "results": results,
            "count": len(results)
        }), 200

    except requests.Timeout:
        return jsonify({
            "error": "Nutrition API request timed out",
            "fallback": True,
            "message": "Please use manual meal entry instead"
        }), 503

    except requests.ConnectionError:
        return jsonify({
            "error": "Could not connect to nutrition API",
            "fallback": True,
            "message": "Please use manual meal entry instead"
        }), 503

    except (ValueError, Exception) as e:
        return jsonify({
            "error": "Error processing nutrition data",
            "fallback": True,
            "message": "Please use manual meal entry instead"
        }), 502
