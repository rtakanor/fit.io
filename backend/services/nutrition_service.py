"""
Nutrition service module for food search and macro calculations.
Handles data fetching, parsing, categorization, and macro scaling.
"""

import os

import requests
from flask import jsonify

USDA_FDC_SEARCH_URL = "https://api.nal.usda.gov/fdc/v1/foods/search"

_USDA_NUTRIENT_KCAL = 1008
_USDA_NUTRIENT_PROTEIN = 1003
_USDA_NUTRIENT_CARBS = 1005
_USDA_NUTRIENT_FAT = 1004
_USDA_NUTRIENT_FIBER = 1079
_USDA_NUTRIENT_SUGARS = 2000
_USDA_NUTRIENT_SODIUM_MG = 1093
_USDA_NUTRIENT_ENERGY_KJ = 1062


def _get_usda_fdc_api_key():
    k = (os.environ.get("USDA_FDC_API_KEY") or os.environ.get("FDC_API_KEY") or "").strip()
    if not k or k == "your_key_here":
        return ""
    return k


def _upstream_error_payload(response):
    text = (response.text or "").strip()
    try:
        parsed = response.json()
    except ValueError:
        parsed = None
    if parsed is not None:
        return parsed
    return {"raw": text[:4000] if text else "(empty body)"}
DEFAULT_SERVING_SIZE_GRAMS = 100
SERVING_SIZE_OPTIONS_GRAMS = [50, 100, 200]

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


def to_clean_string(value):
    """Safely convert value to clean string."""
    if isinstance(value, str):
        return value.strip()
    return ""


def parse_serving_size_grams(raw_value):
    """Parse and validate serving size in grams."""
    if raw_value is None:
        return DEFAULT_SERVING_SIZE_GRAMS

    try:
        serving_size = int(float(raw_value))
    except (TypeError, ValueError):
        return DEFAULT_SERVING_SIZE_GRAMS

    if serving_size in SERVING_SIZE_OPTIONS_GRAMS:
        return serving_size

    return DEFAULT_SERVING_SIZE_GRAMS


def scale_macro(base_value, serving_size_grams):
    """Scale a macro nutrient based on serving size."""
    if base_value is None:
        return None
    return round(base_value * (serving_size_grams / 100), 1)


def build_adjusted_macros(base_macros, serving_size_grams):
    """Build adjusted macros for a specific serving size."""
    return {
        "calories": scale_macro(base_macros.get("calories"), serving_size_grams),
        "protein": scale_macro(base_macros.get("protein"), serving_size_grams),
        "carbs": scale_macro(base_macros.get("carbs"), serving_size_grams),
        "fat": scale_macro(base_macros.get("fat"), serving_size_grams),
        "fiber": scale_macro(base_macros.get("fiber"), serving_size_grams),
        "sugar": scale_macro(base_macros.get("sugar"), serving_size_grams),
        "sodium": scale_macro(base_macros.get("sodium"), serving_size_grams)
    }


def build_serving_macros(base_macros):
    """Build a map of macros for all serving size options."""
    serving_map = {}
    for serving_size in SERVING_SIZE_OPTIONS_GRAMS:
        serving_map[str(serving_size)] = build_adjusted_macros(base_macros, serving_size)
    return serving_map


def is_valid_food_query(query):
    """Validate food search query."""
    return len(query) >= 2 and any(ch.isalpha() for ch in query)


def parse_category_filters(raw_category_params):
    """Parse and validate category filter parameters."""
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


def categorize_from_text(text):
    blob = str(text or "").lower()
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(keyword in blob for keyword in keywords):
            return category
    return "other"


def _usda_parse_food_nutrients(food):
    by_id = {}
    for entry in food.get("foodNutrients") or []:
        if not isinstance(entry, dict):
            continue
        nid = entry.get("nutrientId")
        if nid is None:
            continue
        try:
            by_id[int(nid)] = entry.get("value")
        except (TypeError, ValueError):
            continue

    def num(*ids):
        for i in ids:
            if i in by_id and by_id[i] is not None:
                try:
                    return round(float(by_id[i]), 1)
                except (TypeError, ValueError):
                    continue
        return None

    kcal = num(_USDA_NUTRIENT_KCAL)
    if kcal is None:
        kj = num(_USDA_NUTRIENT_ENERGY_KJ)
        if kj is not None:
            kcal = round(kj / 4.184, 1)

    return {
        "calories": kcal,
        "protein": num(_USDA_NUTRIENT_PROTEIN),
        "carbs": num(_USDA_NUTRIENT_CARBS),
        "fat": num(_USDA_NUTRIENT_FAT),
        "fiber": num(_USDA_NUTRIENT_FIBER),
        "sugar": num(_USDA_NUTRIENT_SUGARS),
        "sodium": num(_USDA_NUTRIENT_SODIUM_MG),
    }


