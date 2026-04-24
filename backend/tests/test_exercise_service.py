def get_token(client):
    res = client.post("/api/login", json={
        "email": "test@example.com",
        "password": "Pass123!"
    })
    print("STATUS:", res.status_code)
    print("JSON:", res.get_json())
    return res.get_json()["access_token"]


def test_create_exercise_success(client, seeded_workout):
    token = get_token(client)

    res = client.post(
        f"/api/exercises/{seeded_workout}",
        json={
            "name": "Bench Press",
            "tags": "chest"
        },
        headers={"Authorization": f"Bearer {token}"}
    )

    assert res.status_code == 201


def test_create_exercise_missing_name(client, seeded_workout):
    token = get_token(client)

    res = client.post(
        f"/api/exercises/{seeded_workout}",
        json={
            "name": "",
            "tags": "chest"
        },
        headers={"Authorization": f"Bearer {token}"}
    )

    assert res.status_code == 400


def test_get_exercises_for_workout(client, seeded_workout):
    token = get_token(client)

    res = client.get(
        f"/api/exercises/{seeded_workout}",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert res.status_code == 200