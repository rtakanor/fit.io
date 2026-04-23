import os                                                                                                           
import json                                                                                                           
import time                                                                                                         
import requests
import math

from models import db                                                                                                 
from models.meal_plan import MealPlan
from models.macro_goals import MacroGoals                                                                             
from models.user_profile import UserProfile                                                                         
                                                                                                                    

OPENAI_CHAT_COMPLETIONS_URL = "https://api.openai.com/v1/chat/completions"                                            
OPENAI_MODEL = "gpt-4o-mini"                                                                                        
REQUEST_TIMEOUT_SEC = 90
                                                                                                                    
MAX_REQUEST_RETRIES = 2
MAX_PARSE_RETRIES = 2                                                                                                 
                                                                                                                    

def _get_api_key():
    return (os.environ.get("OPENAI_API_KEY") or "").strip()
                                                                                                                    

MEAL_PLAN_SYSTEM_PROMPT = """                                                                                         
You are a professional nutritionist generating structured meal plans.                                                 
                                                                                                                    
Return ONLY valid JSON. No markdown. No commentary.                                                                 

Use this exact top-level structure:
{"days": [{"day": "Monday", "meals": [...]}, ...]}

Rules:                                                                                                              
- Exactly 7 days (Monday–Sunday)
- Each day must have exactly 4 meals: breakfast, lunch, dinner, snack                                                 
- Each meal must include: name, meal_type, calories, protein, carbs, fats, ingredients                                
- Ingredients must include: name, quantity (number), unit (string)                                                    
- Keep units consistent across all days                                                                               
""" 
                                                                                                                    

def _build_user_prompt(macro_goals, user_profile, preferences):
    calories = getattr(macro_goals, "calories", 2000)                                                                 
    protein = getattr(macro_goals, "protein", 150)                                                                  
    carbs = getattr(macro_goals, "carbs", 200)                                                                        
    fats = getattr(macro_goals, "fats", 65)
                                                                                                                    
    parts = [                                                                                                         
        f"Create a 7-day meal plan with {calories} calories, {protein}g protein, "
        f"{carbs}g carbs, {fats}g fats per day."                                                                      
    ]                                                                                                                 

    if user_profile and user_profile.activity_level:                                                                  
        parts.append(f"Activity level: {user_profile.activity_level}.")                                             
                                                                                                                    
    if preferences:
        parts.append(f"Dietary preferences: {preferences}.")                                                          
                                                                                                                    
    return " ".join(parts)


def _call_openai(payload, headers):                                                                                   
    last_error = None                                                                                               

    for attempt in range(MAX_REQUEST_RETRIES):                                                                        
        try:
            resp = requests.post(                                                                                     
                OPENAI_CHAT_COMPLETIONS_URL,                                                                        
                headers=headers,
                json=payload,
                timeout=REQUEST_TIMEOUT_SEC
            )

            if resp.status_code in [429, 500, 502, 503, 504]:                                                         
                time.sleep(1.5 * (attempt + 1))
                continue                                                                                              
                                                                                                                    
            resp.raise_for_status()
            return resp.json()

        except requests.RequestException as e:                                                                        
            last_error = e
            time.sleep(1.5 * (attempt + 1))                                                                           
                                                                                                                    
    raise RuntimeError(f"OpenAI request failed after retries: {last_error}")

                                                                                                                    
def _safe_json_parse(content: str):
    content = content.strip()                                                                                         
                                                                                                                    
    if content.startswith("```"):
        parts = content.split("```")
        if len(parts) >= 2:
            content = parts[1]
        if content.startswith("json"):
            content = content[4:].strip()
                                                                                                                    
    return json.loads(content)


def _validate_structure(plan):
    if isinstance(plan, list):
        plan = {"days": plan}

    if "days" not in plan:
        for val in plan.values():
            if isinstance(val, list) and len(val) == 7:
                plan = {"days": val}
                break

    if "days" not in plan:
        raise ValueError("Missing 'days'")

    if len(plan["days"]) != 7:
        raise ValueError("Must contain exactly 7 days")

    for day in plan["days"]:
        meals = day.get("meals", [])
        if len(meals) != 4: 
            raise ValueError("Each day must have exactly 4 meals")
        for meal in meals:
            required = ["name", "meal_type", "calories", "protein", "carbs", "fats", "ingredients"]
            for r in required:
                if r not in meal:
                    raise ValueError(f"Missing field: {r}")

    return plan                                                                                                    

                                                                                                                    
