from models import db

class MacroGoals(db.Model):
    __tablename__="macro_goals"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), unique=True, nullable=False)
    calories = db.Column(db.Integer, nullable=False, default=2000)
    protein = db.Column(db.Integer, nullable=False, default=150)
    carbs = db.Column(db.Integer, nullable=False, default=200)
    fats = db.Column(db.Integer, nullable=False, default=65)
