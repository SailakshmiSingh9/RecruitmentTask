# 🚀 Server Restart Instructions

## ✅ All Fixes Applied

The following issues have been fixed:
- ✅ Tailwind CSS error (`text-charcoal-800` class)
- ✅ Backend 500 Internal Server Error in `/api/applications`
- ✅ CORS configuration updated for all ports (3000, 3001, 3002, 5173)
- ✅ Added missing `taupe` color palette to Tailwind config
- ✅ Fixed search filter to handle NULL position values

---

## 📋 Step-by-Step Restart Instructions

### **Step 1: Start Backend Server**

Open a **new terminal/PowerShell window** and run:

```powershell
cd C:\Users\asus\Desktop\RecruitmentTask\backend
.\venv\Scripts\activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Expected Output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
[OK] Upload directory ready: ...
[OK] Database initialized
[OK] CORS enabled for localhost:3000, 3001, 3002, 5173
INFO:     Application startup complete.
```

**✅ Keep this terminal window open** - the backend server must stay running.

---

### **Step 2: Start Frontend Server**

Open a **second terminal/PowerShell window** and run:

```powershell
cd C:\Users\asus\Desktop\RecruitmentTask\frontend
npm run dev
```

**Expected Output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3001/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

**Note:** The frontend may run on port 3000, 3001, 3002, or 5173 depending on availability.

**✅ Keep this terminal window open** - the frontend dev server must stay running.

---

### **Step 3: Verify Everything is Working**

1. **Check Backend Health:**
   - Open browser and visit: `http://localhost:8000/health`
   - Should show: `{"status":"healthy"}`

2. **Check Backend API:**
   - Visit: `http://localhost:8000/`
   - Should show API information

3. **Access Frontend:**
   - Visit the URL shown in the frontend terminal (e.g., `http://localhost:3001`)
   - You should see the login page without errors

4. **Test Login:**
   - Use your credentials to log in
   - Dashboard should load without CORS or 500 errors

---

## 🛑 Stopping Servers

To stop the servers:

1. **Backend:** Press `Ctrl+C` in the backend terminal
2. **Frontend:** Press `Ctrl+C` in the frontend terminal

---

## 🔧 Troubleshooting

### If Backend Won't Start:
- Make sure port 8000 is not in use: `netstat -ano | findstr :8000`
- Check Python virtual environment is activated
- Verify database is initialized: `python backend/seed_data.py`

### If Frontend Won't Start:
- Make sure Node.js is installed: `node --version`
- Clear node_modules and reinstall: 
  ```powershell
  cd frontend
  Remove-Item -Recurse -Force node_modules
  npm install
  npm run dev
  ```

### If CORS Errors Persist:
- Verify backend is running on port 8000
- Check browser console for specific error messages
- Ensure backend terminal shows: `[OK] CORS enabled for localhost:3000, 3001, 3002, 5173`

### If Tailwind Errors Persist:
- Hard refresh browser: `Ctrl+Shift+R`
- Clear browser cache
- Restart frontend dev server

---

## 📝 Quick Reference

**Backend URL:** `http://localhost:8000`  
**Frontend URL:** `http://localhost:3001` (or port shown in terminal)  
**API Docs:** `http://localhost:8000/docs` (Swagger UI)

---

## ✅ All Done!

Your application should now be running without errors. If you encounter any issues, check the terminal output for error messages.

