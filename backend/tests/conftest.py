import os
import sys
import pytest
import bcrypt

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import app, limiter
from models import db            
from models.user import User 

@pytest.fixture() #setup
def client():
    test_db_path = os.path.join(os.path.dirname(__file__), "test_workouts.db")

    #activates the testing mode
    app.config["TESTING"] = True
    app.config["RATELIMIT_ENABLED"] = False
    limiter.disabled = True  # Disable rate limiting for tests

    #changes the db to a test db instead of the one used in app.py
    app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{test_db_path}"
    # in case of sqlalchemy warnings
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    with app.app_context():
        db.drop_all()    
        db.create_all() 

    with app.test_client() as client:
        yield client 

    # when test finished it cleans up
    with app.app_context():
        db.session.remove()  # Cleans up db used for test
        db.drop_all()        # deletes columns

#deletes the data base temp used 
    if os.path.exists(test_db_path):
        os.remove(test_db_path)


def create_user(email="test@example.com", username="testuser", password="Pass123!"):
    # Hashes the passwrod with bcrypt like with the real one of demo
    password_hash = bcrypt.hashpw(
        password.encode("utf-8"),  # Converts string to bytes
        bcrypt.gensalt()         
    ).decode("utf-8")              # makes hash a string to return to db

    # setting stuff to itself 
    user = User(username=username, email=email, password_hash=password_hash)

    # stores user in database
    db.session.add(user)   
    db.session.commit()    # inserts in db basically 

    return user  # Returns the user if needed for the test


@pytest.fixture()  
def seeded_user(client):
    with app.app_context():        
        return create_user()         # Creates and returns a test user
