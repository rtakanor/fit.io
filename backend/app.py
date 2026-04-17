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
from routes.macro_settings import macro_goals_bp
from routes.user_profiles import user_profile_bp
from routes.meal_plans import meal_plan_bp
from functools import wraps
from routes.badges import badges_bp
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from routes.streak import streak_bp
from models.token_blacklist import TokenBlacklist
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

app = Flask(__name__, instance_relative_config=True)
CORS(app)  # This allows React (on port 5173) to talk to Flask (on port 5000)
limiter = Limiter(
    get_remote_address,  # we use the client's IP address for rate limiting
    app=app, # we pass the Flask app to the limiter
    default_limits=[]    # no limit assigned by default, we will specify limits on individual routes
)
import os

JWT_SECRET = "change-this-in-production"
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
JWT_ALG = "HS256"  # algorithm being used, expires token in 60 minutes and changes the pass in production basically
JWT_EXPIRES_MIN = 15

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
app.register_blueprint(macro_goals_bp)
app.register_blueprint(meal_plan_bp)
app.register_blueprint(user_profile_bp)

db.init_app(app)
migrate = Migrate(app, db)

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

    #validations for the fields will go here, we can add more as needed

    # Validate fields if they exist
    if not username or not email or not password:
        return jsonify({"error": "username, email, and password are required"}), 400

    # Password strength validation
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400

    if not any(c.isupper() for c in password):
        return jsonify({"error": "Password must contain at least one uppercase letter"}), 400

    if not any(c.isdigit() for c in password):
        return jsonify({"error": "Password must contain at least one number"}), 400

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

# New route for Google OAuth login 
@app.route('/api/auth/google', methods=['POST'])
def google_auth():
    data = request.get_json() or {}
    token = data.get("token") or ""

    if not token:
        return jsonify({"error": "Token required"}), 400

    try:
        # verify the token with Google
        idinfo = id_token.verify_oauth2_token(
            token,
            google_requests.Request(),
            GOOGLE_CLIENT_ID
        )

        email = idinfo.get("email")
        username = idinfo.get("name") or email.split("@")[0]

        # check if user already exists
        user = User.query.filter_by(email=email).first()

        if not user:
            # create new user without password
            user = User(
                username=username,
                email=email,
                password_hash=""  # no password for google users
            )
            db.session.add(user)
            db.session.commit()

        # generate tokens same as regular login
        access_payload = {
            "sub": user.email,
            "username": user.username,
            "iat": datetime.utcnow(),
            "exp": datetime.utcnow() + timedelta(minutes=JWT_EXPIRES_MIN)
        }

        refresh_payload = {
            "sub": user.email,
            "type": "refresh",
            "iat": datetime.utcnow(),
            "exp": datetime.utcnow() + timedelta(days=7)
        }

        access_token = jwt.encode(access_payload, JWT_SECRET, algorithm=JWT_ALG)
        refresh_token = jwt.encode(refresh_payload, JWT_SECRET, algorithm=JWT_ALG)

        return jsonify({
            "message": "Google login successful",
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user": {
                "username": user.username,
                "email": user.email
            }
        }), 200

    except ValueError as e:
        return jsonify({"error": "Invalid Google token"}), 401
    except Exception as e:
        return jsonify({"error": f"Google auth failed: {str(e)}"}), 500

@app.route('/api/login', methods=['POST'])
@limiter.limit("5 per minute")  # max tries of attempts per minute using IP address to prevent brute force attacks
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
   

    access_payload = {
        "sub": user.email,
        "username": user.username,
        "iat": datetime.utcnow(),
        "exp": datetime.utcnow() + timedelta(minutes=JWT_EXPIRES_MIN)
    }

    # refresh token, expires in 7 days
    refresh_payload = {
    "sub": user.email,
    "type": "refresh",  # mark it as refresh so i can identify it later if needed
    "iat": datetime.utcnow(),
    "exp": datetime.utcnow() + timedelta(days=7)
}
    #choose the algorithm and secret to encode the token, this will create a string token that can be sent to the client
    access_token = jwt.encode(access_payload, JWT_SECRET, algorithm=JWT_ALG)
    refresh_token = jwt.encode(refresh_payload, JWT_SECRET, algorithm=JWT_ALG)

    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "refresh_token": refresh_token,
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




# New route to refresh access token using refresh token
@app.route('/api/refresh', methods=['POST'])
def refresh():
    data = request.get_json() or {} #takes json with or without the info from user
    token = data.get("refresh_token") or "" #grabs refresh token data and eliminates spaces

    if not token:
        return jsonify({"error": "Refresh token required"}), 400

    try:
    
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG]) # decodes the token using the same secret and algorithm as the access token

        # make sure it's actually a refresh token and not an access token
        if payload.get("type") != "refresh":
            return jsonify({"error": "Invalid token type"}), 401

    except jwt.ExpiredSignatureError: # if the refresh token is expired, we want the user to log in again to get a new refresh token
        return jsonify({"error": "Refresh token expired, please login again"}), 401
    except jwt.InvalidTokenError: # if the token is invalid for any reason, we also want the user to log in again
        return jsonify({"error": "Invalid refresh token"}), 401

    #check if token is blacklisted
    if TokenBlacklist.query.filter_by(token=token).first():
        return jsonify({"error": "Token has been invalidated, please login again"}), 401
    
    user = User.query.filter_by(email=payload["sub"]).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    # generate a new access token with the same "sub" and "username" as the refresh token, but with a new initial and expiration time
    new_access_payload = {
        "sub": user.email,
        "username": user.username, 
        "iat": datetime.utcnow(),
        "exp": datetime.utcnow() + timedelta(minutes=JWT_EXPIRES_MIN)
    }
    #uses same algorithm and secret to encode the new access token
    new_access_token = jwt.encode(new_access_payload, JWT_SECRET, algorithm=JWT_ALG)

    return jsonify({
        "access_token": new_access_token #sends the new access token back to the client so they can use it for authenticated requests
    }), 200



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




@app.route('/api/logout', methods=['POST'])
@require_auth
def logout():
    data = request.get_json() or {}
    refresh_token = data.get("refresh_token") or ""

    if not refresh_token:
        return jsonify({"error": "Refresh token required"}), 400

    try:
        # decode to get expiration date
        payload = jwt.decode(refresh_token, JWT_SECRET, algorithms=[JWT_ALG])
        expires_at = datetime.utcfromtimestamp(payload["exp"])
    except jwt.ExpiredSignatureError:
        # token already expired, no need to blacklist
        return jsonify({"message": "Already logged out"}), 200
    except jwt.InvalidTokenError:
        return jsonify({"error": "Invalid refresh token"}), 401

    # check if already blacklisted
    already = TokenBlacklist.query.filter_by(token=refresh_token).first()
    if already:
        return jsonify({"message": "Already logged out"}), 200

    # add to blacklist
    blacklisted = TokenBlacklist(token=refresh_token, expires_at=expires_at)
    db.session.add(blacklisted)
    db.session.commit()

    return jsonify({"message": "Logged out successfully"}), 200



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
        for template in user.templates:
            for exercise in template.exercises:
                db.session.delete(exercise)
                db.session.delete(template)

        db.session.delete(user)
        db.session.commit()
        return jsonify({"message": "Account deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
    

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