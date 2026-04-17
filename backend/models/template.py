from models import db

# A WorkoutTemplate which includes a pre-built full workout.
class WorkoutTemplate(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.String(255))
    goal = db.Column(db.String(50), nullable=False) # strength, fat loss, endurance, ect
    difficulty = db.Column(db.String(50), nullable=False) # beginner, intermediate, advance
    duration = db.Column(db.Integer, nullable=False) # duration in minutes

    exercises = db.relationship('TemplateExercise',backref='template',cascade='all, delete-orphan',passive_deletes=True,lazy=True)

# A individual exercise inside the WorkoutTemplate 
class TemplateExercise(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.String(255))
    sets = db.Column(db.Integer, nullable=False)
    reps = db.Column(db.Integer, nullable=False)

    template_id = db.Column(db.Integer, db.ForeignKey('workout_template.id',ondelete='CASCADE'), nullable=False)