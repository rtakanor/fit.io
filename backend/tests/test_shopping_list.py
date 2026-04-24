from services.meal_plan_service import aggregate_shopping_list

def _ingredient(name, quantity, unit):
    return {"name": name, "quantity": quantity, "unit": unit}

def _meal(ingredients):
    return {
        "name": "Test Meal",
        "meal_type": "lunch",
        "calories": 400,
        "protein": 30,
        "carbs": 40,
        "fats": 10,
        "ingredients": ingredients
    }

def _plan(ingredients_per_meal):
    return {
        "days": [{
            "day": "Monday",
            "meals": [_meal(ingredients_per_meal)]
        }]
    }

def test_empty_plan_returns_empty_list():
    result = aggregate_shopping_list({"days": []})
    assert result == []

def test_result_items_have_correct_structure():
    plan = _plan([_ingredient("Oats", 80, "g")])
    item = aggregate_shopping_list(plan)[0]
    assert "name" in item
    assert "quantity" in item
    assert "unit" in item

def test_sums_duplicate_ingredients_same_unit():
    plan = {
        "days": [{
            "day": "Monday",
            "meals": [
                _meal([_ingredient("Brown Rice", 100, "g")]),
                _meal([_ingredient("Brown Rice", 150, "g")])
            ]
        }]
    }
    result = aggregate_shopping_list(plan)
    rice = next(i for i in result if i["name"].lower() == "brown rice")
    assert rice["quantity"] == 250

def test_different_units_kept_as_separate_entries():
    plan = _plan([
        _ingredient("Rice", 100, "g"),
        _ingredient("Rice", 1, "cup")
    ])
    result = aggregate_shopping_list(plan)
    rice_items = [i for i in result if i["name"].lower() == "rice"]
    assert len(rice_items) == 2

def test_proteins_converted_to_lbs():
    # 350g chicken = ~12.3 oz = ~0.77 lbs → rounded to 0.75 lb
    plan = _plan([_ingredient("Chicken Breast", 350, "g")])
    result = aggregate_shopping_list(plan)
    chicken = next(i for i in result if "chicken" in i["name"].lower())
    assert chicken["unit"] == "lb"

def test_gram_measured_tomatoes_not_treated_as_whole():
    # Bug guard: 150g cherry tomatoes should stay as grams, not 150 whole tomatoes
    plan = _plan([_ingredient("Cherry Tomatoes", 150, "g")])
    result = aggregate_shopping_list(plan)
    tomatoes = next(i for i in result if "tomato" in i["name"].lower())
    assert tomatoes["unit"] == "g"
    assert tomatoes["quantity"] == 150
