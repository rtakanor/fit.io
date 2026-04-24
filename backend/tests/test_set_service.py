def get_token(client):
    res = client.post("/api/login", json={
        "email": "test@example.com",
        "password": "Pass123!"
    })
    print("STATUS:", res.status_code)
    print("JSON:", res.get_json())
    return res.get_json()["access_token"]


def test_create_set_valid_input(client, seeded_exercise):
    token = get_token(client)

    res = client.post(
        f"/api/sets/{seeded_exercise}",
        json={
            "reps": 10,
            "weight": 100
        },
        headers={"Authorization": f"Bearer {token}"}
    )

    assert res.status_code == 201


def test_create_set_missing_fields(client, seeded_exercise):
    token = get_token(client)

    res = client.post(
        f"/api/sets/{seeded_exercise}",
        json={
            "reps": None,
            "weight": None
        },
        headers={"Authorization": f"Bearer {token}"}
    )

    assert res.status_code == 400


def test_get_sets_for_exercise(client, seeded_exercise):
    token = get_token(client)

    res = client.get(
        f"/api/sets/{seeded_exercise}",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert res.status_code == 200