from flask import Blueprint, request, jsonify
from models import db, Workout, User
from routes.auth import token_required

workouts_bp = Blueprint("workouts_bp", __name__, url_prefix="/api/workouts")

# ---------------------------------------
# GET all workouts for the logged-in user
# ---------------------------------------

@workouts_bp.route("/", methods=["GET"])
@token_required
def get_workouts(current_user_email):
    #Retrieve all workouts for the current user

    #Currently will be using 'current_user_email' with decorator
    #But for the future, when the user is connect to the data base
    #MUST CHANGE current_user_email with current_user or with the .id (whatever you name it)
    #This change will move the current system of locally storing information to then be storing in the database

    #Finds the user in the database
    user = User.query.filter_by(email=current_user_email).first() #LINE TO BE UPDATE WHEN WE FIX USER TO THE DB
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    #Gets all workouts for this user
    workouts = Workout.query.filter_by(user_id=user.id).all()
    workouts_list = [
        {
            "id": w.id,
            "date": w.date.strftime("%Y-%m-%d %H:%M:%S"),
            "notes": w.notes
        }
        for w in workouts
    ]

    return jsonify({"workouts": workouts_list}), 200


# -----------------------------------------
# POST a new workout for the logged-in user
# -----------------------------------------

@workouts_bp.route("/", methods=["POST"])
@token_required
def create_workouts(current_user_email):
    #Create a new workout for the user
    
    #Currently will be using 'current_user_email' with decorator
    #But for the future, when the user is connect to the data base
    #MUST CHANGE current_user_email with current_user or with the .id (whatever you name it)
    #This change will move the current system of locally storing information to then be storing in the database

    data = request.get_json() or {}
    notes = data.get("notes", "")

    #Finds the user in the database
    user = User.query.filter_by(email=current_user_email).first() #LINE TO BE UPDATE WHEN WE FIX USER TO THE DB
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    #Create the workout linked to the user
    new_workout = Workout(
        user_id=user.id,
        notes=notes
    )

    #Save to database
    db.session.add(new_workout)
    db.session.commit()

    return jsonify({
        "message": "Workout created successfully",
        "workout": {
            "id": new_workout.id,
            "date": new_workout.date.strftime("%Y-%m-%d %H:%M:%S"),
            "notes": new_workout.notes
        }
    }), 201