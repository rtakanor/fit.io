from models import db

# Fields for a 'User', then connecting it to the workout model
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True) # Key makes it unique
    username = db.Column(db.String(50), nullable=False, unique=True)
    email = db.Column(db.String(120), nullable=False, unique=True)
    workouts = db.relationship('Workout', backref='user', lazy=True)
    #Impliment below code when you start making the login/hashing a part of the database
    #This code is to create a column to store hashed passwords for login
    #Ensure users are saved in SQLite so user_id can be used with the Workout endpoints
    
    #password_hash = db.Column(db.String(255), nullable=False)