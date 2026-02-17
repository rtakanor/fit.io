from flask import Flask, jsonify , request
from flask_cors import CORS # This is the "Key" to the door

app = Flask(__name__)
CORS(app) # This allows React (on port 5173) to talk to Flask (on port 5000)

@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        "status": "online",
        "message": "Fit.io Backend is running!",
        "user": "Knowledge Neupane"
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)