# POST Request Fix - Summary of Changes

## Problem
POST requests from the admin dashboard were failing due to session/cookie issues with CORS.

## Changes Made

### 1. `/Users/prajwal/AI-COM/frontend/src/api.js`
**Added `withCredentials: true` to axios configuration**

```javascript
const api = axios.create({
  baseURL: 'http://127.0.0.1:5001/api',
  timeout: 5000,
  withCredentials: true,  // ← ADDED THIS
})
```

**Why**: This allows cookies (session) to be sent with cross-origin requests.

---

### 2. `/Users/prajwal/AI-COM/app.py`
**Fixed Flask session configuration**

Changed from:
```python
app.config['SESSION_COOKIE_SAMESITE'] = 'None'
app.config['SESSION_COOKIE_SECURE'] = False
```

To:
```python
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'  # Changed for local development
app.config['SESSION_COOKIE_HTTPONLY'] = True
```

**Why**: 
- `SameSite=None` requires `Secure=True` (HTTPS), which we don't have in local development
- `SameSite=Lax` works with HTTP and still allows our use case

**Added debug logging to login endpoint**:
```python
print(f"Login attempt - Username: {username}, Password received: {bool(password)}")
print(f"Expected - Username: {ADMIN_USERNAME}, Password: {ADMIN_PASSWORD}")
```

---

### 3. `/Users/prajwal/AI-COM/frontend/src/pages/AdminDashboard.jsx`
**Improved error handling for all POST operations**

Before:
```javascript
.catch(err => alert('Error: ' + err.message))
```

After:
```javascript
.catch(err => {
  console.error('Error adding project:', err)
  const errorMsg = err.response?.data?.error || err.message || 'Unknown error'
  alert('Error adding project: ' + errorMsg)
})
```

**Applied to**: `addProject`, `addBlog`, `addTestimonial`, `addJob`

**Why**: Now you can see the actual error message from the backend instead of generic errors.

---

## How to Test

### Start Both Servers:

**Terminal 1 - Backend:**
```bash
cd /Users/prajwal/AI-COM
python app.py
```

**Terminal 2 - Frontend:**
```bash
cd /Users/prajwal/AI-COM/frontend
npm start
```

### Test in Browser:

1. Open http://localhost:5173
2. Click **Admin** in navigation
3. Login with: `admin` / `admin123`
4. Try adding content:
   - **Projects tab**: Add a new project
   - **Blog tab**: Add a blog post
   - **Jobs tab**: Add a job listing
   - **Testimonials tab**: Add a testimonial

### Test via Command Line:

Run the test script:
```bash
cd /Users/prajwal/AI-COM
./test_post.sh
```

Or manually:
```bash
# 1. Login
curl -X POST http://127.0.0.1:5001/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  -c /tmp/cookie.txt

# 2. Add Project (must use the cookie from login)
curl -X POST http://127.0.0.1:5001/api/projects \
  -H "Content-Type: application/json" \
  -d '{"title":"New Project","description":"Test","tags":["React","Node"]}' \
  -b /tmp/cookie.txt

# 3. Verify
curl http://127.0.0.1:5001/api/projects
```

---

## What Was Wrong

1. **Missing `withCredentials`**: Frontend wasn't sending cookies with requests
2. **Wrong SameSite policy**: `None` requires HTTPS, but we're using HTTP locally
3. **Poor error messages**: Couldn't see what was actually failing

---

## What's Fixed Now

✅ Session cookies are sent with every request  
✅ Cookie policy works with HTTP (local development)  
✅ Detailed error messages show exact problem  
✅ Debug logging in backend shows login attempts  

All POST requests should now work in the admin dashboard!
