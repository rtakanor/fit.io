from unittest.mock import patch
import json

def _make_valid_plan():
    meal = {
        "name": "Oatmeal",
        "meal_type": "breakfast",
        "calories": 300,
        "protein": 10,
        "carbs": 50,
        "fats": 5,
        "ingredients": [{"name": "Oats", "quantity": 100, "unit": "g"}]
    }
    day = {"day": "Monday", "meals": [meal, meal, meal, meal]}
    return {"days": [day] * 7}

def _openai_response(plan):
    return {
        "choices": [{
            "message": {
                "content": json.dumps(plan)
            }
        }]
    }

def _get_token(client):
    client.post("/api/register", json={
        "username": "testuser",
        "email": "test@example.com",
        "password": "Pass123!"
    })
    res = client.post("/api/login", json={
        "email": "test@example.com",
        "password": "Pass123!"
    })
    return res.get_json()["access_token"]

def test_generate_requires_auth(client):
    res = client.post("/api/meal-plan/generate", json={})
    assert res.status_code == 401

def test_generate_returns_201_with_valid_structure(client):
    token = _get_token(client)

    with patch("services.meal_plan_service._get_api_key", return_value="fake-key"), \
         patch("services.meal_plan_service._call_openai") as mock_ai:
        mock_ai.return_value = _openai_response(_make_valid_plan())
        res = client.post(
            "/api/meal-plan/generate",
            json={"preferences": "vegetarian"},
            headers={"Authorization": f"Bearer {token}"}
        )

    assert res.status_code == 201
    data = res.get_json()
    assert "id" in data
    assert "plan" in data
    assert "days" in data["plan"]
    assert len(data["plan"]["days"]) == 7

def test_generate_returns_500_on_ai_failure(client):
    token = _get_token(client)

    with patch("services.meal_plan_service._get_api_key", return_value="fake-key"), \
         patch("services.meal_plan_service._call_openai") as mock_ai:
        mock_ai.side_effect = RuntimeError("OpenAI request failed after retries")
        res = client.post(
            "/api/meal-plan/generate",
            json={},
            headers={"Authorization": f"Bearer {token}"}
        )

    assert res.status_code == 500
    assert "error" in res.get_json()
