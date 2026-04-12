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