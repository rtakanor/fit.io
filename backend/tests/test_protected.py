import jwt  # to create tokens in test
from datetime import datetime, timedelta #for expiration time
from app import JWT_SECRET, JWT_ALG  # same alg than our app


def get_token(client):
    # Hace login and returns token 
    res = client.post(
        "/api/login",
        json={
            "email": "test@example.com",
            "password": "Pass123!"
        }
    )

    return res.get_json()["token"]  # Extracts the token from the JSON


