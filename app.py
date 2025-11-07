from flask import Flask, jsonify, request, session
from flask_cors import CORS
import json
import os
from datetime import datetime
import secrets
import re

app = Flask(__name__)
app.secret_key = secrets.token_hex(16)
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'  # Changed from 'None' to 'Lax' for local development
app.config['SESSION_COOKIE_HTTPONLY'] = True
CORS(app, supports_credentials=True, origins=["http://localhost:5173", "http://127.0.0.1:5173"])

DATA_FILE = os.path.join(os.path.dirname(__file__), "data.json")

# Admin credentials (simple - in production use proper auth)
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin123"
# Simple token store to support header-based admin auth (avoids cookie/SameSite issues)
ADMIN_TOKENS = set()

# Load/save data
def load_data():
    try:
        with open(DATA_FILE, "r") as f:
            return json.load(f)
    except Exception:
        return {
            "contacts": [],
            "projects": [],
            "blog_posts": [],
            "testimonials": [],
            "jobs": [],
            "applications": [],
            "analytics": {"visits": 0, "contact_submissions": 0, "job_applications": 0}
        }

def save_data(data):
    try:
        with open(DATA_FILE, "w") as f:
            json.dump(data, f, indent=2)
    except Exception as e:
        print("Failed to save data:", e)

data = load_data()

# Company info
company_info = {
    "name": "Mastersolis Infotech",
    "home": {
        "title": "Mastersolis Infotech",
        "tagline": "Building beautiful websites with a touch of AI.",
        "content": "We craft modern, responsive websites and web apps for startups and enterprises.",
        "hero_text": "Transform Your Digital Presence with AI-Powered Solutions"
    },
    "about": {
        "heading": "About Mastersolis",
        "mission": "To deliver cutting-edge web solutions that empower businesses to thrive in the digital age.",
        "vision": "Become the leading provider of AI-integrated web development services globally.",
        "values": ["Innovation", "Quality", "Customer Success", "Integrity"],
        "body": "Mastersolis Infotech is a technology company specializing in AI-powered web development, helping businesses build modern digital experiences.",
        "team": [
            {"name": "John Doe", "role": "CEO & Founder", "bio": "Visionary leader with 15+ years in tech"},
            {"name": "Jane Smith", "role": "CTO", "bio": "AI and ML expert driving technical innovation"}
        ]
    },
    "services": [
        {"id": 1, "title": "Website Development", "desc": "React, Vite, and modern SPA development with AI integration."},
        {"id": 2, "title": "AI Solutions", "desc": "Intelligent chatbots, automation, and ML-powered features."},
        {"id": 3, "title": "UX/UI Design", "desc": "User-centric designs that convert visitors to customers."},
        {"id": 4, "title": "Consulting", "desc": "Strategic guidance for digital transformation and product development."}
    ]
}

# AI Helper Functions
def generate_ai_text(prompt, context="general"):
    """Simulated AI text generation"""
    if context == "email_response":
        return f"Dear User,\n\nThank you for reaching out to Mastersolis Infotech. We have received your message regarding '{prompt[:50]}...' and will get back to you within 24 hours.\n\nBest regards,\nMastersolis Team"
    elif context == "job_acknowledgment":
        return f"Dear Candidate,\n\nThank you for applying to Mastersolis Infotech for the position: {prompt}. We have received your application and our team will review it shortly. We'll contact you if your profile matches our requirements.\n\nBest wishes,\nHR Team, Mastersolis"
    elif context == "blog_summary":
        return f"[AI Summary] This article discusses {prompt[:100]}... Key takeaways include modern web practices and AI integration strategies."
    elif context == "testimonial":
        return f"Working with Mastersolis was transformative. Their expertise in {prompt} helped us achieve our goals faster than expected. Highly recommended!"
    elif context == "analytics":
        return f"[AI Insight] Based on current data: {prompt}. Recommendation: Focus on increasing engagement through targeted content."
    elif context == "resume_analysis":
        return {
            "skills_extracted": ["JavaScript", "React", "Python", "AI/ML"],
            "experience_years": 3,
            "education": "Bachelor's in Computer Science",
            "job_fit_score": 85,
            "suggestions": ["Add more project details", "Highlight leadership experience"]
        }
    else:
        return f"[Simulated AI] {prompt} — We recommend focusing on clear value propositions and modern tech stacks."

# Auth endpoints
@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    data = request.json or {}
    username = data.get("username")
    password = data.get("password")
    
    # Debug: show raw values (repr) to detect whitespace or formatting issues
    print(f"Login attempt - Username(repr): {repr(username)}, Password(repr): {repr(password)}")
    print(f"Expected - Username(repr): {repr(ADMIN_USERNAME)}, Password(repr): {repr(ADMIN_PASSWORD)}")
    
    if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
        # Create a short-lived admin token and return it to the client so the client
        # can include it in subsequent requests via the X-Admin-Token header. This
        # avoids relying on cookies/SameSite during local development.
        token = secrets.token_hex(16)
        ADMIN_TOKENS.add(token)
        session["admin"] = True
        print("Login successful! token=", token)
        return jsonify({"ok": True, "message": "Login successful", "token": token})

    print("Login failed - credentials don't match")
    return jsonify({"ok": False, "error": "Invalid credentials"}), 401


