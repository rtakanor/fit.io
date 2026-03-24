from models import db

class BadgeDefinition(db.Model):
    __tablename__ = "badge_definition"
    
    # Primary key for each badge in the system
    id = db.Column(db.Integer, primary_key=True)

    # A short unique code we can reference in code (ex: "FIRST_WORKOUT")
    # This stays the same even if we change the display name later.  
    code = db.Column(db.String(50), unique=True, nullable=False)

    # What the user actually sees in the UI
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.String(255), nullable=False)

    # Optional fields for display/organization (can be used later in the UI)
    icon = db.Column(db.String(120), nullable=True) # ex: filename or icon key
    category = db.Column(db.String(50), nullable=True)  # ex: workouts, nutrition, streaks

    # Optional criteria info so we can store what the badge is based on
    # Example: criteria_type="count", criteria_value=10 -> "Complete 10 workouts"
    criteria_type = db.Column(db.String(50), nullable=True)
    criteria_value = db.Column(db.Integer, nullable=True)

    # If we ever want to disable a badge without deleting it
    is_active = db.Column(db.Boolean, nullable=False, default=True)