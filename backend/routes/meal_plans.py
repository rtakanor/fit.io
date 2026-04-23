from flask import Blueprint, request, jsonify                                                                         
import json                                                                                                         
from routes.auth import token_required
from models import db                                                                                                 
from models.user import User
from models.meal_plan import MealPlan                                                                                 
from services.meal_plan_service import generate_meal_plan, aggregate_shopping_list                                  

meal_plan_bp = Blueprint("meal_plan", __name__)                                                                                                                                                                                          
                                                                                                                    
@meal_plan_bp.route("/api/meal-plan/generate", methods=["POST"])
@token_required                                                                                                       
def generate(current_user_email):                                                                                   
    user = User.query.filter_by(email=current_user_email).first()
    if not user:                                                                                                      
        return jsonify({"error": "User not found"}), 404
                                                                                                                    
    data = request.get_json() or {}                                                                                 
    preferences = (data.get("preferences") or "").strip() or None
                                                                                                                    
    try:
        meal_plan = generate_meal_plan(user.id, preferences)                                                          
        return jsonify({                                                                                            
            "id": meal_plan.id,                                                                                       
            "plan": json.loads(meal_plan.plan_data),
            "preferences": meal_plan.preferences,                                                                     
            "created_at": meal_plan.created_at.isoformat()                                                          
        }), 201                                                                                                       
    except RuntimeError as e:                                                                                       
        return jsonify({"error": str(e)}), 500
    
@meal_plan_bp.route("/api/meal-plan/latest", methods=["GET"])
@token_required
def get_latest(current_user_email):
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    meal_plan = MealPlan.query.filter_by(user_id=user.id).order_by(MealPlan.created_at.desc()).first()
    if not meal_plan:
        return jsonify({"plan": None}), 200

    return jsonify({
        "id": meal_plan.id,
        "plan": json.loads(meal_plan.plan_data),
        "preferences": meal_plan.preferences,
        "created_at": meal_plan.created_at.isoformat()
    }), 200

@meal_plan_bp.route("/api/meal-plan/<int:plan_id>/shopping-list", methods=["GET"])
@token_required                                                                                                       
def shopping_list(current_user_email, plan_id):                                                                     
    user = User.query.filter_by(email=current_user_email).first()                                                     
    if not user:                                                                                                    
        return jsonify({"error": "User not found"}), 404
                                                                                                                    
    meal_plan = MealPlan.query.filter_by(id=plan_id, user_id=user.id).first()
    if not meal_plan:                                                                                                 
        return jsonify({"error": "Meal plan not found"}), 404                                                       
                                                                                                                    
    plan_data = json.loads(meal_plan.plan_data)
    shopping_list = aggregate_shopping_list(plan_data)                                                                
                                                                                                                    
    return jsonify({
        "plan_id": plan_id,                                                                                           
        "shopping_list": shopping_list                                                                              
    }), 200
