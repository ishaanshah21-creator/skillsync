# Production Deployment Guide - SkillSync

Complete guide to deploy SkillSync with a working backend

## Prerequisites
- GitHub account (already have)
- MongoDB Atlas account (free)
- Render.com account (free)

---

## Step 1: Set Up MongoDB Atlas (Cloud Database)

### 1.1 Create MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free account
3. Create a new project

### 1.2 Create a Database Cluster
1. Click "Create" cluster (free tier)
2. Select "M0 Free" tier
3. Choose region (closest to you)
4. Create cluster (takes 2-3 minutes)

### 1.3 Get Connection String
1. Go to "Databases" → your cluster
2. Click "Connect"
3. Click "Drivers"
4. Select "Node.js"
5. Copy the connection string
6. It looks like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/skillsync?retryWrites=true&w=majority`
7. Replace `<password>` with your database password

### 1.4 Create Database User
1. In Atlas, go to "Database Access"
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create username and password
5. Add to "atlasAdmin" role
6. Click "Add User"

---

## Step 2: Create Backend .env File

Create `backend/.env` file with:

```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/skillsync?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_here_min_32_chars_long_key_2026
NODE_ENV=production
FRONTEND_URL=https://ishaanshah21-creator.github.io/skills
```

Replace:
- `username` and `password` with MongoDB credentials
- `cluster0.xxxxx` with your actual cluster details
- `JWT_SECRET` with a random string (just make it random and long)

---

## Step 3: Deploy Backend to Render.com

### 3.1 Create Render Account
1. Go to https://render.com
2. Sign up (use GitHub for easiest login)
3. Authorize GitHub access

### 3.2 Deploy Backend Service
1. Click "New +" → "Web Service"
2. Select "Deploy an existing repository"
3. Choose your `skills` repository
4. Configure service:
   - **Name**: `skillsync-backend`
   - **Environment**: Node
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm run dev`
   - **Instance Type**: Free

### 3.3 Add Environment Variables
1. Scroll to "Environment"
2. Add variables:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/skillsync?retryWrites=true&w=majority
   JWT_SECRET=your_jwt_secret_key_here_min_32_chars_long_key_2026
   FRONTEND_URL=https://ishaanshah21-creator.github.io/skills
   NODE_ENV=production
   ```

### 3.4 Deploy
1. Click "Create Web Service"
2. Wait for deployment (5-10 minutes)
3. You'll get a URL like: `https://skillsync-backend.onrender.com`

---

## Step 4: Update Frontend API URL

### 4.1 Update Production Environment
Edit `frontend/.env.production`:

```
VITE_API_BASE_URL=https://skillsync-backend.onrender.com/api
VITE_APP_NAME=SkillSync
```

Replace `skillsync-backend` with your actual Render service name.

### 4.2 Rebuild Frontend
```bash
cd frontend
npm run build
```

### 4.3 Deploy Updated Frontend
```bash
cd ..
rm -Recurse -Force docs/*
cp -r frontend/dist/* docs/
git add docs/
git commit -m "Update API URL to production backend"
git push origin main
git subtree push --prefix docs origin gh-pages
```

---

## Step 5: Test

1. Wait 5 minutes for changes to propagate on GitHub Pages
2. Go to https://ishaanshah21-creator.github.io/skills/
3. Try to register a new account
4. Try to login
5. If it works, you're done! 🎉

---

## Troubleshooting

### CORS Error Still Showing?
1. Check backend logs on Render dashboard
2. Verify `FRONTEND_URL` environment variable is set correctly
3. Clear browser cache and hard refresh (Ctrl+Shift+R)

### Backend Showing 502 Error?
1. Check Render logs for errors
2. Verify MongoDB connection string is correct
3. Restart the service from Render dashboard

### Still Can't Register?
1. Check browser console (F12) for exact error
2. Check Render backend logs
3. Verify the API URL in frontend matches Render backend URL

---

## Render Free Tier Important Notes

- **Auto-hibernation**: Free services sleep after 15 minutes of inactivity
- **Wake-up time**: First request after sleep takes 30-50 seconds
- **Limit**: 750 hours/month free compute
- **Solution**: Use paid tier ($7/month) to avoid hibernation

To prevent hibernation, Render provides a free monitoring service:
1. Go to https://uptimerobot.com
2. Create free account
3. Add monitor for your backend URL
4. Set to ping every 5 minutes
5. This keeps it awake

---

## Quick Deploy Summary

1. ✅ Create MongoDB Atlas account + cluster
2. ✅ Get MongoDB connection string
3. ✅ Create `backend/.env` with MongoDB URI
4. ✅ Deploy backend to Render.com
5. ✅ Copy Render backend URL
6. ✅ Update `frontend/.env.production` with Render URL
7. ✅ Rebuild frontend: `npm run build`
8. ✅ Copy to docs and push to GitHub
9. ✅ Wait 5 minutes
10. ✅ Test login/register on GitHub Pages

Total time: ~30 minutes

---

## Need Help?

Common issues are usually:
- CORS not allowing GitHub Pages origin
- MongoDB connection string wrong format
- Frontend still pointing to localhost instead of Render URL
- Browser cache showing old API URL
