from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# Importing all models to create tables
from .user import User
from .workout import Workout
from .exercise import Exercise
from .set import Set
from .user_stats import UserStats
from .meal import Meal
from .badge_definition import BadgeDefinition
from .badge_award import BadgeAward
from .template import WorkoutTemplate, TemplateExercise
from .xp import UserXP, XPHistory
from .food_frequency import FoodFrequency