def generate_meal_plan(user_id, preferences):
    key = _get_api_key()                                                                                              
    if not key:                                                                                                     
        raise RuntimeError("OPENAI_API_KEY is not configured.")
                                                                                                                    
    macro_goals = MacroGoals.query.filter_by(user_id=user_id).first()
    user_profile = UserProfile.query.filter_by(user_id=user_id).first()                                               
                                                                                                                    
    headers = {
        "Authorization": f"Bearer {key}",                                                                             
        "Content-Type": "application/json"                                                                          
    }

    base_prompt = _build_user_prompt(macro_goals, user_profile, preferences)                                          

    last_error = None                                                                                                 
                                                                                                                    
    for attempt in range(MAX_PARSE_RETRIES):
        retry_note = ""
        if attempt > 0:                                                                                               
            retry_note = "\nIMPORTANT: Previous response was invalid. Return ONLY valid JSON."
                                                                                                                    
        payload = {                                                                                                 
            "model": OPENAI_MODEL,                                                                                    
            "temperature": 0.3,                                                                                     
            "max_tokens": 4500,
            "messages": [                                                                                             
                {"role": "system", "content": MEAL_PLAN_SYSTEM_PROMPT},
                {"role": "user", "content": base_prompt + retry_note}                                                 
            ]                                                                                                       
        }                                                                                                             

        try:                                                                                                          
            response = _call_openai(payload, headers)                                                               

            try:
                content = response["choices"][0]["message"]["content"]
            except (KeyError, IndexError):
                raise ValueError(f"Unexpected OpenAI response: {response}")                                           

            raw_plan = _safe_json_parse(content)                                                                      
            validated_plan = _validate_structure(raw_plan)                                                          

            meal_plan = MealPlan(                                                                                     
                user_id=user_id,
                plan_data=json.dumps(validated_plan),                                                                 
                preferences=preferences                                                                             
            )

            db.session.add(meal_plan)
            db.session.commit()

            return meal_plan                                                                                          

        except Exception as e:                                                                                        
            last_error = e                                                                                          
            time.sleep(1.2)

    raise RuntimeError(f"Failed to generate valid meal plan: {last_error}")

_WHOLE_KEYWORDS = [
    "egg", "eggs", "onion", "onions", "banana", "bananas", 
    "apple", "apples", "orange", "oranges", "carrot", "carrots",
    "lime", "limes", "tomato", "tomatoes", "bell pepper", "avocado", "avocados",
    "cucumber", "cucumbers", "peach", "peaches", "pear", "pears", "garlic clove", 
    "clove", "potato", "potatoes", "sweet potato", "sweet potatoes", "zucchini", 
    "zucchinis", "lemon", "lemons"
]

_WEIGHT_KEYWORDS = [
    "chicken", "beef", "salmon", "tuna", "turkey", "pork", "shrimp", 
    "tofu", "steak", "fish", "lamb", "cod", "tilapia"
]

_CARTON_KEYWORDS = [
    "milk", "almond milk", "oat milk", "soy milk", "orange juice", "apple juice"
]

_BAG_KEYWORDS = [
    "spinach", "kale", "mixed greens", "arugula", "lettuce"
]

_WEIGHT_TO_OZ = {
    "g": 0.03527, "gram": 0.03527, "grams": 0.03527,
    "oz": 1.0, "ounce": 1.0, "ounces": 1.0,
    "lb": 16.0, "lbs": 16.0, "pound": 16.0, "pounds": 16.0,
    "kg": 35.274, "kilogram": 35.274, "kilograms": 35.274
}

