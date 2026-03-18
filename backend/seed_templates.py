from models import db, WorkoutTemplate, TemplateExercise
from app import app

def seed_data():
    with app.app_context():
        db.create_all()

        # Prevent duplication during early development
        if WorkoutTemplate.query.first():
            print("Templates already seeded. Skipping...")
            return
        
        template_date = [
            
            # Push Day
            {
                # Workout
                "name": "Push Day (Chest, Shoulders, Tricepts)",
                "description" : "A strength-focused workout targeting pushing muscles including chest, shoulders, and tricepts.",
                "goal" : "strength",
                "difficulty" : "intermediate",
                "duration" : 45,
                # Exercise
                "exercises" : [
                    {
                        "name" : "Bench Press",
                        "description" : "Lie flat on a bench, lower the dumbbell to your chest, then press it upward until arms are fully extended.",
                        "sets" : 3,
                        "reps" : 8
                    },
                    {
                        "name" : "Shoulder Press",
                        "description" : "Press dumbbells or a barbell overhead from shoulder level until arms are straight, then lower slowly.",
                        "sets" : 3,
                        "reps" : 10
                    },
                    {
                        "name" : "Tricep Dips",
                        "description" : "Lower your body using parallel bars or a bench by bending your elbows, then push back up to starting position.",
                        "sets" : 3,
                        "reps" : 12
                    }
                ]
            },

            # Pull Day
            {
                # Workout
                "name": "Pull Day (Back, Biceps)",
                "description" : "Targets pulling muscles like the back and biceps to improve posture and upper body strength.",
                "goal" : "strength",
                "difficulty" : "intermediate",
                "duration" : 45,
                # Exercise
                "exercises" : [
                    {
                        "name" : "Pull-ups",
                        "description" : "Hang from a bar and pull your body upward until your chin is above the bar, then lower slowly.",
                        "sets" : 3,
                        "reps" : 8
                    },
                    {
                        "name" : "Barbell Rows",
                        "description" : "Bend at the hips, pull the barbell toward your torso, squeezing your back muscles, then lower it.",
                        "sets" : 3,
                        "reps" : 10
                    },
                    {
                        "name" : "Bicep Curls",
                        "description" : "Curl dumbbells or a barbell upward toward your shoulders while keeping elbows stationary.",
                        "sets" : 3,
                        "reps" : 12
                    }
                ]
            },

            # Leg Day
            {
                # Workout
                "name": "Leg Day (Lower Body)",
                "description" : "Builds strength and stability in the lower body including quads, hamstrings, and glutes.",
                "goal" : "strength",
                "difficulty" : "intermediate",
                "duration" : 50,
                # Exercise
                "exercises" : [
                    {
                        "name" : "Squats",
                        "description" : "Lower your hips back and down while keeping your chest up, then stand back up to starting position",
                        "sets" : 3,
                        "reps" : 8
                    },
                    {
                        "name" : "Lunges",
                        "description" : "Step forward and lower your body until both knees are bent, then push back to standing.",
                        "sets" : 3,
                        "reps" : 10
                    },
                    {
                        "name" : "Leg Press",
                        "description" : "Push weight away using your legs on a leg press machine, then slowly return to starting position.",
                        "sets" : 3,
                        "reps" : 12
                    }
                ]
            }
        ]