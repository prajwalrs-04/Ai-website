from flask import Flask, jsonify, request, session
from flask_cors import CORS
import json
import os
from datetime import datetime
import secrets

app = Flask(__name__)
app.secret_key = secrets.token_hex(16)  # For session management
CORS(app, supports_credentials=True)

DATA_FILE = os.path.join(os.path.dirname(__file__), "data.json")

# Load existing submissions from file (if any)
def load_submissions():
    try:
        with open(DATA_FILE, "r") as f:
            return json.load(f)
    except Exception:
        return []

def save_submissions(submissions):
    try:
        with open(DATA_FILE, "w") as f:
            json.dump(submissions, f, indent=2)
    except Exception as e:
        print("Failed to save submissions:", e)

submissions = load_submissions()

# Company info (static)
company_info = {
    "name": "Mastersolis Infotech",
    "home": {
        "title": "Mastersolis Infotech",
        "tagline": "Building beautiful websites with a touch of AI (simulated).",
        "content": "We craft modern, responsive websites and web apps."
    },
    "about": {
        "heading": "About Mastersolis",
        "body": "Mastersolis Infotech is a small agency focused on fast MVPs for modern startups and businesses."
    },
    "services": [
        {"title": "Website Development", "desc": "React, Vite, static sites and SPA development."},
        {"title": "UX/UI Design", "desc": "Practical and usable designs that sell."},
        {"title": "Consulting", "desc": "Product and engineering guidance for early-stage companies."}
    ]
}


def generate_ai_text(prompt: str) -> str:
    # Fake AI stub: return a short static summary using the prompt
    if not prompt:
        return "(Simulated AI) Here's a short summary of your request."
    return f"(Simulated AI) Response for: '{prompt}' — We recommend focusing on clear headlines and a strong CTA."


@app.route("/api/info", methods=["GET"])
def api_info():
    return jsonify(company_info)


@app.route("/api/contact", methods=["POST"])
def api_contact():
    data = request.json or {}
    name = data.get("name")
    email = data.get("email")
    message = data.get("message")
    if not name or not email or not message:
        return jsonify({"ok": False, "error": "name, email and message are required"}), 400

    entry = {"id": len(submissions) + 1, "name": name, "email": email, "message": message}
    submissions.append(entry)
    save_submissions(submissions)

    # Simulated AI reply
    ai_reply = generate_ai_text(message)

    return jsonify({"ok": True, "entry": entry, "ai_reply": ai_reply})


@app.route("/api/submissions", methods=["GET"])
def api_submissions():
    # Admin endpoint (no auth for MVP)
    return jsonify({"submissions": submissions})


@app.route("/api/ai", methods=["GET"])
def api_ai():
    prompt = request.args.get("prompt", "")
    return jsonify({"response": generate_ai_text(prompt)})


if __name__ == "__main__":
    print("Starting Mastersolis backend on http://127.0.0.1:5001")
    app.run(debug=True, port=5001)
