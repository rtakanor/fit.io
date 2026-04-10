from models import db
from datetime import datetime

class TokenBlacklist(db.Model): #creates a table to store blacklisted tokens, which will be used to invalidate refresh tokens when users log out or when we want to force them to log in again for security reasons
    __tablename__ = "token_blacklist"

    id = db.Column(db.Integer, primary_key=True) #primary key for the table
    token = db.Column(db.String(512), unique=True, nullable=False) #the actual token string that is blacklisted, we set it to be unique to prevent duplicates and not null to ensure we always have a token value
    blacklisted_at = db.Column(db.DateTime, default=datetime.utcnow) #timestamp for when the token was blacklisted, defaulting to the current time when the record is created
    expires_at = db.Column(db.DateTime, nullable=False) #timestamp for when the token would naturally expire, this is important for cleanup purposes to remove old blacklisted tokens that are no longer relevant after they would have expired anyway