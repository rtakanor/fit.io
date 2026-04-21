def test_register_ok(client):
    # Makes a POST to api/register for thunder client testing later
    res = client.post(
        "/api/register",  # Endpoint register used 
        json={            # JSON sent
            "username": "newuser",
            "email": "newuser@example.com",
            "password": "Secret123!"
        }
    )

    assert res.status_code == 201  # 201 if created successfully 

def test_login_ok(client, seeded_user):
    # creates user test before the actual test

    res = client.post(
        "/api/login",   # Endpoint of login this time
        json={          # JSON used
            "email": "test@example.com",
            "password": "Pass123!"
        }
    )
    assert res.status_code == 200          # Login correct = 200
    assert res.get_json().get("access_token")     # returns token (JWT)

def test_login_wrong_password(client, seeded_user):
    # we try login with incorrect pass

    res = client.post(
        "/api/login",
        json={
            "email": "test@example.com",
            "password": "wrong"  # Password incorrect
        }
    )

    assert res.status_code == 401  # Invalid credentials = 401

def test_login_missing_fields(client):
    # empty cases

    res = client.post(
        "/api/login",
        json={
            "email": "",
            "password": ""
        }
    )

    assert res.status_code == 400  # if empty inputs


def test_refresh_requires_token(client):
    res = client.post(
        "/api/refresh",
        json={}
    )

    assert res.status_code == 400
    assert res.get_json()["error"] == "Refresh token required"


def test_protected_requires_auth_header(client):
    res = client.get("/api/protected")

    assert res.status_code == 401
    assert res.get_json()["error"] == "missing or invalid auth header"



def test_logout_requires_auth_header(client):
    res = client.post(
        "/api/logout",
        json={}
    )

    assert res.status_code == 401
    assert res.get_json()["error"] == "missing or invalid auth header"


def test_refresh_invalid_token(client):
    res = client.post(
        "/api/refresh",
        json={"refresh_token": "fake-token"}
    )

    assert res.status_code == 401


def test_register_duplicate_email(client):
    payload = {
        "username": "user1",
        "email": "dup@example.com",
        "password": "Secret123!"
    }

    client.post("/api/register", json=payload)

    res = client.post("/api/register", json=payload)

    assert res.status_code == 409
    assert res.get_json()["error"] == "email already exists"


def test_register_duplicate_username(client):
    payload1 = {
        "username": "sameuser",
        "email": "one@example.com",
        "password": "Secret123!"
    }

    payload2 = {
        "username": "sameuser",
        "email": "two@example.com",
        "password": "Secret123!"
    }

    client.post("/api/register", json=payload1)
    res = client.post("/api/register", json=payload2)

    assert res.status_code == 409
    assert res.get_json()["error"] == "username already exists"


def test_register_requires_uppercase_letter(client):
    res = client.post(
        "/api/register",
        json={
            "username": "lowercaseuser",
            "email": "lower@example.com",
            "password": "password123"
        }
    )

    assert res.status_code == 400
    assert res.get_json()["error"] == "Password must contain at least one uppercase letter"

def test_register_missing_fields(client):
    res = client.post(
        "/api/register",
        json={
            "username": "",
            "email": "",
            "password": ""
        }
    )

    assert res.status_code == 400
    assert res.get_json()["error"] == "username, email, and password are required"


def test_login_non_existing_user(client):
    res = client.post(
        "/api/login",
        json={
            "email": "nouser@example.com",
            "password": "Pass123!"
        }
    )

    assert res.status_code == 401
    assert res.get_json()["error"] == "invalid credentials"