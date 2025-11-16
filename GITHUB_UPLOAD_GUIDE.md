# GitHub Upload Guide

This guide will help you upload your Recruitment Task project to GitHub.

## Prerequisites

- Git installed on your system
- GitHub account (create one at https://github.com if you don't have one)
- Your project ready to commit

## Step-by-Step Instructions

### Step 1: Create a GitHub Repository

1. Go to [GitHub.com](https://github.com) and sign in
2. Click the **"+"** icon in the top right corner
3. Select **"New repository"**
4. Fill in the repository details:
   - **Repository name**: `RecruitmentTask` (or any name you prefer)
   - **Description**: "Full-stack recruitment workflow management system built with FastAPI and React"
   - **Visibility**: Choose **Public** (for portfolio) or **Private** (if you prefer)
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**

### Step 2: Add All Files to Git

Open PowerShell or Command Prompt in your project directory and run:

```powershell
# Navigate to your project directory (if not already there)
cd C:\Users\asus\Desktop\RecruitmentTask

# Add all files to staging
git add .

# Check what will be committed (optional, but recommended)
git status
```

**Important:** The `.gitignore` file will automatically exclude:
- `.env` files (your secrets)
- `recruiter.db` (database file)
- `node_modules/` (dependencies)
- `venv/` (Python virtual environment)
- `uploads/` (uploaded files)
- Other sensitive/temporary files

### Step 3: Make Your First Commit

```powershell
# Commit all files with a descriptive message
git commit -m "Initial commit: Full-stack recruitment workflow application"
```

### Step 4: Connect to GitHub Repository

After creating the repository on GitHub, you'll see a page with setup instructions. Use the **"push an existing repository"** option:

```powershell
# Add GitHub repository as remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/RecruitmentTask.git

# Verify the remote was added
git remote -v
```

**Note:** Replace `YOUR_USERNAME` with your actual GitHub username and `RecruitmentTask` with your repository name if different.

### Step 5: Push to GitHub

```powershell
# Push to GitHub (first time)
git branch -M main
git push -u origin main
```

**Note:** If you're asked for credentials:
- **Username**: Your GitHub username
- **Password**: Use a **Personal Access Token** (not your GitHub password)
  - Generate one at: https://github.com/settings/tokens
  - Select scope: `repo` (full control of private repositories)

### Step 6: Verify Upload

1. Go to your GitHub repository page
2. You should see all your files
3. Check that sensitive files (`.env`, `recruiter.db`, etc.) are NOT visible

## Quick Command Summary

```powershell
# Navigate to project
cd C:\Users\asus\Desktop\RecruitmentTask

# Add all files
git add .

# Commit
git commit -m "Initial commit: Full-stack recruitment workflow application"

# Add remote (replace YOUR_USERNAME and REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Future Updates

After making changes to your code:

```powershell
# Add changed files
git add .

# Commit changes
git commit -m "Description of your changes"

# Push to GitHub
git push
```

## Important Notes

### ✅ What WILL be uploaded:
- All source code files
- `README.md` (your comprehensive documentation)
- `requirements.txt` and `package.json` (dependency lists)
- Configuration files (`.gitignore`, `vite.config.js`, etc.)
- Test files
- Documentation files

### ❌ What will NOT be uploaded (thanks to .gitignore):
- `.env` files (contains secrets)
- `recruiter.db` (database file)
- `node_modules/` (can be reinstalled)
- `venv/` (virtual environment)
- `uploads/` (user-uploaded files)
- `__pycache__/` (Python cache)
- IDE settings

## Troubleshooting

### Issue: "remote origin already exists"
```powershell
# Remove existing remote
git remote remove origin

# Add it again with correct URL
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
```

### Issue: Authentication failed
- Use a Personal Access Token instead of password
- Generate token: https://github.com/settings/tokens
- Select `repo` scope

### Issue: "fatal: not a git repository"
```powershell
# Initialize git (if not already done)
git init
```

### Issue: Want to exclude additional files
- Edit `.gitignore` file
- Add the file/folder pattern
- Run `git add .` and `git commit` again

## Adding a .env.example File

It's good practice to include a `.env.example` file (without secrets) so others know what environment variables are needed. Your project already has `backend/.env.example` which will be uploaded.

## Repository Settings (Optional)

After uploading, consider:

1. **Add topics/tags**: Click on repository → ⚙️ Settings → Topics
   - Add: `fastapi`, `react`, `recruitment`, `fullstack`, `python`, `javascript`

2. **Add description**: Update repository description

3. **Enable GitHub Pages** (if you want to host the frontend):
   - Settings → Pages → Select branch `main` → Save

4. **Add a license**: If you want to add a license file

## Security Checklist

Before pushing, verify:
- [ ] No `.env` files are in the repository
- [ ] No database files (`.db`, `.sqlite`) are included
- [ ] No API keys or secrets in code
- [ ] `.gitignore` is working correctly

---

**Your project is now on GitHub! 🎉**

Share the repository URL with others: `https://github.com/YOUR_USERNAME/REPO_NAME`

