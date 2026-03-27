from models import db
from app import app
from models.template import WorkoutTemplate, TemplateExercise

def seed_data():
    with app.app_context():
        db.create_all()

        # Prevent duplication during early development
        if WorkoutTemplate.query.first():
            print("Templates already seeded. Skipping...")
            return
        
        templates_data = [
            
            # Push Day
            {
                # Workout
                "name": "Push Day (Chest, Shoulders, Triceps)",
                "description" : "A strength-focused workout targeting pushing muscles including chest, shoulders, and triceps.",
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
            },

            # Full Body Beginner
            {
                # Workout
                "name": "Full Body",
                "description" : "A simple full-body workout designed for beginners to build foundational strength.",
                "goal" : "general fitness",
                "difficulty" : "beginner",
                "duration" : 30,
                # Exercise
                "exercises" : [
                    {
                        "name" : "Push-ups",
                        "description" : "Lower your chest toward the ground while keeping your body straight, then push back up.",
                        "sets" : 2,
                        "reps" : 10
                    },
                    {
                        "name" : "Bodyweight Squats",
                        "description" : "Lower your hips down and back, then stand up while keeping your chest upright.",
                        "sets" : 2,
                        "reps" : 12
                    },
                    {
                        "name" : "Plank",
                        "description" : "Hold your body in a straight line supported by your forearms and toes, engaging your core.",
                        "sets" : 2,
                        "reps" : 30 # seconds
                    }
                ]
            },

            # HIIT Fat Loss
            {
                # Workout
                "name": "HIIT Fat Burn",
                "description" : "A high-intensity interval workout designed to burn calories and improve cardiovascular fitness.",
                "goal" : "fat loss",
                "difficulty" : "intermediate",
                "duration" : 25,
                # Exercise
                "exercises" : [
                    {
                        "name" : "Burpees",
                        "description" : "Drop into a squat, kick your feet back into a plank, return to squat, then jump upward.",
                        "sets" : 4,
                        "reps" : 10
                    },
                    {
                        "name" : "Jump Squats",
                        "description" : "Perform a squat and explode upward into a jump, then land softly and repeat.",
                        "sets" : 4,
                        "reps" : 12
                    },
                    {
                        "name" : "Mountain Climbers",
                        "description" : "In a plank position, alternate driving your knees toward your chest quickly.",
                        "sets" : 4,
                        "reps" : 20
                    }
                ]
            },

            # Core Workout
            {
                # Workout
                "name": "Core and Abs Focus",
                "description" : "Targets abdominal muscles and core stability for improved balance and strength",
                "goal" : "core-strength",
                "difficulty" : "beginner",
                "duration" : 20,
                # Exercise
                "exercises" : [
                    {
                        "name" : "Sit-ups",
                        "description" : "Lie on your back and lift your upper body towards your knees, then lower back down.",
                        "sets" : 3,
                        "reps" : 15
                    },
                    {
                        "name" : "Leg Raises",
                        "description" : "Lie flat and raise your legs upward while keeping them straight, then lower slowly.",
                        "sets" : 3,
                        "reps" : 12
                    },
                    {
                        "name" : "Russian Twists",
                        "description" : "Sit with your feet slightly elevated and rotate your torso side to side.",
                        "sets" : 3,
                        "reps" : 20
                    }
                ]
            },
        ]

        # Insert into DB
        for t in templates_data:
            template = WorkoutTemplate(
                name=t["name"],
                description=t["description"],
                goal=t["goal"],
                difficulty=t["difficulty"],
                duration=t["duration"],
                user_id=None
            )

            template.exercises = [
                TemplateExercise(
                    name=e["name"],
                    description=e["description"],
                    sets=e["sets"],
                    reps=e["reps"]
                )
                for e in t["exercises"]
            ]

            db.session.add(template)

        db.session.commit()
        print("Workout templates seeded successfully!")

if __name__ == "__main__":
    seed_data()