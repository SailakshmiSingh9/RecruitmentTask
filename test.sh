#!/bin/bash
echo "🧪 Starting Comprehensive Test..."

# Test 1: Backend Health
echo "📡 Testing Backend..."
BACKEND_RESPONSE=$(curl -s http://localhost:8000)
if echo "$BACKEND_RESPONSE" | grep -q "message"; then
    echo "✅ Backend root endpoint OK"
else
    echo "❌ Backend root endpoint FAILED"
    echo "Response: $BACKEND_RESPONSE"
fi

# Test 2: Swagger UI
curl -s http://localhost:8000/docs | grep -q "Swagger" && echo "✅ Swagger UI OK" || echo "❌ Swagger UI FAILED"

# Test 3: Signup
echo "👤 Testing Signup..."
RANDOM_ID=$RANDOM
TEST_EMAIL="test${RANDOM_ID}@test.com"
TEST_PASSWORD="Test123"
SIGNUP_JSON=$(cat <<EOF
{
  "email": "${TEST_EMAIL}",
  "username": "testuser${RANDOM_ID}",
  "password": "${TEST_PASSWORD}",
  "role": "recruiter"
}
EOF
)
SIGNUP_RESPONSE=$(curl -s -X POST "http://localhost:8000/auth/signup" \
  -H "Content-Type: application/json" \
  -d "$SIGNUP_JSON")
echo $SIGNUP_RESPONSE | grep -q "email" && echo "✅ Signup OK" || echo "❌ Signup FAILED"

# Test 4: Login (using the user we just created)
echo "🔐 Testing Login..."
# Create temporary JSON file for login
LOGIN_JSON=$(cat <<EOF
{
  "email": "${TEST_EMAIL}",
  "password": "${TEST_PASSWORD}"
}
EOF
)
LOGIN_RESPONSE=$(curl -s -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d "$LOGIN_JSON")
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
if [ -n "$TOKEN" ] && echo "$TOKEN" | grep -q "eyJ"; then
    echo "✅ Login OK"
else
    echo "❌ Login FAILED"
    echo "Response: $LOGIN_RESPONSE"
    TOKEN=""
fi

# Test 5: Protected Route
echo "🔒 Testing Protected Route..."
if [ -n "$TOKEN" ]; then
    curl -s -H "Authorization: Bearer $TOKEN" http://localhost:8000/user/me | grep -q "email" && echo "✅ Protected route OK" || echo "❌ Protected route FAILED"
else
    echo "⏭️  Skipping Protected Route test (no token)"
fi

# Test 6: Frontend
echo "🎨 Testing Frontend..."
if curl -s http://localhost:3000 | grep -q "root"; then
    echo "✅ Frontend OK (port 3000)"
elif curl -s http://localhost:5173 | grep -q "root"; then
    echo "✅ Frontend OK (port 5173)"
else
    echo "❌ Frontend FAILED (check if frontend is running on port 3000 or 5173)"
fi

echo "🏁 Test Complete!"

