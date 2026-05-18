# SkillSync Production Deployment - Quick Checklist

## The Problem
Currently, your frontend (GitHub Pages) tries to connect to `http://localhost:5000/api` which doesn't work from the internet. You need a cloud backend.

## The Solution (30 minutes)

### Step 1: MongoDB Atlas Setup (5 min)
- [ ] Go to https://www.mongodb.com/cloud/atlas
- [ ] Sign up (free account)
- [ ] Create a free M0 cluster
- [ ] Go to Database Access and create a user with password
- [ ] Go to Network Access and click "Add IP Address" → "Allow from anywhere"
- [ ] Copy your connection string from "Drivers" → "Node.js"
- [ ] Keep it safe - you'll need it next

### Step 2: Render.com Backend Deployment (15 min)
- [ ] Go to https://render.com
- [ ] Sign up with GitHub
- [ ] Click "New" → "Web Service"
- [ ] Select your `ishaanshah21-creator/skills` repository
- [ ] Set these settings:
  - Name: `skillsync-backend`
  - Environment: Node
  - Build Command: `cd backend && npm install`
  - Start Command: `cd backend && npm run dev`
  - Instance: Free tier
- [ ] Scroll to Environment and add these variables:
  ```
  MONGODB_URI=(your MongoDB connection string from Step 1)
  JWT_SECRET=my_secret_key_2026_production
  FRONTEND_URL=https://ishaanshah21-creator.github.io/skills
  NODE_ENV=production
  ```
- [ ] Click "Create Web Service"
- [ ] Wait for deployment (5-10 minutes)
- [ ] Copy your backend URL (will look like: https://skillsync-backend.onrender.com)

### Step 3: Update Frontend (5 min)
- [ ] Edit `frontend/.env.production`
- [ ] Change the URL to:
  ```
  VITE_API_BASE_URL=https://skillsync-backend.onrender.com/api
  VITE_APP_NAME=SkillSync
  ```

### Step 4: Rebuild & Deploy Frontend (5 min)
```bash
# In terminal at workspace root
cd frontend
npm run build

# Go back to root
cd ..

# Copy build to docs
rm -Recurse -Force docs/*
cp -r frontend/dist/* docs/

# Deploy to GitHub
git add docs/
git commit -m "Deploy with production backend URL"
git push origin main
git subtree push --prefix docs origin gh-pages
```

### Step 5: Test (5 min)
- [ ] Wait 5 minutes for GitHub Pages to update
- [ ] Go to https://ishaanshah21-creator.github.io/skills/
- [ ] Try to register a new account
- [ ] Try to login
- [ ] If it works - you're done! 🎉

---

## If You Get Stuck

### Registration/Login still shows "registration failed"?
1. Check backend logs on Render dashboard
2. Look for CORS errors
3. Verify the frontend API URL matches your backend URL exactly

### Backend shows 502 error?
1. Check Render logs for MongoDB connection issues
2. Verify MongoDB connection string is correct
3. Restart the service

### Blank page or errors in browser?
1. Press F12 to open Developer Console
2. Look at Network tab - check if API requests are going to the right URL
3. Look at Console tab for error messages

---

## MongoDB Atlas Connection String Format

Your connection string will look like:
```
mongodb+srv://username:password@cluster0.abc123.mongodb.net/skillsync?retryWrites=true&w=majority
```

Make sure to:
- Replace `username` and `password` with your database user credentials
- Keep it EXACTLY as MongoDB gives it to you
- Don't modify anything in the string

---

## Notes

- MongoDB Atlas free tier: Perfect for development/learning
- Render free tier: Hibernates after 15 min, first request takes 30-50 sec to wake up
- Both are free forever (with limitations)

Need unlimited uptime? Render paid tier is $7/month.

---

## After Everything Works

Once login/register works on the deployed site, you can:
1. Update the backend code
2. Render will auto-redeploy
3. No frontend changes needed

Good luck! 🚀
