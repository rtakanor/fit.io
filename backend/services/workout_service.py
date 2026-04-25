from models import db, Workout, User
from models.template import WorkoutTemplate, TemplateExercise
from models.exercise import Exercise
from models.set import Set
from datetime import datetime
from services.xp_service import award_xp
from services.badges import check_and_award_workout_badges
from models.workout import Workout

# ---------------------------------------
# Get all workouts for user
# ---------------------------------------
def get_user_workouts_service(email):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    workouts = Workout.query.filter_by(
        user_id=user.id,
        status="completed"
        ).all()

    return {
        "workouts": [
            {
                "id": w.id,
                "name": w.name,
                "date": w.date.strftime("%Y-%m-%d %H:%M:%S"),
                "notes": w.notes,
                "duration": (
                    (w.end_time -w.start_time).seconds // 60
                    if w.end_time and w.start_time else None
                )
            }
            for w in workouts
        ]
    }


# ---------------------------------------
# Create new workout
# ---------------------------------------
def create_workout_service(email, data):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    notes = data.get("notes", "")
    name = data.get("name") or "Workout Session"

    new_workout = Workout(
        user_id=user.id,
        notes=notes,
        name=name,
        status="in-progress",
        start_time=datetime.utcnow()
    )

    db.session.add(new_workout)
    db.session.commit()

    xp_result = award_xp(user.id, "workout")
    new_badges = check_and_award_workout_badges(user.id)

    return {
        "message": "Workout created successfully",
        "xp": xp_result,
        "new_badges": new_badges,
        "workout": {
            "id": new_workout.id,
            "name": new_workout.name,
            "status": new_workout.status,
            "start_time": new_workout.start_time.isoformat() if new_workout.start_time else None,            
            "notes": new_workout.notes
        },
    }


# ---------------------------------------
# Start workout from template
# ---------------------------------------
def start_workout_from_template_service(email, template_id, data):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    template = WorkoutTemplate.query.get(template_id)
    if not template:
        return {"error": "Template not found"}

    new_workout = Workout(
        user_id=user.id,
        name=data.get("name") or template.name,
        notes=f"Started from template: {template.name}",
        status="in-progress",
        start_time=datetime.utcnow()
    )

    db.session.add(new_workout)
    db.session.flush()

    # Copy exercises
    for te in template.exercises:
        new_exercise = Exercise(
            name=te.name,
            tags=template.goal,
            workout_id=new_workout.id
        )
        db.session.add(new_exercise)
        db.session.flush()

        for _ in range(te.sets):
            db.session.add(Set(
                reps=te.reps,
                weight=0,
                exercise_id=new_exercise.id
            ))

    db.session.commit()

    xp_result = award_xp(user.id, "workout")
    new_badges = check_and_award_workout_badges(user.id)

    return {
        "message": "Workout started from template",
        "workout_id": new_workout.id,
        "xp": xp_result,
        "new_badges": new_badges
    }

# ---------------------------------------
# Get the active workout
# ---------------------------------------
def get_active_workout_service(email):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    workouts = Workout.query.filter_by(
        user_id=user.id,
        status="in-progress"
    ).order_by(Workout.start_time.desc()).all()

    return {
        "workouts": [
            {
                "id": w.id,
                "name": w.name,
                "status": w.status,
                "start_time": w.start_time.isoformat() if w.start_time else None
            }
            for w in workouts
        ]
    }

# -------------------
# Complete a workout
# -------------------
def complete_workout_service(email,workout_id):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}
    
    workout = Workout.query.get(workout_id)
    if not workout or workout.user_id != user.id:
        return {"error": "Workout not found"}
    
    workout.status = "completed"
    workout.end_time = datetime.utcnow()

    #Note to let us know we need to add xp reward
    #Note to let us know we need to add badge reward

    db.session.commit()

    return {
        "message": "Workout completed",
        "workout_id": workout.id
    }

def get_workout_service(email, workout_id):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    workout = Workout.query.filter_by(
        id=workout_id,
        user_id=user.id
    ).first()

    if not workout:
        return {"error": "Workout not found"}

    return {
        "id": workout.id,
        "name": workout.name,
        "date": workout.date.isoformat() if workout.date else None,
        "status": workout.status,
        "notes": workout.notes,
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
            for ex in workout.exercises
        ]
    }

def clone_workout_service(email, workout_id):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    old = Workout.query.filter_by(id=workout_id, user_id=user.id).first()
    if not old:
        return {"error": "Workout not found"}

    new_workout = Workout(
        user_id=user.id,
        name=f"Copy of {old.name}",
        notes=old.notes,
        status="in-progress",
        start_time=datetime.utcnow()
    )

    db.session.add(new_workout)
    db.session.flush()

    for ex in old.exercises:
        new_ex = Exercise(
            name=ex.name,
            workout_id=new_workout.id
        )
        db.session.add(new_ex)
        db.session.flush()

        for s in ex.sets:
            db.session.add(Set(
                reps=s.reps,
                weight=s.weight,
                exercise_id=new_ex.id
            ))

    db.session.commit()

    return {
        "message": "Workout cloned",
        "workout": {
            "id": new_workout.id
        }
    }

def delete_workout_service(email, workout_id):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    workout = Workout.query.filter_by(id=workout_id, user_id=user.id).first()
    if not workout:
        return {"error": "Workout not found"}

    db.session.delete(workout)
    db.session.commit()

    return {"message": "Workout deleted"}