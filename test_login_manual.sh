#!/bin/bash
# Manual login test script to verify the endpoint works

echo "🧪 Manual Login Test"
echo "===================="
echo ""

# Test 1: Check root endpoint
echo "1️⃣  Testing root endpoint..."
ROOT_RESPONSE=$(curl -s http://localhost:8000/)
if echo "$ROOT_RESPONSE" | grep -q "message"; then
    echo "✅ Root endpoint OK"
    echo "   Response: $ROOT_RESPONSE"
else
    echo "❌ Root endpoint FAILED"
    echo "   Response: $ROOT_RESPONSE"
    echo "   ⚠️  Server may be running old code. Please restart!"
fi
echo ""

# Test 2: Create a test user
echo "2️⃣  Creating test user..."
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
if echo "$SIGNUP_RESPONSE" | grep -q "email"; then
    echo "✅ Signup OK"
    echo "   Email: $TEST_EMAIL"
else
    echo "❌ Signup FAILED"
    echo "   Response: $SIGNUP_RESPONSE"
fi
echo ""

# Test 3: Test login with JSON
echo "3️⃣  Testing login with JSON (email/password)..."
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
echo "   Request: POST /auth/login"
echo "   Body: $LOGIN_JSON"
echo "   Response: $LOGIN_RESPONSE"
echo ""

if echo "$LOGIN_RESPONSE" | grep -q "access_token"; then
    echo "✅ Login OK - Endpoint accepts JSON with email/password"
    TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
    echo "   Token: ${TOKEN:0:50}..."
elif echo "$LOGIN_RESPONSE" | grep -q "username"; then
    echo "❌ Login FAILED - Endpoint expects 'username' (old code!)"
    echo "   ⚠️  Server is running old code. Please restart!"
elif echo "$LOGIN_RESPONSE" | grep -q "Not Found"; then
    echo "❌ Login FAILED - Endpoint not found"
    echo "   ⚠️  Server may be running old code. Please restart!"
else
    echo "❌ Login FAILED - Unexpected response"
    echo "   ⚠️  Check server logs for errors"
fi
echo ""

# Test 4: Check Swagger UI
echo "4️⃣  Checking Swagger UI..."
if curl -s http://localhost:8000/docs | grep -q "Swagger"; then
    echo "✅ Swagger UI accessible at http://localhost:8000/docs"
    echo "   Please check POST /auth/login endpoint there"
    echo "   It should show 'email' and 'password' fields (NOT username)"
else
    echo "❌ Swagger UI not accessible"
fi
echo ""

echo "🏁 Test Complete!"
echo ""
echo "📝 Next Steps:"
echo "   1. If login failed, RESTART the backend server"
echo "   2. Check Swagger UI: http://localhost:8000/docs"
echo "   3. Verify POST /auth/login shows 'email' field"

