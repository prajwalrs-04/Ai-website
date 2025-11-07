# ✅ POST Request Fix Applied

## What Was Fixed

**Problem**: Admin POST requests (adding projects, blog posts, jobs, testimonials) were failing.

**Root Cause**: The frontend wasn't sending session cookies with requests, so the backend couldn't verify admin authentication.

**Solution**: Added `withCredentials: true` to axios configuration in `frontend/src/api.js`

```javascript
const api = axios.create({
  baseURL: 'http://127.0.0.1:5001/api',
  timeout: 5000,
  withCredentials: true,  // ← This was missing!
})
```

---

## Database: JSON File Storage

**Location**: `/Users/prajwal/AI-COM/data.json`

**Type**: Simple JSON file (no database needed for MVP)

**What's Stored**:
- ✅ Contacts (from contact form submissions)
- ✅ Projects (portfolio items)
- ✅ Blog Posts
- ✅ Testimonials
- ✅ Jobs (career listings)
- ✅ Applications (resume submissions)
- ✅ Analytics (visitor stats)

**How It Works**:
1. Backend reads from `data.json` on startup
2. Data is stored in memory during runtime
3. Each POST request saves changes back to `data.json`
4. File persists between server restarts

---

## How to Test Admin POST Requests

### 1. Access Admin Panel
- Go to: **http://localhost:5173**
- Click **Admin** in navigation
- Login: `admin` / `admin123`

### 2. Test Each POST Feature

#### Add a Project
1. Click **Projects** tab
2. Fill in:
   - Title: "Mobile App Development"
   - Description: "Created a React Native app"
   - Tags: "React Native, Mobile, iOS, Android"
3. Click **Add Project**
4. ✅ Should see success alert
5. Check `data.json` - new project should be there

#### Add a Blog Post
1. Click **Blog** tab
2. Fill in:
   - Title: "10 Web Dev Tips"
   - Content: "Here are some great tips..."
   - Author: "Admin"
3. Click **Add Post**
4. ✅ Should see success alert

#### Add a Testimonial
1. Click **Testimonials** tab
2. Fill in:
   - Client Name: "John Doe"
   - Company: "TechCorp"
   - Text: "Great work!"
   - Rating: 5
3. Click **Add Testimonial**
4. ✅ Should see success alert

#### Add a Job
1. Click **Jobs** tab
2. Fill in:
   - Title: "Frontend Developer"
   - Description: "Looking for React expert"
   - Requirements: (one per line)
     ```
     5+ years React
     TypeScript
     CSS/Tailwind
     ```
   - Location: "Remote"
   - Type: "Full-time"
3. Click **Add Job**
4. ✅ Should see success alert

---

## Troubleshooting

### If POST Still Fails

1. **Check Browser Console** (F12):
   - Look for CORS errors
   - Look for 401 Unauthorized errors
   - Check network tab for failed requests

2. **Verify Session Cookie**:
   - After login, check Application → Cookies in browser dev tools
   - Should see a session cookie from `127.0.0.1`

3. **Check Backend Logs**:
   - Look at terminal running `python app.py`
   - Should see POST requests logged

4. **Verify data.json Permissions**:
   ```bash
   ls -la /Users/prajwal/AI-COM/data.json
   ```
   Should be writable by your user

### Common Issues

❌ **"Unauthorized" error**: You're not logged in or session expired
   - Solution: Log out and log in again

❌ **No response**: Backend not running
   - Solution: `cd /Users/prajwal/AI-COM && python app.py`

❌ **CORS error**: Browser blocking cross-origin requests
   - Solution: Already fixed with `withCredentials: true`

❌ **Changes not persisting**: Backend can't write to `data.json`
   - Solution: Check file permissions

---

## View Your Data

**Direct file access**:
```bash
cat /Users/prajwal/AI-COM/data.json
```

**Pretty print**:
```bash
cat /Users/prajwal/AI-COM/data.json | python -m json.tool
```

**Backend API**:
- Projects: http://127.0.0.1:5001/api/projects
- Blog: http://127.0.0.1:5001/api/blog
- Jobs: http://127.0.0.1:5001/api/jobs
- Testimonials: http://127.0.0.1:5001/api/testimonials

---

## Servers Running

✅ **Backend**: http://127.0.0.1:5001
✅ **Frontend**: http://localhost:5173

Both servers are currently running and ready to test!
