from flask import Flask, jsonify , request
from flask_cors import CORS # This is the "Key" to the door
import bcrypt
import jwt
from datetime import datetime, timedelta 



app = Flask(__name__)
CORS(app) # This allows React (on port 5173) to talk to Flask (on port 5000)
users = []
JWT_SECRET= "change-this-in-production"
JWT_ALG= "HS256" #algorithm being used, expires token in 60 minutes and changes the pass in production basically
JWT_EXPIRES_MIN= 60




@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        "status": "online",
        "message": "Fit.io Backend is running!",
        "user": "Knowledge Neupane"
    })


@app.route('/api/register', methods=['POST']) #method used in thunder client i tested earlier :)
def register():
    data = request.get_json() or {}

    username = (data.get("username") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    # Validate fields if they exist
    if not username or not email or not password:
        return jsonify({"error": "username, email, and password are required"}), 400

    # Check duplicates if any 
    for u in users:
        if u["email"] == email:
            return jsonify({"error": "email already exists"}), 409
        if u["username"] == username:
            return jsonify({"error": "username already exists"}), 409

    # Hash password
    password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8") #converts pass into hash ex 1234 = 12$#234"# etc

    # Store user
    users.append({
        "username": username,
        "email": email,
        "password_hash": password_hash
    })

    return jsonify({"message": "User registered successfully"}), 201


if __name__ == '__main__':
    app.run(debug=True, port=5000)