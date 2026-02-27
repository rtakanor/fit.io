import jwt  # to create tokens in test
from datetime import datetime, timedelta #for expiration time
from app import JWT_SECRET, JWT_ALG  # same alg than our app


def get_token(client):
    # login and returns token 
    res = client.post(
        "/api/login",
        json={
            "email": "test@example.com",
            "password": "Pass123!"
        }
    )

    return res.get_json()["token"]  # Extracts the token from the JSON


def test_protected_no_token(client, seeded_user):
    # calls the protected route without token

    res = client.get("/api/protected")  # GET without headers

    assert res.status_code == 401  # should get blocked
    

