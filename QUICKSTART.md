# 🚀 QUICK START GUIDE

## Prerequisites
- Python 3.8+
- Node.js 16+

## Installation (First Time Only)

### 1. Backend Setup
```bash
cd /Users/prajwal/AI-COM
pip install -r requirements.txt
```

### 2. Frontend Setup
```bash
cd /Users/prajwal/AI-COM/frontend
npm install
```

## Running the Application

### Start Backend (Terminal 1)
```bash
cd /Users/prajwal/AI-COM
python app.py
```
✅ Backend runs on: **http://127.0.0.1:5001**

### Start Frontend (Terminal 2)
```bash
cd /Users/prajwal/AI-COM/frontend
npm start
```
✅ Frontend runs on: **http://localhost:5173**

## Access the Application

Open your browser and go to: **http://localhost:5173**

## Admin Access

1. Click **"Admin"** in the navigation
2. Login with:
   - Username: `admin`
   - Password: `admin123`

## Test the Features

### For Visitors:
1. **Home** - See company overview
2. **About** - Learn about mission, vision, team
3. **Services** - Browse services
4. **Projects** - View portfolio, use tag filters
5. **Blog** - Read posts, click "AI Summarize"
6. **Careers** - Browse jobs, click "Apply Now"
7. **Contact** - Submit form, see AI email response

### For Job Applicants:
1. Go to **Careers**
2. Click **Apply Now** on any job
3. Fill 3-step resume builder:
   - Personal Info (try AI skill suggestions!)
   - Experience & Education
   - Review & Submit
4. See AI-generated acknowledgment email

### For Admins:
1. Login (admin/admin123)
2. Explore 7 dashboard tabs:
   - **Analytics** - View metrics + AI insights
   - **Contacts** - See all submissions
   - **Applications** - Use resume filters!
   - **Projects** - Add a new project
   - **Blog** - Publish a post
   - **Testimonials** - Add testimonial
   - **Jobs** - Post a job

## Try the Resume Filter

1. Login as admin
2. Go to **Applications** tab
3. Set filters:
   - Min Job Fit Score: 70
   - Required Skills: "React, Python"
   - Min Experience: 2
4. See filtered candidates with AI analysis
5. Click "Re-analyze Resume" on any application

## Stopping the Servers

- Press `Ctrl+C` in each terminal to stop

## Data Storage

All data is saved in: `/Users/prajwal/AI-COM/data.json`

You can view/edit this file directly to see stored data.

## Troubleshooting

**Port 5000 already in use?**
- macOS AirPlay uses port 5000
- We use port 5001 instead (already configured)

**Backend not starting?**
```bash
pip install --upgrade Flask Flask-Cors
python app.py
```

**Frontend not starting?**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

**CORS errors?**
- Make sure backend is running on 5001
- Check `frontend/src/api.js` points to `http://127.0.0.1:5001/api`

## Next Steps

- Add real projects via Admin Dashboard
- Post blog articles
- Create job listings
- Test resume builder with different roles
- Explore AI features (all simulated)

## 📚 Documentation

- Full feature list: `FEATURES.md`
- API documentation: See `app.py` comments
- Frontend structure: Check `frontend/src/` directory

---

**🎉 You're all set! Enjoy exploring Mastersolis Infotech!**
