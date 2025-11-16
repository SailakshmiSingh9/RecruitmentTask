# Debug Login Issue

## Current Error
```
{"detail":[{"type":"missing","loc":["body","username"],"msg":"Field required","input":null},{"type":"missing","loc":["body","password"],"msg":"Field required","input":null}]}
```

## Analysis
The error shows:
1. FastAPI is expecting "username" (not "email") - suggests OAuth2 form format
2. "input":null - suggests request body is not being received
3. This happens even though our endpoint uses UserLogin schema with email/password

## Possible Causes

### 1. Server Not Restarted
**Solution:** Restart the backend server after code changes
```bash
# Stop current server (Ctrl+C)
# Then restart:
cd backend
uvicorn app.main:app --reload --port 8000
```

### 2. OAuth2PasswordBearer Conflict
**Status:** ✅ Fixed - Changed tokenUrl from "auth/login" to "token"

### 3. JSON Not Being Sent Correctly
**Status:** ✅ Fixed - Using heredoc in test script

### 4. Route Ordering
**Status:** ✅ Fixed - Root endpoint moved before routers

## Manual Test

Test the login endpoint directly:

```bash
# Test 1: Check if endpoint exists
curl -X POST http://localhost:8000/auth/login

# Test 2: Send JSON with email/password
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123"}'

# Test 3: Check what the endpoint expects
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=test@test.com&password=Test123"
```

## Verify Endpoint in Swagger

1. Go to http://localhost:8000/docs
2. Find POST /auth/login
3. Click "Try it out"
4. Check what fields it shows:
   - Should show: email, password (JSON)
   - NOT: username, password (form)

## Next Steps

1. **Restart the backend server** - This is critical!
2. Run test again: `bash test.sh`
3. If still failing, check Swagger UI to see what the endpoint expects
4. Verify the server logs show the request being received

## Quick Fix Checklist

- [ ] Backend server restarted after code changes
- [ ] OAuth2PasswordBearer tokenUrl changed to "token"
- [ ] Root endpoint moved before routers
- [ ] Test script uses heredoc for JSON
- [ ] Verify endpoint in Swagger UI shows email/password (not username/password)

