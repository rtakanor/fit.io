from flask import Flask, jsonify
from flask_cors import CORS  # This is the "Key" to the door

from models import db

app = Flask(__name__)
CORS(app)  # This allows React (on port 5173) to talk to Flask (on port 5000)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///meals.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db.init_app(app)


@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        "status": "online",
        "message": "Fit.io Backend is running!",
        "user": "Knowledge Neupane"
    })

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)