def is_admin_authorized(req=None):
    """Return True if the request is authorized as admin.

    Checks session (for cookie-based auth) OR the X-Admin-Token header (for token-based).
    """
    # prefer explicit request param
    check_req = req or request
    # check session
    if session.get("admin"):
        return True
    # check header token
    header_token = check_req.headers.get("X-Admin-Token")
    if header_token and header_token in ADMIN_TOKENS:
        return True
    return False

@app.route("/api/admin/logout", methods=["POST"])
def admin_logout():
    # Remove session flag
    session.pop("admin", None)
    # Also remove token if provided via header
    header_token = request.headers.get("X-Admin-Token")
    if header_token and header_token in ADMIN_TOKENS:
        ADMIN_TOKENS.discard(header_token)
    return jsonify({"ok": True})

@app.route("/api/admin/check", methods=["GET"])
def admin_check():
    return jsonify({"authenticated": session.get("admin", False)})

# Public endpoints
@app.route("/api/info", methods=["GET"])
def api_info():
    data["analytics"]["visits"] += 1
    save_data(data)
    return jsonify(company_info)

@app.route("/api/contact", methods=["POST"])
def api_contact():
    req_data = request.json or {}
    name = req_data.get("name")
    email = req_data.get("email")
    message = req_data.get("message")
    
    if not name or not email or not message:
        return jsonify({"ok": False, "error": "All fields required"}), 400
    
    entry = {
        "id": len(data["contacts"]) + 1,
        "name": name,
        "email": email,
        "message": message,
        "date": datetime.now().isoformat()
    }
    data["contacts"].append(entry)
    data["analytics"]["contact_submissions"] += 1
    save_data(data)
    
    ai_reply = generate_ai_text(message, "email_response")
    return jsonify({"ok": True, "entry": entry, "ai_reply": ai_reply})

# Projects
@app.route("/api/projects", methods=["GET"])
def get_projects():
    return jsonify({"projects": data.get("projects", [])})

@app.route("/api/projects", methods=["POST"])
def add_project():
    if not is_admin_authorized():
        return jsonify({"error": "Unauthorized"}), 401
    
    req_data = request.json or {}
    project = {
        "id": len(data["projects"]) + 1,
        "title": req_data.get("title"),
        "description": req_data.get("description"),
        "tags": req_data.get("tags", []),
        "image_url": req_data.get("image_url", ""),
        "date": datetime.now().isoformat()
    }
    data["projects"].append(project)
    save_data(data)
    return jsonify({"ok": True, "project": project})

# Blog
@app.route("/api/blog", methods=["GET"])
def get_blog_posts():
    return jsonify({"posts": data.get("blog_posts", [])})

@app.route("/api/blog", methods=["POST"])
def add_blog_post():
    if not is_admin_authorized():
        return jsonify({"error": "Unauthorized"}), 401
    
    req_data = request.json or {}
    content = req_data.get("content", "")
    
    post = {
        "id": len(data["blog_posts"]) + 1,
        "title": req_data.get("title"),
        "content": content,
        "summary": generate_ai_text(content[:200], "blog_summary"),
        "author": req_data.get("author", "Admin"),
        "date": datetime.now().isoformat()
    }
    data["blog_posts"].append(post)
    save_data(data)
    return jsonify({"ok": True, "post": post})

@app.route("/api/blog/<int:post_id>/summarize", methods=["GET"])
def summarize_blog(post_id):
    posts = [p for p in data.get("blog_posts", []) if p["id"] == post_id]
    if not posts:
        return jsonify({"error": "Post not found"}), 404
    
    summary = generate_ai_text(posts[0]["content"][:300], "blog_summary")
    return jsonify({"summary": summary})

# Testimonials
@app.route("/api/testimonials", methods=["GET"])
def get_testimonials():
    return jsonify({"testimonials": data.get("testimonials", [])})

@app.route("/api/testimonials", methods=["POST"])
def add_testimonial():
    if not is_admin_authorized():
        return jsonify({"error": "Unauthorized"}), 401
    
    req_data = request.json or {}
    testimonial = {
        "id": len(data["testimonials"]) + 1,
        "client_name": req_data.get("client_name"),
        "company": req_data.get("company"),
        "text": req_data.get("text") or generate_ai_text(req_data.get("service", "web development"), "testimonial"),
        "rating": req_data.get("rating", 5),
        "date": datetime.now().isoformat()
    }
    data["testimonials"].append(testimonial)
    save_data(data)
    return jsonify({"ok": True, "testimonial": testimonial})

