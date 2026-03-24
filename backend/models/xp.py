from models import db
from datetime import datetime

class UserXP(db.Model):
    __tablename__ = "user_xp"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False, unique=True)
    total_xp = db.Column(db.Integer, default=0, nullable=False)
    level = db.Column(db.Integer, default=1, nullable=False)

class XPHistory(db.Model):
    __tablename__ = "xp_history"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    activity_type = db.Column(db.String(50), nullable=False)
    xp_amount = db.Column(db.Integer, nullable=False)
    earned_at =db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
