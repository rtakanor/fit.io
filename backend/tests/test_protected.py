import jwt  # to create tokens in test
from datetime import datetime, timedelta #for expiration time
from app import JWT_SECRET, JWT_ALG  # same alg than our app


def get_token(client, seeded_user):
    payload = {
        "sub": "test@example.com",
        "username": "testuser",
    }
             #created manual login token for testing protected route without going through login endpoint and having problems with limiter and stuff, so we create it manually here with the same secret and alg as the app to be valid
             
    import jwt
    from app import JWT_SECRET, JWT_ALG

    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)

def test_protected_no_token(client, seeded_user):
    # calls the protected route without token

    res = client.get("/api/protected")  # GET without headers

    assert res.status_code == 401  # should get blocked

def test_protected_valid_token(client, seeded_user):
    # gets valid token (login success)
    token = get_token(client, seeded_user)

    # calls protected route with token
    res = client.get(
        "/api/protected",
        headers={
            "Authorization": f"Bearer {token}"  # correct header like when i tested it manually in thunder client
        }
    )

    assert res.status_code == 200  # valid token


def test_protected_invalid_token(client, seeded_user):
    # gets valid token
    token = get_token(client, seeded_user)

    # we alterate it to simulate hack or whatever
    bad_token = token + "abc"

    # calls it
    res = client.get(
        "/api/protected",
        headers={
            "Authorization": f"Bearer {bad_token}"
        }
    )

    assert res.status_code == 401  # gives invalid token cuz we alterated it

def test_protected_expired_token(client, seeded_user):
    # we create a manual token to simulate it was expired 

    payload = {
        "sub": "test@example.com",                    
        "username": "testuser",                      
        "iat": datetime.utcnow(),                    
        "exp": datetime.utcnow() - timedelta(minutes=1),  
    }

    expired_token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)

    res = client.get(
        "/api/protected",
        headers={
            "Authorization": f"Bearer {expired_token}"
        }
    )

    assert res.status_code == 401  # expired, so denied