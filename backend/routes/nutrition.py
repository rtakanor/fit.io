from flask import Blueprint, jsonify, request
import requests
from routes.auth import token_required

nutrition_bp = Blueprint('nutrition', __name__)

OPEN_FOOD_FACTS_URL = "https://world.openfoodfacts.org/cgi/search.pl"


@nutrition_bp.route('/api/nutrition/search', methods=['GET'])
@token_required
def search_food(current_user_email):
    query = request.args.get('q', '').strip()

    if not query:
        return jsonify({"error": "Search query 'q' is required"}), 400

    try:
        response = requests.get(OPEN_FOOD_FACTS_URL, params={
            "search_terms": query,
            "search_simple": 1,
            "action": "process",
            "json": 1,
            "page_size": 10
        }, timeout=10)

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
            name = product.get("product_name", "").strip()
            if not name:
                continue

            nutriments = product.get("nutriments", {})
            results.append({
                "name": name,
                "calories": nutriments.get("energy-kcal_100g"),
                "protein": nutriments.get("proteins_100g"),
                "carbs": nutriments.get("carbohydrates_100g"),
                "fat": nutriments.get("fat_100g")
            })

        return jsonify({"query": query, "results": results}), 200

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