def build_result_item_from_usda(food, selected_serving_size_grams):
    name = to_clean_string(food.get("description"))
    if not name:
        return None

    base_macros = _usda_parse_food_nutrients(food)
    category = categorize_from_text(name)
    if food.get("foodCategory"):
        blob = str(food.get("foodCategory", "")).lower()
        for cat, keywords in CATEGORY_KEYWORDS.items():
            if any(kw in blob for kw in keywords):
                category = cat
                break

    adjusted_macros = build_adjusted_macros(base_macros, selected_serving_size_grams)
    serving_macros = build_serving_macros(base_macros)
    fiber_val = adjusted_macros.get("fiber")
    brand = to_clean_string(food.get("brandOwner")) or "USDA FoodData Central"

    return {
        "name": name,
        "calories": adjusted_macros.get("calories"),
        "protein": adjusted_macros.get("protein"),
        "carbs": adjusted_macros.get("carbs"),
        "fat": adjusted_macros.get("fat"),
        "category": category,
        "brand": brand,
        "ingredients": [],
        "ingredients_display": (
            to_clean_string(food.get("ingredients"))[:220]
            if food.get("ingredients")
            else ""
        ),
        "fiber": fiber_val if fiber_val is not None else "Not available",
        "sodium": adjusted_macros.get("sodium"),
        "sugar": adjusted_macros.get("sugar"),
        "base_macros": base_macros,
        "selected_serving_size_grams": selected_serving_size_grams,
        "serving_size_options_grams": SERVING_SIZE_OPTIONS_GRAMS,
        "serving_macros": serving_macros,
        "fdc_id": food.get("fdcId"),
        "data_source": "usda_fdc",
    }


def handle_nutrition_search(request):
    query = request.args.get("q", "").strip()
    selected_serving_size_grams = parse_serving_size_grams(
        request.args.get("serving_size")
    )
    requested_categories = request.args.getlist("category")
    selected_categories, invalid_categories = parse_category_filters(
        requested_categories
    )

    if not query:
        return jsonify({"error": "Search query 'q' is required"}), 400

    if not is_valid_food_query(query):
        return jsonify(
            {"error": "Please enter a valid food name (at least 2 letters)."}
        ), 400

    api_key = _get_usda_fdc_api_key()
    if not api_key:
        return jsonify(
            {
                "error": "Nutrition API not configured",
                "fallback": True,
                "message": (
                    "Set USDA_FDC_API_KEY in backend/.env from "
                    "https://fdc.nal.usda.gov/api-key-signup"
                ),
            }
        ), 503

    try:
        response = requests.get(
            USDA_FDC_SEARCH_URL,
            params={
                "api_key": api_key,
                "query": query,
                "pageSize": 15,
                "pageNumber": 1,
            },
            timeout=(5, 30),
        )

        if response.status_code != 200:
            return (
                jsonify(
                    {
                        "error": "upstream_nutrition_api_error",
                        "upstream_status": response.status_code,
                        "upstream_url": USDA_FDC_SEARCH_URL,
                        "upstream_response": _upstream_error_payload(response),
                        "fallback": True,
                    }
                ),
                response.status_code,
            )

        try:
            data = response.json()
        except ValueError:
            return (
                jsonify(
                    {
                        "error": "invalid_upstream_json",
                        "upstream_status": response.status_code,
                        "upstream_url": USDA_FDC_SEARCH_URL,
                        "upstream_response": _upstream_error_payload(response),
                        "fallback": True,
                    }
                ),
                502,
            )

        foods = data.get("foods") if isinstance(data, dict) else None
        if not isinstance(foods, list):
            return (
                jsonify(
                    {
                        "error": "unexpected_upstream_shape",
                        "upstream_status": response.status_code,
                        "upstream_url": USDA_FDC_SEARCH_URL,
                        "upstream_response": _upstream_error_payload(response),
                        "fallback": True,
                    }
                ),
                response.status_code,
            )

        results = []
        for food in foods:
            if not isinstance(food, dict):
                continue
            result_item = build_result_item_from_usda(food, selected_serving_size_grams)
            if result_item is None:
                continue
            cat = result_item.get("category")
            if selected_categories and cat not in selected_categories:
                continue
            results.append(result_item)

        return jsonify(
            {
                "query": query,
                "selected_serving_size_grams": selected_serving_size_grams,
                "filters": {
                    "categories": selected_categories,
                    "invalid_categories": invalid_categories,
                },
                "available_categories": sorted(list(VALID_CATEGORIES)),
                "results": results,
                "count": len(results),
            }
        ), 200

    except requests.Timeout:
        return jsonify(
            {
                "error": "Nutrition API request timed out",
                "fallback": True,
                "message": "Please use manual meal entry instead",
            }
        ), 503

    except requests.ConnectionError:
        return jsonify(
            {
                "error": "Could not connect to nutrition API",
                "fallback": True,
                "message": "Please use manual meal entry instead",
            }
        ), 503

    except (ValueError, TypeError):
        return jsonify(
            {
                "error": "Error processing nutrition data",
                "fallback": True,
                "message": "Please use manual meal entry instead",
            }
        ), 502
