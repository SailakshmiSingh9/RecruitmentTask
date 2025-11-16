# Troubleshooting Guide

## Issue 1: CORS Errors

### Symptoms
- Browser console shows: `Access to XMLHttpRequest has been blocked by CORS policy`
- API requests fail with CORS errors
- Frontend cannot connect to backend

### Solution
CORS middleware is configured in `backend/app/main.py`. The configuration allows:
- `http://localhost:3000` (React default)
- `http://localhost:5173` (Vite default)
- `http://127.0.0.1:3000`
- `http://127.0.0.1:5173`

**If you're using a different port:**
1. Update `backend/app/main.py` and add your frontend URL to `allow_origins` list
2. Restart the backend server

**For production:**
Replace `allow_origins` with your production frontend URL:
```python
allow_origins=["https://yourdomain.com"],
```

---

## Issue 2: JWT Token Not Sent

### Symptoms
- API requests return 401 Unauthorized
- Token is stored in localStorage but not sent with requests
- Console shows "No token" in API request logs

### Solution

**Check token storage:**
1. Open browser DevTools → Application → Local Storage
2. Verify `access_token` exists after login

**Check axios interceptor:**
- The interceptor in `frontend/src/services/api.js` automatically adds tokens
- Check browser console for: `API Request: GET /api/applications ✓ Token attached`

**Debug steps:**
1. Clear localStorage: `localStorage.clear()`
2. Login again
3. Check if token is stored: `localStorage.getItem('access_token')`
4. Check network tab in DevTools to see if `Authorization: Bearer <token>` header is present

**If token is not being sent:**
- Ensure you're using the `api` instance from `api.js` for all requests
- Don't create new axios instances

---

## Issue 3: Database Connection Issues

### Symptoms
- Server fails to start with database errors
- `Database connection failed` error
- SQLite file permission errors

### Solution

**Check .env file:**
1. Ensure `.env` file exists in `backend/` directory
2. Verify `DATABASE_URL` is set:
   ```env
   DATABASE_URL=sqlite:///./recruiter.db
   ```

**For absolute path (Windows):**
```env
DATABASE_URL=sqlite:///C:/Users/yourname/Desktop/RecruitmentTask/backend/recruiter.db
```

**For absolute path (Linux/Mac):**
```env
DATABASE_URL=sqlite:////home/username/path/to/recruiter.db
```

**Check file permissions:**
- Ensure the backend directory is writable
- SQLite needs write permissions to create the database file

**Delete and recreate database:**
```bash
# Stop the server
# Delete the database file
rm backend/recruiter.db  # Linux/Mac
del backend\recruiter.db  # Windows

# Restart server (database will be recreated)
uvicorn app.main:app --reload --port 8000
```

**Check database path:**
- The path `./recruiter.db` is relative to where you run the uvicorn command
- Run uvicorn from the `backend/` directory:
  ```bash
  cd backend
  uvicorn app.main:app --reload --port 8000
  ```

---

## Issue 4: Port Already in Use

### Symptoms
- `Address already in use` error
- `Port 8000 is already in use`
- Server fails to start

### Solution

**Option 1: Find and kill the process (Windows)**
```powershell
# Find process using port 8000
netstat -ano | findstr :8000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

**Option 2: Find and kill the process (Linux/Mac)**
```bash
# Find process using port 8000
lsof -i :8000

# Kill the process (replace PID with actual process ID)
kill -9 <PID>
```

**Option 3: Use a different port**
```bash
# Change port to 8001
uvicorn app.main:app --reload --port 8001
```

**Update frontend API base URL:**
If you change the backend port, update `frontend/src/services/api.js`:
```javascript
const api = axios.create({
  baseURL: 'http://localhost:8001',  // Changed port
  // ...
});
```

---

## Additional Common Issues

### Issue: Module Import Errors

**Solution:**
- Ensure virtual environment is activated
- Install dependencies: `pip install -r requirements.txt`
- Run from backend directory: `cd backend && uvicorn app.main:app --reload`

### Issue: Pydantic Validation Errors

**Solution:**
- Check that `.env` file exists and has correct format
- Ensure all required environment variables are set
- Check for typos in variable names (case-sensitive)

### Issue: Frontend Cannot Connect to Backend

**Solution:**
1. Verify backend is running: `http://localhost:8000/docs`
2. Check CORS configuration
3. Verify API base URL in `frontend/src/services/api.js`
4. Check browser console for errors
5. Verify firewall is not blocking connections

### Issue: Token Expires Too Quickly

**Solution:**
- Default expiration is 30 minutes
- Update `ACCESS_TOKEN_EXPIRE_MINUTES` in `.env`:
  ```env
  ACCESS_TOKEN_EXPIRE_MINUTES=60  # 1 hour
  ```

---

## Quick Checklist

Before reporting issues, check:

- [ ] Backend server is running (`http://localhost:8000/docs` works)
- [ ] Frontend server is running (`http://localhost:3000` works)
- [ ] Virtual environment is activated
- [ ] All dependencies are installed (`pip install -r requirements.txt`)
- [ ] `.env` file exists in `backend/` directory
- [ ] Database file has proper permissions
- [ ] CORS origins include your frontend URL
- [ ] Token is stored in localStorage after login
- [ ] Browser console shows no errors

---

## Getting Help

If issues persist:
1. Check server logs for error messages
2. Check browser console for frontend errors
3. Verify all configuration files are correct
4. Ensure you're using the latest code from the repository

