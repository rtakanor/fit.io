from models import db

# Fields for a 'exercise', then connecting it to the set model
class Exercise(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    tags = db.Column(db.String(100), nullable=True) # Create tags like strength, cardio, ect.
    workout_id = db.Column(db.Integer, db.ForeignKey('workout.id'), nullable=False)
    sets = db.relationship('Set', backref='exercise', cascade='all, delete-orphan', lazy=True)
