from models import db
from datetime import datetime


# Fields for a 'User', then connecting it to the workout model
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True) # Key makes it unique
    username = db.Column(db.String(50), nullable=False, unique=True)
    email = db.Column(db.String(120), nullable=False, unique=True)

    #store hashed password string max 255 chars the hash, and cant be empty
    password_hash = db.Column(db.String(255), nullable= False)

    workouts = db.relationship('Workout', backref='user', cascade='all, delete-orphan', lazy=True)
    meals = db.relationship('Meal', backref='user', cascade='all, delete-orphan', lazy=True)
    profile = db.relationship('UserProfile', backref='user', cascade='all, delete-orphan', uselist=False, lazy=True)
    stats = db.relationship('UserStats', backref='user', cascade='all, delete-orphan', uselist=False, lazy=True)
    user_xp = db.relationship('UserXP', backref='user', cascade='all, delete-orphan', uselist=False, lazy=True)
    xp_history = db.relationship('XPHistory', backref='user', cascade='all, delete-orphan', lazy=True)
    badge_awards = db.relationship('BadgeAward', backref='user', cascade='all, delete-orphan', lazy=True)
    macro_goals = db.relationship('MacroGoals', backref='user', cascade='all, delete-orphan', uselist=False, lazy=True)
    food_frequencies = db.relationship('FoodFrequency', backref='user', cascade='all, delete-orphan', lazy=True)
    templates = db.relationship('WorkoutTemplate', backref='user', cascade='all, delete-orphan', lazy=True)
