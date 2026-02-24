from functools import wraps
from flask import request, jsonify 
import jwt
from config import JWT_SECRET, JWT_ALG, JWT_EXPIRES_MIN

#A decorator to protect routes with a valid JWT token
def token_required(f):
    #This makes sure the wrapper accepts any parameters
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None

        #Checks for authorized header from client, if not token is none.
        if "Authorization" in request.headers:
            auth_header = request.headers["Authorization"]
            token = auth_header.split(" ")[1] if " " in auth_header else auth_header
        
        if not token:
            return jsonify({"error": "Token is missing"}), 401
        
        #Uses secret and algorithm with the PyJWT to decode
        try:
            data = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
            #temporary, change current_user_email to user.id (or whatever names you use) when users are connected to DB
            current_user_email = data["sub"]
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401
        
        return f(current_user_email, *args, **kwargs)
    
    return decorated