# Jobs/Careers
@app.route("/api/jobs", methods=["GET"])
def get_jobs():
    return jsonify({"jobs": data.get("jobs", [])})

@app.route("/api/jobs", methods=["POST"])
def add_job():
    if not is_admin_authorized():
        return jsonify({"error": "Unauthorized"}), 401
    
    req_data = request.json or {}
    job = {
        "id": len(data["jobs"]) + 1,
        "title": req_data.get("title"),
        "description": req_data.get("description"),
        "requirements": req_data.get("requirements", []),
        "location": req_data.get("location", "Remote"),
        "type": req_data.get("type", "Full-time"),
        "posted_date": datetime.now().isoformat(),
        "status": "open"
    }
    data["jobs"].append(job)
    save_data(data)
    return jsonify({"ok": True, "job": job})

# Job Applications
@app.route("/api/jobs/<int:job_id>/apply", methods=["POST"])
def apply_for_job(job_id):
    req_data = request.json or {}
    
    jobs = [j for j in data.get("jobs", []) if j["id"] == job_id]
    if not jobs:
        return jsonify({"error": "Job not found"}), 404
    
    application = {
        "id": len(data["applications"]) + 1,
        "job_id": job_id,
        "job_title": jobs[0]["title"],
        "name": req_data.get("name"),
        "email": req_data.get("email"),
        "phone": req_data.get("phone"),
        "resume_data": req_data.get("resume_data", {}),
        "cover_letter": req_data.get("cover_letter", ""),
        "date": datetime.now().isoformat(),
        "status": "pending"
    }
    
    # AI analysis
    if application["resume_data"]:
        application["ai_analysis"] = generate_ai_text("", "resume_analysis")
    
    data["applications"].append(application)
    data["analytics"]["job_applications"] += 1
    save_data(data)
    
    ai_email = generate_ai_text(jobs[0]["title"], "job_acknowledgment")
    return jsonify({"ok": True, "application": application, "ai_email": ai_email})

@app.route("/api/applications", methods=["GET"])
def get_applications():
    if not is_admin_authorized():
        return jsonify({"error": "Unauthorized"}), 401
    
    # Optional filtering
    job_id = request.args.get("job_id", type=int)
    status = request.args.get("status")
    
    apps = data.get("applications", [])
    if job_id:
        apps = [a for a in apps if a["job_id"] == job_id]
    if status:
        apps = [a for a in apps if a.get("status") == status]
    
    return jsonify({"applications": apps})

@app.route("/api/applications/<int:app_id>/analyze", methods=["GET"])
def analyze_application(app_id):
    if not is_admin_authorized():
        return jsonify({"error": "Unauthorized"}), 401
    
    apps = [a for a in data.get("applications", []) if a["id"] == app_id]
    if not apps:
        return jsonify({"error": "Application not found"}), 404
    
    analysis = generate_ai_text("", "resume_analysis")
    return jsonify({"analysis": analysis})

# Resume Builder Helper
@app.route("/api/resume/suggest-skills", methods=["POST"])
def suggest_skills():
    req_data = request.json or {}
    role = req_data.get("role", "Developer")
    
    skills_map = {
        "developer": ["JavaScript", "React", "Python", "Node.js", "Git", "REST APIs"],
        "designer": ["Figma", "Adobe XD", "Sketch", "UI/UX", "Prototyping", "CSS"],
        "data": ["Python", "SQL", "Machine Learning", "Data Analysis", "Pandas", "TensorFlow"],
        "marketing": ["SEO", "Content Marketing", "Google Analytics", "Social Media", "Email Marketing"]
    }
    
    for key in skills_map:
        if key in role.lower():
            return jsonify({"skills": skills_map[key]})
    
    return jsonify({"skills": skills_map["developer"]})

# Analytics
@app.route("/api/analytics", methods=["GET"])
def get_analytics():
    if not is_admin_authorized():
        return jsonify({"error": "Unauthorized"}), 401
    
    analytics = data.get("analytics", {})
    ai_summary = generate_ai_text(
        f"Visits: {analytics.get('visits', 0)}, Contacts: {analytics.get('contact_submissions', 0)}, Applications: {analytics.get('job_applications', 0)}",
        "analytics"
    )
    
    return jsonify({
        "analytics": analytics,
        "ai_summary": ai_summary,
        "total_projects": len(data.get("projects", [])),
        "total_blog_posts": len(data.get("blog_posts", [])),
        "total_jobs": len(data.get("jobs", []))
    })

# Admin content management
@app.route("/api/admin/contacts", methods=["GET"])
def admin_contacts():
    if not is_admin_authorized():
        return jsonify({"error": "Unauthorized"}), 401
    return jsonify({"contacts": data.get("contacts", [])})

if __name__ == "__main__":
    print("Starting Mastersolis backend on http://127.0.0.1:5001")
    print(f"Admin credentials: {ADMIN_USERNAME} / {ADMIN_PASSWORD}")
    app.run(debug=True, port=5001)
