from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

from flask import Flask, jsonify, request
from flask_cors import CORS  # This is the "Key" to the door
from flask_migrate import Migrate
from models import db
from models.user import User
from models.workout import Workout
from models.exercise import Exercise
from models.set import Set
import bcrypt
import jwt
from datetime import datetime, timedelta
from routes.meals import meals_bp
from routes import auth, workouts
from routes.workouts import workouts_bp
from routes.sets import sets_bp
from routes.exercises import exercises_bp
from routes.nutrition import nutrition_bp
from routes.gamification import xp_bp
from functools import wraps
from routes.badges import badges_bp
from routes.streak import streak_bp

app = Flask(__name__, instance_relative_config=True)
CORS(app)  # This allows React (on port 5173) to talk to Flask (on port 5000)
import os

JWT_SECRET = "change-this-in-production"
JWT_ALG = "HS256"  # algorithm being used, expires token in 60 minutes and changes the pass in production basically
JWT_EXPIRES_MIN = 60

# Ensure instance folder exists
os.makedirs(app.instance_path, exist_ok=True)

# Define database path inside instance folder
# SQLite fallback
db_path = os.path.join(app.instance_path, "workouts.db")
sqlite_url = "sqlite:///" + db_path

# Use PostgreSQL if DATABASE_URL is set in .env, else this will fall back to SQlite
DATABASE_URL = os.getenv("DATABASE_URL", sqlite_url)

app.config["SQLALCHEMY_DATABASE_URI"] = DATABASE_URL
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

app.register_blueprint(workouts_bp)
app.register_blueprint(sets_bp)
app.register_blueprint(exercises_bp)
app.register_blueprint(xp_bp)
app.register_blueprint(meals_bp)
app.register_blueprint(nutrition_bp)
app.register_blueprint(badges_bp)
app.register_blueprint(streak_bp)

db.init_app(app)
migrate = Migrate(app, db)

with app.app_context():
    db.create_all()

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

    #  Check duplicates in new data base
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "email already exists"}), 409    

    #same for username
    if User.query.filter_by(username=username).first():
        return jsonify({"error": "username already exists"}), 409


    # Hash password
    password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8") #converts pass into hash ex 1234 = 12$#234"# etc

    #stored user in db
    new_user = User(username=username, email=email, password_hash=password_hash)
    db.session.add(new_user)
    db.session.commit()


    return jsonify({"Message":"User registered successfully"}), 201


@app.route('/api/login', methods=['POST'])
def login():

    data = request.get_json() or {} #takes json with or without the info from user
    email= (data.get("email") or "").strip().lower()  #grabs email data and converts it to lower case and eliminates spaces
    password= data.get("password") or "" 


    if not email or not password:
        return jsonify ({"error": "email and password are required"}), 400 #if it doesnt find any then sends error 
    
    #Checks if user exists in db
    user = User.query.filter_by(email=email).first()


    if not user:
        return jsonify({"error": "invalid credentials"}), 401

     #  compare password and check
    stored_hash = user.password_hash.encode("utf-8")
    if not bcrypt.checkpw(password.encode("utf-8"), stored_hash):
        return jsonify({"error": "invalid credentials"}), 401
   

#array of payload holds info
    payload = {
        "sub": user.email,
        "username": user.username,
        "iat": datetime.utcnow(),
        "exp": datetime.utcnow() + timedelta(minutes=JWT_EXPIRES_MIN)
        }


    token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)

    return jsonify({
        "message": "Login successful",
         "token": token,
         "user": {     
             "username": user.username,
             "email": user.email
             }
             }), 200

def require_auth(fn):

    @wraps(fn)
    def wrapper(*args, **kwargs):

        auth = request.headers.get("Authorization", "")

        # Check header format
        if not auth.startswith("Bearer "):
            return jsonify({"error": "missing or invalid auth header"}), 401

        token = auth.split(" ", 1)[1].strip()

        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "invalid token"}), 401

        # Attach payload to request for later use
        request.jwt_payload = payload

        return fn(*args, **kwargs)

    return wrapper

@app.route("/api/protected", methods=["GET"])
@require_auth
def protected():
    """
    🆕 NEW:
    This route is protected.
    It only works if a valid JWT token is provided.
    """

    payload = getattr(request, "jwt_payload", {})

    return jsonify({
        "message": "ok",
        "sub": payload.get("sub"),
        "username": payload.get("username")
    }), 200



# new route endpoint to delete the account of authenticated user
@app.route("/api/user/delete", methods=["DELETE"])
@require_auth
def delete_account():

    payload = getattr(request, "jwt_payload", {})
    user_email = payload.get("sub")

    if not user_email:
        return jsonify({"error": "Invalid token payload"}), 401

    user = User.query.filter_by(email=user_email).first()

    if not user:
        return jsonify({"error": "User not found"}), 404

    try:
        db.session.delete(user)
        db.session.commit()

        return jsonify({"message": "Account deleted successfully"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to delete account: {str(e)}"}), 500
    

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

@app.route("/api/workouts/<int:workout_id>", methods=["DELETE"])
def delete_workout(workout_id):
    w = Workout.query.get(workout_id)
    if not w:
        return jsonify({"error": "workout not found"}), 404
    db.session.delete(w)
    db.session.commit()
    return jsonify({"message": "workout deleted"}), 200

def init_db():
    from seed_templates import seed_data # Must be imported inside this function
    with app.app_context():
        db.create_all()
        seed_data() # Runs seed_template safetly

@app.route("/api/workouts/<int:workout_id>", methods=["PUT"])
def update_workout(workout_id):
    w = Workout.query.get(workout_id)
    if not w:
        return jsonify({"error": "workout not found"}), 404

    data = request.get_json() or {}

    # date can be ISO string like "2026-02-26T10:30:00"
    if "date" in data and data["date"]:
        try:
            w.date = datetime.fromisoformat(data["date"])
        except Exception:
            return jsonify({"error": "invalid date format (use ISO)"}), 400

    if "notes" in data:
        w.notes = data["notes"]

    db.session.commit()

    return jsonify({
        "id": w.id,
        "date": w.date.isoformat() if w.date else None,
        "notes": w.notes,
        "user_id": w.user_id,
    }), 200

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)