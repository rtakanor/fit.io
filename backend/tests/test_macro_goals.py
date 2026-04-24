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

def test_save_goals_valid_input(client):
    token = _get_token(client)
    res = client.put(
        "/api/macros/goals",
        json={"calories": 1800, "protein": 120, "carbs": 180, "fats": 55},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert res.status_code == 200
    data = res.get_json()
    assert data["calories"] == 1800
    assert data["protein"] == 120
    assert data["carbs"] == 180
    assert data["fats"] == 55

def test_save_goals_returns_all_four_fields(client):
    token = _get_token(client)
    res = client.put(
        "/api/macros/goals",
        json={"calories": 2200, "protein": 160, "carbs": 220, "fats": 70},
        headers={"Authorization": f"Bearer {token}"}
    )
    data = res.get_json()
    assert "calories" in data
    assert "protein" in data
    assert "carbs" in data
    assert "fats" in data

def test_save_goals_requires_auth(client):
    res = client.put(
        "/api/macros/goals",
        json={"calories": 1800, "protein": 120, "carbs": 180, "fats": 55}
    )
    assert res.status_code == 401

def test_save_goals_partial_update_keeps_existing(client):
    token = _get_token(client)
    client.put(
        "/api/macros/goals",
        json={"calories": 2000, "protein": 150, "carbs": 200, "fats": 65},
        headers={"Authorization": f"Bearer {token}"}
    )
    res = client.put(
        "/api/macros/goals",
        json={"calories": 1600},
        headers={"Authorization": f"Bearer {token}"}
    )
    data = res.get_json()
    assert data["calories"] == 1600
    assert data["protein"] == 150
    assert data["carbs"] == 200
    assert data["fats"] == 65
