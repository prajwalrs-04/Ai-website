#!/bin/bash

echo "=== Testing Admin POST Requests ==="
echo ""

# Test 1: Login
echo "1. Testing Login..."
LOGIN_RESPONSE=$(curl -s -X POST http://127.0.0.1:5001/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  -c /tmp/admin_cookie.txt)

echo "Response: $LOGIN_RESPONSE"
echo ""

# Test 2: Add Project (with cookie)
echo "2. Testing Add Project..."
PROJECT_RESPONSE=$(curl -s -X POST http://127.0.0.1:5001/api/projects \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Project","description":"This is a test","tags":["Test","API"]}' \
  -b /tmp/admin_cookie.txt)

echo "Response: $PROJECT_RESPONSE"
echo ""

# Test 3: Get Projects
echo "3. Getting all projects..."
curl -s http://127.0.0.1:5001/api/projects | python -m json.tool
echo ""

echo "=== Test Complete ==="
