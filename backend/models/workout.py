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

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "date": self.date.strftime("%Y-%m-%d %H:%M:%S") if self.date else None,
            "status": self.status,
            "notes": self.notes,
            "exercises": [
                {
                    "id": ex.id,
                    "name": ex.name,
                    "sets": [
                        {
                            "id": s.id,
                            "reps": s.reps,
                            "weight": s.weight
                        }
                        for s in ex.sets
                    ]
                }
                for ex in self.exercises
            ]
        }