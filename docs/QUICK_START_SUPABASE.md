# Quick Start: Supabase Setup (5 Minutes)

## 🚀 Step-by-Step Setup

### 1️⃣ Create Supabase Project (2 min)
- Go to https://supabase.com → Sign up/Login
- Click "New Project"
- Name: `trish-dating-app`
- Set database password (save it!)
- Choose region → Create

### 2️⃣ Get Credentials (1 min)
- Dashboard → **Settings** → **API**
- Copy these 3 values:
  ```
  Project URL: https://xxxxx.supabase.co
  anon key: eyJhbGc...
  service_role key: eyJhbGc... (SECRET!)
  ```

### 3️⃣ Run Database Migration (1 min)
- Dashboard → **SQL Editor** → "New Query"
- Open file: `backend/supabase/migrations/001_initial_schema.sql`
- Copy entire file → Paste in SQL Editor
- Click **Run** (or Cmd/Ctrl + Enter)
- ✅ Should see "Success"

### 4️⃣ Configure Environment (1 min)
- Create `backend/.env` file:
  ```bash
  cd backend
  cp env.example .env
  ```
- Edit `.env`, add:
  ```env
  SUPABASE_URL=https://xxxxx.supabase.co
  SUPABASE_ANON_KEY=eyJhbGc...
  SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
  ```

### 5️⃣ Test (30 sec)
```bash
cd backend
npm run dev
```
Look for: `✅ Connected to Supabase successfully`

## ✅ Done!

Your app is now using Supabase! Test with:
```bash
curl http://localhost:5002/health
```

## 📋 Checklist

- [ ] Supabase project created
- [ ] Credentials copied
- [ ] SQL migration run
- [ ] `.env` file configured
- [ ] Backend starts successfully

## 🆘 Need Help?

See `SUPABASE_SETUP_INSTRUCTIONS.md` for detailed troubleshooting.

