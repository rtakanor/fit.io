from models import db, User
from models.template import WorkoutTemplate, TemplateExercise


# ---------------------------------------
# Get templates (library + mine)
# ---------------------------------------
def get_templates_service(email, filters):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    mine = filters.get("mine")
    query = WorkoutTemplate.query

    if mine == "true":
        query = query.filter(WorkoutTemplate.user_id == user.id)
    else:
        query = query.filter(WorkoutTemplate.user_id == None)

    # Filters
    if filters.get("goal"):
        query = query.filter(
            WorkoutTemplate.goal.ilike(f"%{filters.get('goal')}%")
        )

    if filters.get("difficulty"):
        query = query.filter(
            WorkoutTemplate.difficulty.ilike(f"%{filters.get('difficulty')}%")
        )

    if filters.get("min_duration"):
        query = query.filter(
            WorkoutTemplate.duration >= int(filters.get("min_duration"))
        )

    if filters.get("max_duration"):
        query = query.filter(
            WorkoutTemplate.duration <= int(filters.get("max_duration"))
        )

    if filters.get("search"):
        query = query.filter(
            WorkoutTemplate.name.ilike(f"%{filters.get('search')}%")
        )

    # Sorting
    sort_by = filters.get("sort_by", "id")
    order = filters.get("order", "asc")

    if sort_by in ["duration", "difficulty", "goal", "name"]:
        column = getattr(WorkoutTemplate, sort_by)
        query = query.order_by(column.desc() if order == "desc" else column.asc())

    templates = query.all()

    return [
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
    ]


# ---------------------------------------
# Copy template to user
# ---------------------------------------
def copy_template_service(email, template_id):
    user = User.query.filter_by(email=email).first()
    if not user:
        return {"error": "User not found"}

    template = WorkoutTemplate.query.get(template_id)
    if not template:
        return {"error": "Template not found"}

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

    for te in template.exercises:
        db.session.add(TemplateExercise(
            name=te.name,
            description=te.description,
            sets=te.sets,
            reps=te.reps,
            template_id=new_template.id
        ))

    db.session.commit()

    return {
        "message": "Template copied successfully",
        "template_id": new_template.id
    }