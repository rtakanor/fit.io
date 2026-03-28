"""
FoodFrequency model for tracking food logging frequency and recency.
Maintains denormalized food frequency data for efficient querying.
Does not modify existing Meal records - purely additive tracking.
"""

from datetime import datetime
from models import db


class FoodFrequency(db.Model):
    """
    Tracks how frequently a user logs specific foods.
    
    Attributes:
        id: Primary key
        user_id: Foreign key to User
        food_name: Name of the food item being tracked
        frequency_count: Total number of times this food has been logged
        last_logged_date: Most recent date this food was logged
        protein: Average protein content (from last logged meal)
        carb: Average carbs content (from last logged meal)
        fat: Average fat content (from last logged meal)
        calorie: Average calorie content (from last logged meal)
        created_at: When this tracking record was first created
        updated_at: When this tracking record was last updated
    """
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    food_name = db.Column(db.String(120), nullable=False)
    frequency_count = db.Column(db.Integer, default=1, nullable=False)
    last_logged_date = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    
    # Store latest macro values for quick display
    protein = db.Column(db.Float, nullable=True)
    carb = db.Column(db.Float, nullable=True)
    fat = db.Column(db.Float, nullable=True)
    calorie = db.Column(db.Float, nullable=True)
    
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    __table_args__ = (
        db.UniqueConstraint('user_id', 'food_name', name='uq_user_food'),
    )
