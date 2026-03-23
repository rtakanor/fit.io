from flask import Blueprint, jsonify, request
import requests
from routes.auth import token_required

nutrition_bp = Blueprint('nutrition', __name__)

OPEN_FOOD_FACTS_URL = "https://world.openfoodfacts.org/cgi/search.pl"

CATEGORY_KEYWORDS = {
    "fruits": {
        "fruit", "fruits", "berry", "berries", "apple", "banana", "citrus",
        "orange", "grape", "mango", "pineapple", "peach", "pear", "melon"
    },
    "vegetables": {
        "vegetable", "vegetables", "veggie", "veggies", "broccoli", "spinach",
        "carrot", "lettuce", "cabbage", "kale", "cauliflower", "tomato", "pepper"
    },
    "grains": {
        "grain", "grains", "rice", "wheat", "oat", "oats", "barley", "quinoa",
        "corn", "pasta", "bread", "cereal"
    },
    "protein": {
        "protein", "meat", "chicken", "beef", "turkey", "fish", "seafood", "egg",
        "eggs", "tofu", "lentil", "lentils", "bean", "beans", "legume", "legumes"
    },
    "dairy": {
        "dairy", "milk", "cheese", "yogurt", "yoghurt", "butter", "cream"
    }
}

VALID_CATEGORIES = set(CATEGORY_KEYWORDS.keys())

PNNS_CATEGORY_MAP = {
    "milk and dairy products": "dairy",
    "fruits and vegetables": "vegetables",
    "cereals and potatoes": "grains",
    "fish meat eggs": "protein",
    "legumes": "protein"
}


def _extract_category_source_text(product):
    text_parts = []

    for list_field in ("categories_tags", "categories_hierarchy"):
        values = product.get(list_field, [])
        if isinstance(values, list):
            text_parts.extend([str(value).lower() for value in values if value])

    for field in ("categories", "product_name", "generic_name", "ingredients_text"):
        value = product.get(field, "")
        if isinstance(value, str) and value.strip():
            text_parts.append(value.lower())

    return " ".join(text_parts)


def _round_nutrient(value):
    if value is None:
        return None
    try:
        return round(float(value), 1)
    except (TypeError, ValueError):
        return None


def _is_valid_food_query(query):
    # Require at least 2 chars and at least one alphabetic character.
    return len(query) >= 2 and any(ch.isalpha() for ch in query)


def _categorize_product(product):
    pnns_group = str(product.get("pnns_groups_1", "")).strip().lower()
    if pnns_group in PNNS_CATEGORY_MAP:
        mapped = PNNS_CATEGORY_MAP[pnns_group]
        if mapped in VALID_CATEGORIES:
            return mapped

    categories_tags = product.get("categories_tags", [])
    if isinstance(categories_tags, list) and categories_tags:
        categories_str = " ".join(str(t).lower() for t in categories_tags)
        for category, keywords in CATEGORY_KEYWORDS.items():
            if any(keyword in categories_str for keyword in keywords):
                return category

    source_text = _extract_category_source_text(product)
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(keyword in source_text for keyword in keywords):
            return category

    return "other"


def _parse_category_filters(raw_category_params):
    selected = []
    invalid = []

    for raw_param in raw_category_params:
        for part in raw_param.split(','):
            category = part.strip().lower()
            if not category:
                continue
            if category in VALID_CATEGORIES:
                if category not in selected:
                    selected.append(category)
            elif category not in invalid:
                invalid.append(category)

    return selected, invalid


def _clean_ingredient_tag(tag):
    cleaned = str(tag).strip().lower()
    if not cleaned:
        return ""

    if ":" in cleaned:
        cleaned = cleaned.split(":", 1)[1]

    cleaned = cleaned.replace("-", " ").replace("_", " ").strip()
    return " ".join(word.capitalize() for word in cleaned.split())


def _extract_ingredients(product):
    ingredients_text = product.get("ingredients_text", "")
    if isinstance(ingredients_text, str) and ingredients_text.strip():
        normalized = " ".join(ingredients_text.strip().split())
        return normalized[:220], []

    ingredients_tags = product.get("ingredients_tags", [])
    if not isinstance(ingredients_tags, list):
        ingredients_tags = []

    cleaned_tags = []
    for tag in ingredients_tags:
        cleaned = _clean_ingredient_tag(tag)
        if cleaned:
            cleaned_tags.append(cleaned)
        if len(cleaned_tags) == 5:
            break

    if cleaned_tags:
        return ", ".join(cleaned_tags), cleaned_tags

    return "Not available", []


@nutrition_bp.route('/api/nutrition/search', methods=['GET'])
@token_required
def search_food(current_user_email):
    query = request.args.get('q', '').strip()
    requested_categories = request.args.getlist('category')
    selected_categories, invalid_categories = _parse_category_filters(requested_categories)

    if not query:
        return jsonify({"error": "Search query 'q' is required"}), 400

    if not _is_valid_food_query(query):
        return jsonify({"error": "Please enter a valid food name (at least 2 letters)."}), 400

    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Accept": "application/json"
        }
        response = requests.get(OPEN_FOOD_FACTS_URL, params={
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
            name = (
                product.get("product_name_en", "").strip()
                or product.get("product_name", "").strip()
            )
            if not name:
                continue

            nutriments = product.get("nutriments", {})
            category = _categorize_product(product)

            if selected_categories and category not in selected_categories:
                continue

            # Extract brand (prefer brands, fall back to brands_tags)
            brand = product.get("brands", "").strip()
            if not brand:
                brands_tags = product.get("brands_tags", [])
                if isinstance(brands_tags, list) and brands_tags:
                    brand = brands_tags[0]

            ingredients_display, ingredients_list = _extract_ingredients(product)

            calories = _round_nutrient(nutriments.get("energy-kcal_100g"))
            protein = _round_nutrient(nutriments.get("proteins_100g"))
            carbs = _round_nutrient(nutriments.get("carbohydrates_100g"))
            fat = _round_nutrient(nutriments.get("fat_100g"))
            fiber = _round_nutrient(nutriments.get("fiber_100g"))
            sodium = _round_nutrient(nutriments.get("sodium_100g"))
            sugar = _round_nutrient(nutriments.get("sugars_100g"))

            results.append({
                "name": name,
                "calories": calories,
                "protein": protein,
                "carbs": carbs,
                "fat": fat,
                "category": category,
                "brand": brand or "Unknown",
                "ingredients": ingredients_list,
                "ingredients_display": ingredients_display,
                "fiber": fiber if fiber is not None else "Not available",
                "sodium": sodium,
                "sugar": sugar
            })

        return jsonify({
            "query": query,
            "filters": {
                "categories": selected_categories,
                "invalid_categories": invalid_categories
            },
            "available_categories": sorted(list(VALID_CATEGORIES)),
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
