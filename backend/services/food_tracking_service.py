"""
Food Tracking Service - Handles food frequency tracking and retrieval.

This service manages the FoodFrequency model following repository pattern.
Responsibilities:
- Track when foods are logged
- Calculate food frequency and recency
- Retrieve recent/frequent foods for quick re-logging
"""

from datetime import datetime, timedelta
from models import db, FoodFrequency, Meal, User
from sqlalchemy import desc, func


class FoodTrackingService:
    """Service for tracking and retrieving food frequency data."""
    
    @staticmethod
    def track_food_entry(user_id: int, food_name: str, protein: float, 
                        carb: float, fat: float, calorie: float) -> FoodFrequency:
        """
        Track a food entry when a meal is logged.
        Updates existing frequency record or creates new one.
        
        Args:
            user_id: ID of the user logging the meal
            food_name: Name of the food item
            protein: Protein content (grams)
            carb: Carbohydrate content (grams)
            fat: Fat content (grams)
            calorie: Calorie content
            
        Returns:
            FoodFrequency record (created or updated)
        """
        existing = FoodFrequency.query.filter_by(
            user_id=user_id,
            food_name=food_name
        ).first()
        
        if existing:
            # Update existing record
            existing.frequency_count += 1
            existing.last_logged_date = datetime.utcnow()
            existing.protein = protein
            existing.carb = carb
            existing.fat = fat
            existing.calorie = calorie
            existing.updated_at = datetime.utcnow()
        else:
            # Create new record
            existing = FoodFrequency(
                user_id=user_id,
                food_name=food_name,
                frequency_count=1,
                last_logged_date=datetime.utcnow(),
                protein=protein,
                carb=carb,
                fat=fat,
                calorie=calorie
            )
            db.session.add(existing)
        
        db.session.commit()
        return existing
    
    @staticmethod
    def get_recent_foods(user_id: int, limit: int = 5) -> list:
        """
        Get foods most recently logged by user.
        
        Args:
            user_id: ID of the user
            limit: Maximum number of foods to return
            
        Returns:
            List of FoodFrequency records sorted by last_logged_date descending
        """
        recent_foods = FoodFrequency.query.filter_by(user_id=user_id).order_by(
            desc(FoodFrequency.last_logged_date)
        ).limit(limit).all()
        
        return recent_foods
    
    @staticmethod
    def get_frequent_foods(user_id: int, limit: int = 5, 
                          min_frequency: int = 2) -> list:
        """
        Get foods most frequently logged by user.
        
        Args:
            user_id: ID of the user
            limit: Maximum number of foods to return
            min_frequency: Minimum number of times food must be logged
            
        Returns:
            List of FoodFrequency records sorted by frequency_count descending
        """
        frequent_foods = FoodFrequency.query.filter(
            FoodFrequency.user_id == user_id,
            FoodFrequency.frequency_count >= min_frequency
        ).order_by(
            desc(FoodFrequency.frequency_count),
            desc(FoodFrequency.last_logged_date)
        ).limit(limit).all()
        
        return frequent_foods
    
    @staticmethod
    def get_top_foods(user_id: int, limit: int = 8, days_back: int = 90) -> list:
        """
        Get top foods combining recency and frequency.
        Weights recent foods more heavily than old ones.
        
        Args:
            user_id: ID of the user
            limit: Maximum number of foods to return
            days_back: Consider only foods logged within this many days
            
        Returns:
            List of FoodFrequency records with scoring applied
        """
        cutoff_date = datetime.utcnow() - timedelta(days=days_back)
        
        foods = FoodFrequency.query.filter(
            FoodFrequency.user_id == user_id,
            FoodFrequency.last_logged_date >= cutoff_date
        ).all()
        
        # Calculate composite score: frequency + recency bonus
        now = datetime.utcnow()
        for food in foods:
            days_since_logged = (now - food.last_logged_date).days
            recency_bonus = max(0, 10 - days_since_logged)  # Bonus decreases with age
            food.score = (food.frequency_count * 2) + recency_bonus
        
        # Sort by score descending
        foods.sort(key=lambda x: x.score, reverse=True)
        
        return foods[:limit]
    
    @staticmethod
    def get_food_summary(user_id: int) -> dict:
        """
        Get summary statistics about user's food tracking.
        
        Args:
            user_id: ID of the user
            
        Returns:
            Dictionary with tracking statistics
        """
        food_count = FoodFrequency.query.filter_by(user_id=user_id).count()
        total_logs = db.session.query(func.sum(FoodFrequency.frequency_count)).filter_by(
            user_id=user_id
        ).scalar() or 0
        
        return {
            "total_unique_foods": food_count,
            "total_logs": total_logs
        }
    
    @staticmethod
    def serialize_food(food_freq: FoodFrequency) -> dict:
        """
        Convert FoodFrequency record to API response format.
        
        Args:
            food_freq: FoodFrequency record to serialize
            
        Returns:
            Dictionary ready for JSON response
        """
        return {
            "id": food_freq.id,
            "food_name": food_freq.food_name,
            "frequency_count": food_freq.frequency_count,
            "last_logged_date": food_freq.last_logged_date.strftime("%Y-%m-%d %H:%M:%S"),
            "protein": food_freq.protein,
            "carbs": food_freq.carb,
            "fats": food_freq.fat,
            "calories": food_freq.calorie
        }
