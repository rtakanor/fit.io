const ACTIVITY_MULTIPLIERS = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
}

const GOAL_ADJUSTMENTS = {
    lose: -400,
    maintain: 0,
    gain: 200
}

const MACRO_SPLITS = {
    lose:     { carbs: 0.50 },
    maintain: { carbs: 0.55 },
    gain:     { carbs: 0.60 }
}

// Minimum fat intake 
const MIN_FAT_PER_KG = 0.6

function getProteinPerKg(goal) {
    switch (goal) {
        case 'lose': return 1.6
        case 'gain': return 1.8
        case 'maintain':
        default: return 1.4
    }
}

export function calculateMacros(
    height,
    weight,
    age,
    sex,
    activityLevel,
    goal = 'maintain'
) {
    // Mifflin-St Jeor BMR
    const bmr = sex === 'male'
        ? (10 * weight) + (6.25 * height) - (5 * age) + 5
        : (10 * weight) + (6.25 * height) - (5 * age) - 161

    const activityMultiplier = ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.2
    const tdee = bmr * activityMultiplier

    const calorieAdjustment = GOAL_ADJUSTMENTS[goal] ?? 0
    const calories = Math.round(tdee + calorieAdjustment)

    // Protein
    const proteinPerKg = getProteinPerKg(goal)
    const protein = Math.round(weight * proteinPerKg)
    const proteinCalories = protein * 4

    // Prevent negative calories after protein
    const remainingCalories = Math.max(0, calories - proteinCalories)

    const split = MACRO_SPLITS[goal] ?? MACRO_SPLITS.maintain

    const minFats = Math.round(weight * MIN_FAT_PER_KG)
    const minFatCalories = minFats * 9

    let carbs = 0
    let fats = 0

    // Not enough calories to even hit minimum fat
    if (minFatCalories > remainingCalories) {
        fats = Math.floor(remainingCalories / 9)
        carbs = 0
    } else {
        // Normal allocation
        let carbCalories = remainingCalories * split.carbs
        carbs = Math.round(carbCalories / 4)
        fats = Math.round((remainingCalories - carbCalories) / 9)

        // Enforce minimum fat
        if (fats < minFats) {
            fats = minFats
            const fatCalories = fats * 9
            carbs = Math.max(
                0,
                Math.round((remainingCalories - fatCalories) / 4)
            )
        }
    }

    return {
        calories,
        protein,
        carbs,
        fats
    }
}
