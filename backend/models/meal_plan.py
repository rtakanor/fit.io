from datetime import datetime                                                                                         
from models import db                                                                                                 
                                                                                                                    
class MealPlan(db.Model):
    __tablename__ = "meal_plan"

    id = db.Column(db.Integer, primary_key=True)                                                                      
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    plan_data = db.Column(db.Text, nullable=False)                                                                    
    preferences = db.Column(db.String(500), nullable=True)                                                          
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
 