"""
Nutrition service module for food search and macro calculations.
Handles data fetching, parsing, categorization, and macro scaling.
"""

OPEN_FOOD_FACTS_URL = "https://world.openfoodfacts.org/cgi/search.pl"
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

PNNS_CATEGORY_MAP = {
    "milk and dairy products": "dairy",
    "fruits and vegetables": "vegetables",
    "cereals and potatoes": "grains",
    "fish meat eggs": "protein",
    "legumes": "protein"
}


def extract_category_source_text(product):
    """Extract text from various category fields for categorization."""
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


def round_nutrient(value):
    """Round nutrient values to 1 decimal place."""
    if value is None:
        return None
    try:
        return round(float(value), 1)
    except (TypeError, ValueError):
        return None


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


def categorize_product(product):
    """Determine category for a product using multiple strategies."""
    # Strategy 1: Use PNNS primary group mapping
    pnns_group = str(product.get("pnns_groups_1", "")).strip().lower()
    if pnns_group in PNNS_CATEGORY_MAP:
        mapped = PNNS_CATEGORY_MAP[pnns_group]
        if mapped in VALID_CATEGORIES:
            return mapped

    # Strategy 2: Check categories_tags against keywords
    categories_tags = product.get("categories_tags", [])
    if isinstance(categories_tags, list) and categories_tags:
        categories_str = " ".join(str(t).lower() for t in categories_tags)
        for category, keywords in CATEGORY_KEYWORDS.items():
            if any(keyword in categories_str for keyword in keywords):
                return category

    # Strategy 3: Check various text fields against keywords
    source_text = extract_category_source_text(product)
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(keyword in source_text for keyword in keywords):
            return category

    return "other"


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


def clean_ingredient_tag(tag):
    """Clean and format an ingredient tag."""
    cleaned = str(tag).strip().lower()
    if not cleaned:
        return ""

    if ":" in cleaned:
        cleaned = cleaned.split(":", 1)[1]

    cleaned = cleaned.replace("-", " ").replace("_", " ").strip()
    return " ".join(word.capitalize() for word in cleaned.split())


def extract_ingredients(product):
    """Extract ingredients from product data."""
    ingredients_text = product.get("ingredients_text", "")
    if isinstance(ingredients_text, str) and ingredients_text.strip():
        normalized = " ".join(ingredients_text.strip().split())
        return normalized[:220], []

    ingredients_tags = product.get("ingredients_tags", [])
    if not isinstance(ingredients_tags, list):
        ingredients_tags = []

    cleaned_tags = []
    for tag in ingredients_tags:
        cleaned = clean_ingredient_tag(tag)
        if cleaned:
            cleaned_tags.append(cleaned)
        if len(cleaned_tags) == 5:
            break

    if cleaned_tags:
        return ", ".join(cleaned_tags), cleaned_tags

    return "Not available", []


def build_result_item(product, selected_serving_size_grams):
    """Build a single food result item from API product data."""
    name = (
        to_clean_string(product.get("product_name_en"))
        or to_clean_string(product.get("product_name"))
    )
    if not name:
        return None

    nutriments = product.get("nutriments", {})
    if not isinstance(nutriments, dict):
        nutriments = {}
    
    category = categorize_product(product)

    # Extract brand
    brand = to_clean_string(product.get("brands"))
    if not brand:
        brands_tags = product.get("brands_tags", [])
        if isinstance(brands_tags, list) and brands_tags:
            brand = brands_tags[0]

    ingredients_display, ingredients_list = extract_ingredients(product)

    base_macros = {
        "calories": round_nutrient(nutriments.get("energy-kcal_100g")),
        "protein": round_nutrient(nutriments.get("proteins_100g")),
        "carbs": round_nutrient(nutriments.get("carbohydrates_100g")),
        "fat": round_nutrient(nutriments.get("fat_100g")),
        "fiber": round_nutrient(nutriments.get("fiber_100g")),
        "sodium": round_nutrient(nutriments.get("sodium_100g")),
        "sugar": round_nutrient(nutriments.get("sugars_100g"))
    }

    adjusted_macros = build_adjusted_macros(base_macros, selected_serving_size_grams)
    serving_macros = build_serving_macros(base_macros)

    return {
        "name": name,
        "calories": adjusted_macros.get("calories"),
        "protein": adjusted_macros.get("protein"),
        "carbs": adjusted_macros.get("carbs"),
        "fat": adjusted_macros.get("fat"),
        "category": category,
        "brand": brand or "Unknown",
        "ingredients": ingredients_list,
        "ingredients_display": ingredients_display,
        "fiber": adjusted_macros.get("fiber") if adjusted_macros.get("fiber") is not None else "Not available",
        "sodium": adjusted_macros.get("sodium"),
        "sugar": adjusted_macros.get("sugar"),
        "base_macros": base_macros,
        "selected_serving_size_grams": selected_serving_size_grams,
        "serving_size_options_grams": SERVING_SIZE_OPTIONS_GRAMS,
        "serving_macros": serving_macros
    }
