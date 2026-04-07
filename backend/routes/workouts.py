from flask import Blueprint, request, jsonify
from models import db, Workout, User
from models.template import WorkoutTemplate, TemplateExercise
from models.exercise import Exercise
from models.set import Set
from datetime import datetime
from routes.auth import token_required
# DIP — Depend on the service abstraction, not the route module.
from services.xp_service import award_xp
from services.badges import check_and_award_workout_badges

workouts_bp = Blueprint("workouts_bp", __name__, url_prefix="/api/workouts")

# ---------------------------------------
# GET all workouts for the logged-in user
# ---------------------------------------

@workouts_bp.route("/", methods=["GET"])
@token_required
def get_workouts(current_user_email):
    #Retrieve all workouts for the current user

    #Finds the user in the database
    user = User.query.filter_by(email=current_user_email).first() 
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
 
# -----------------------------------------------------------------------
# GET all template workouts and filter/browse them on specific paramaters
# -----------------------------------------------------------------------

@workouts_bp.route("/templates", methods=["GET"])
@token_required
def get_templates(current_user_email):
    goal = request.args.get("goal")
    difficulty = request.args.get("difficulty")
    max_duration = request.args.get("max_duration")
    min_duration = request.args.get("min_duration")
    search = request.args.get("search")
    sort_by = request.args.get("sort_by", "id") #default sort
    order = request.args.get("order", "asc") #asc or desc

    mine = request.args.get("mine")
    user = User.query.filter_by(email=current_user_email).first()
    query = WorkoutTemplate.query

    if mine == "true":
        # RETURN ONLY user's templates
        user = User.query.filter_by(email=current_user_email).first()
        query = query.filter(WorkoutTemplate.user_id == user.id)
    else:
        # RETURN GLOBAL templates
        query = query.filter(WorkoutTemplate.user_id == None)


    # Filtering
    if goal:
        query = query.filter(WorkoutTemplate.goal.ilike(f"%{goal}%"))

    if difficulty:
        query = query.filter(WorkoutTemplate.difficulty.ilike(f"%{difficulty}%"))

    if min_duration:
        try:
            min_duration = int(min_duration)
            query = query.filter(WorkoutTemplate.duration >= min_duration)
        except ValueError:
            return jsonify({"error": "min_duration must be a number"}), 400
        
    if max_duration:
        try:
            max_duration = int(max_duration)
            query = query.filter(WorkoutTemplate.duration <= max_duration)
        except ValueError:
            return jsonify ({"error": "max_duration must be a number"}), 400
        
    if search:
        query = query.filter(
            WorkoutTemplate.name.ilike(f"%{search}%")
        )
    
    # Sorting
    if sort_by in ["duration", "difficulty", "goal", "name"]:
        column = getattr(WorkoutTemplate, sort_by)
        if order == "desc":
            query = query.order_by(column.desc())
        else:
            query = query.order_by(column.asc())
    
    templates = query.all()

    return jsonify([
        {
            "id": t.id,
            "name": t.name,
            "description": t.description,
            "goal": t.goal,
            "difficulty": t.difficulty,
            "duration": t.duration,
            "exercises": [
                {
                    "name": e.name,
                    "description": e.description,
                    "sets": e.sets,
                    "reps": e.reps
                }
                for e in t.exercises
            ]
        }
        for t in templates
    ]), 200

# -----------------------------------------
# POST a new workout for the logged-in user
# -----------------------------------------

@workouts_bp.route("/", methods=["POST"])
@token_required
def create_workouts(current_user_email):
    #Create a new workout for the user
    
    data = request.get_json() or {}
    notes = data.get("notes", "")

    #Validate notes type
    if notes is not None and not isinstance(notes, str):
        return jsonify({"error": "Notes must be a string"}), 400

    #Finds the user in the database
    user = User.query.filter_by(email=current_user_email).first() 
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

    # Award XP for creating a workout
    xp_result = award_xp(user.id, "workout")
    
    new_badges = check_and_award_workout_badges(user.id)

    return jsonify({
        "message": "Workout created successfully",
        "xp": xp_result,
        "workout": {
            "id": new_workout.id,
            "date": new_workout.date.strftime("%Y-%m-%d %H:%M:%S"),
            "notes": new_workout.notes,
            "new_badges": new_badges
        },
        "new_badges": new_badges,
    }), 201

# ----------------------------------------------
# POST templated workouts for the logged-in user
# ----------------------------------------------

@workouts_bp.route("/start-from-template", methods=["POST"])
@token_required
def start_workout_from_template(current_user_email):
    data = request.get_json() or {}
    template_id = data.get("template_id")

    if not template_id:
        return jsonify({"error": "template_id is required"}), 400
    
    # Find user
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    # Find template
    template = WorkoutTemplate.query.get(template_id)
    if not template:
        return jsonify({"error": "Template not found"}), 404
    
    # Create a workout
    new_workout = Workout(
        user_id=user.id,
        notes=f"Started from template: {template.name}"
    )

    db.session.add(new_workout)
    db.session.flush() # get workout.id

    # Copy exercises
    for te in template.exercises:
        new_exercise = Exercise(
            name=te.name,
            tags=template.goal,
            workout_id=new_workout.id
        )

        db.session.add(new_exercise)
        db.session.flush() # Get exercise.id

        for _ in range(te.sets):
            new_set = Set(
                reps=te.reps,
                weight=0,
                exercise_id=new_exercise.id
            )
            db.session.add(new_set)
    
    db.session.commit()

    return jsonify({
        "message": "Workout started from template",
        "workout_id": new_workout.id
    }), 201

# ----------------------------------------------
# POST copy templated workouts to user's account
# ----------------------------------------------

@workouts_bp.route("/copy-template", methods=["POST"])
@token_required
def copy_template(current_user_email):
    data = request.get_json() or {}
    template_id = data.get("template_id")

    if not template_id:
        return jsonify({"error": "template_id is required"}), 400
    
    # Find user
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify ({"error": "User not found"}), 404

    # Find template
    template = WorkoutTemplate.query.get(template_id)
    if not template:
        return jsonify({"error": "Template not found"}), 404
    
    # Create NEW template that is owned by the user
    new_template = WorkoutTemplate(
        name=f"{template.name} (Custom)",
        description=template.description,
        goal=template.goal,
        difficulty=template.difficulty,
        duration=template.duration,
        user_id=user.id
    )

    db.session.add(new_template)
    db.session.flush()
    
    # Copy exercises
    for te in template.exercises:
        new_exercise = TemplateExercise(
            name=te.name,
            description=te.description,
            sets=te.sets,
            reps=te.reps,
            template_id=new_template.id
        )
        db.session.add(new_exercise)

    db.session.commit()

    return jsonify({
        "message": "Template copied successfully",
        "template_id": new_template.id
    }), 201