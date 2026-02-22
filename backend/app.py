from flask import Flask, jsonify , request
from flask_cors import CORS # This is the "Key" to the door
from models import db # Used for our database with SQLite
import bcrypt
import jwt
from datetime import datetime, timedelta 
from models.user import User
from models.workout import Workout
from models.exercise import Exercise
from models.set import Set
from routes import auth, workouts
from routes.workouts import workouts_bp
from routes.sets import sets_bp
from routes.exercises import exercises_bp



app = Flask(__name__)
CORS(app) # This allows React (on port 5173) to talk to Flask (on port 5000)
users = []
JWT_SECRET= "change-this-in-production"
JWT_ALG= "HS256" #algorithm being used, expires token in 60 minutes and changes the pass in production basically
JWT_EXPIRES_MIN= 60

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///workouts.db' # Points to SQLite file
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

app.register_blueprint(workouts_bp)
app.register_blueprint(sets_bp)
app.register_blueprint(exercises_bp)

db.init_app(app)

with app.app_context():
    db.create_all() # Will create tables for all of our imported models



@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        "status": "online",
        "message": "Fit.io Backend is running!",
        "user": "Knowledge Neupane"
    })


@app.route('/api/register', methods=['POST']) #method used in thunder client i tested earlier :)
def register():
    data = request.get_json() or {}

    username = (data.get("username") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    # Validate fields if they exist
    if not username or not email or not password:
        return jsonify({"error": "username, email, and password are required"}), 400

    # Check duplicates if any 
    for u in users:
        if u["email"] == email:
            return jsonify({"error": "email already exists"}), 409
        if u["username"] == username:
            return jsonify({"error": "username already exists"}), 409

    # Hash password
    password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8") #converts pass into hash ex 1234 = 12$#234"# etc

    # Store user
    users.append({
        "username": username,
        "email": email,
        "password_hash": password_hash
    })

    return jsonify({"message": "User registered successfully"}), 201

@app.route('/api/login', methods=['POST'])
def login():

    data = request.get_json() or {} #takes json with or without the info from user
    email= (data.get("email") or "").strip().lower()  #grabs email data and converts it to lower case and eliminates spaces

    password= data.get("password") or "" 

    if not email or not password:
        return jsonify ({"error": "email and password are required"}), 400 #if it doesnt find any then sends error 
    
    user = next((u for u in users if u["email"] == email), None) #checks in user array if any coincide and if not returns none

    if not user:
        return jsonify({"error": "invalid credentials"}), 401 #if doesnt find user then returns no credentials (invalid)
    
    stored_hash = user["password_hash"].encode("utf-8") #if it does it grabs hash pass stored and turns it into bytes for bcrypt


#compares password given with stored hashed and if they dont match then gives back invalid credentials 
    if not bcrypt.checkpw(password.encode("utf-8"), stored_hash):
        return jsonify({"error": "invalid credentials"}), 401

#array of payload holds info
    payload = {
        # "sub" is the subject owner of the token
        "sub": user["email"],

        "username": user["username"],

        # issued at the time token was given
        "iat": datetime.utcnow(),

        # "exp" = expiration
        "exp": datetime.utcnow() + timedelta(minutes=JWT_EXPIRES_MIN)
        
        }


    token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)

    return jsonify({
        "message": "Login successful",
         "token": token,
         "user": {     
            "username": user["username"],
            "email": user["email"]
            }
            }), 200

@app.route("/api/workouts", methods=["GET"])
def get_workouts():
    workouts = Workout.query.order_by(Workout.date.desc()).all()

    results = []
    for w in workouts:
        w_dict = {
            "id": w.id,
            "date": w.date.isoformat() if w.date else None,
            "notes": w.notes,
            "user_id": w.user_id,
            "exercises": []
        }

        for ex in w.exercises:
            ex_dict = {
                "id": ex.id,
                "name": ex.name,
                "tags": ex.tags,
                "sets": []
            }

            for s in ex.sets:
                ex_dict["sets"].append({
                    "id": s.id,
                    "reps": s.reps,
                    "weight": s.weight
                })

            w_dict["exercises"].append(ex_dict)

        results.append(w_dict)

    return jsonify(results), 200




if __name__ == '__main__':
    app.run(debug=True, port=5000)