_VOLUME_TO_FL_OZ = {
    "cup": 8.0, "cups": 8.0,
    "tbsp": 0.5, "tablespoon": 0.5, "tablespoons": 0.5,
    "tsp": 0.1667, "teaspoon": 0.1667, "teaspoons": 0.1667,
    "fl oz": 1.0, "fluid oz": 1.0, "oz": 1.0,
    "l": 33.814, "liter": 33.814, "liters": 33.814,
    "ml": 0.03381, "milliliter": 0.03381, "milliliters": 0.03381
}

def _matches_keyword(name_lower, keywords):
    words = name_lower.split()
    for kw in keywords:
        kw_words = kw.split()
        if len(kw_words) == 1:
            if kw in words:
                return True
        else:
            if kw in name_lower:
                return True
    return False

def _to_shopping_quantity(name, total_qty, unit):
    name_lower = name.lower().strip()
    unit_lower = unit.lower().strip()

    # Whole items — round up, no unit label
    # Only treat as whole if the unit is not a measured weight or volume
    is_count_unit = unit_lower in ("whole", "piece", "pieces", "count", "")
    is_measured = unit_lower in _WEIGHT_TO_OZ or unit_lower in _VOLUME_TO_FL_OZ
    if (_matches_keyword(name_lower, _WHOLE_KEYWORDS) or is_count_unit) and not is_measured:
        return max(1, math.ceil(total_qty)), ""

    # Proteins — convert to lbs (or oz if very small)
    if _matches_keyword(name_lower, _WEIGHT_KEYWORDS) and unit_lower in _WEIGHT_TO_OZ:
        oz = total_qty * _WEIGHT_TO_OZ[unit_lower]
        lbs = oz / 16.0
        if lbs < 0.5:
            return max(1, round(oz)), "oz"
        rounded_lbs = round(lbs * 4) / 4  # nearest 0.25 lb
        return rounded_lbs, "lb"

    # Dairy/liquid — 1 carton = 64 fl oz (half gallon)
    if _matches_keyword(name_lower, _CARTON_KEYWORDS) and unit_lower in _VOLUME_TO_FL_OZ:
        fl_oz = total_qty * _VOLUME_TO_FL_OZ[unit_lower]
        cartons = math.ceil(fl_oz / 64)
        return max(1, cartons), "carton"

    # Leafy greens — 1 bag ≈ 5 oz
    if _matches_keyword(name_lower, _BAG_KEYWORDS):
        oz = None
        if unit_lower in _WEIGHT_TO_OZ:
            oz = total_qty * _WEIGHT_TO_OZ[unit_lower]
        elif unit_lower in ("cup", "cups"):
            oz = total_qty * 0.7  # ~0.7 oz per cup of leafy greens
        if oz is not None:
            return max(1, math.ceil(oz / 5)), "bag"

    # Default — round to a clean number, keep original unit
    if total_qty >= 10:
        return round(total_qty), unit
    if total_qty >= 1:
        return round(total_qty * 2) / 2, unit  # nearest 0.5
    return round(total_qty * 4) / 4, unit      # nearest 0.25

def aggregate_shopping_list(plan_data):                                                                               
    aggregated = {}
                                                                                                                    
    for day in plan_data.get("days", []):                                                                             
        for meal in day.get("meals", []):
            for ingredient in meal.get("ingredients", []):                                                            
                raw_name = ingredient.get("name", "").strip()                                                       
                name = raw_name.lower()                                                                               

                unit = ingredient.get("unit", "").strip().lower()                                                     
                qty = float(ingredient.get("quantity", 0) or 0)                                                     
                                                                                                                    
                key = (name, unit)
                                                                                                                    
                if key in aggregated:                                                                                 
                    aggregated[key]["quantity"] += qty
                else:                                                                                                 
                    aggregated[key] = {                                                                             
                        "name": raw_name,
                        "quantity": qty,
                        "unit": unit
                    }                                                                                                 
    result = []
    for data in aggregated.values():
        shop_qty, shop_unit = _to_shopping_quantity(data["name"], data["quantity"], data["unit"]) 
        result.append({
            "name": data["name"],
            "quantity": shop_qty,
            "unit": shop_unit
        })

    return result
