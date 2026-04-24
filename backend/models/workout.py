from models import db
from datetime import datetime

# Fields for a 'Workout', then connecting it to exercise model
class Workout(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.DateTime, default=datetime.now) # Defaults to local computer time/date
    notes = db.Column(db.Text, nullable=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    exercises = db.relationship('Exercise', backref='workout', cascade='all, delete-orphan', lazy=True)
    status = db.Column(db.String, default="in-progress") # in-progress, completed, paused
    start_time = db.Column(db.DateTime, default=datetime.utcnow)
    end_time = db.Column(db.DateTime, nullable=True)
    name = db.Column(db.String(100))