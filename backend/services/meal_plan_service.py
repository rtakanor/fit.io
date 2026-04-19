import os                                                                                                           
import json                                                                                                           
import time                                                                                                         
import requests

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


def _validate_structure(plan: dict):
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
            "max_tokens": 3500,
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

    return list(aggregated.values())
