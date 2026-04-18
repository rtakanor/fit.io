"""Integration test for meal photo flow: analyze -> confirm -> persisted meal."""


def _get_access_token(client):
    res = client.post(
        "/api/login",
        json={
            "email": "test@example.com",
            "password": "Pass123!",
        },
    )
    assert res.status_code == 200
    return res.get_json()["access_token"]


def test_meal_photo_flow_analyze_then_create(client, seeded_user, monkeypatch):
    """Covers API flow after image upload through final DB write."""

    def fake_analyze(_image_base64, _mime_type):
        # Mimics OpenAI response shape used by mapper.
        return {
            "choices": [
                {
                    "message": {
                        "content": (
                            '{"food_name":"Chicken Bowl","calories":540,"protein":41,'
                            '"carbs":52,"fats":18,"portion_description":"1 bowl",'
                            '"confidence":"high","unrecognized":false}'
                        )
                    }
                }
            ]
        }

    monkeypatch.setattr("routes.meals.analyze_meal_image", fake_analyze)
    monkeypatch.setattr("routes.meals.award_xp", lambda _user_id, _action: {"awarded": 10})
    monkeypatch.setattr(
        "routes.meals.FoodTrackingService.track_food_entry",
        lambda **_kwargs: None,
    )

    token = _get_access_token(client)
    auth_headers = {"Authorization": f"Bearer {token}"}

    analyze_res = client.post(
        "/api/meals/analyze-image",
        json={"image_base64": "ZmFrZS1pbWFnZQ==", "mime_type": "image/jpeg"},
        headers=auth_headers,
    )
    assert analyze_res.status_code == 200
    analyze_payload = analyze_res.get_json()
    assert analyze_payload["unrecognized"] is False
    assert analyze_payload["meal"]["food_name"] == "Chicken Bowl"

    confirm_res = client.post(
        "/api/meals/",
        json=analyze_payload["meal"],
        headers=auth_headers,
    )
    assert confirm_res.status_code == 201
    saved_payload = confirm_res.get_json()
    assert saved_payload["meal"]["food_name"] == "Chicken Bowl"
    assert float(saved_payload["meal"]["calories"]) == 540.0

    meals_res = client.get("/api/meals/", headers=auth_headers)
    assert meals_res.status_code == 200
    meals = meals_res.get_json()["meals"]
    assert len(meals) == 1
    assert meals[0]["food_name"] == "Chicken Bowl"
