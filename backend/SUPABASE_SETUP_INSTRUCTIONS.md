# Supabase Setup Instructions

## Quick Start Guide

### Step 1: Create Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in:
   - **Name**: `trish-dating-app`
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to you
4. Wait 2-3 minutes for project creation

### Step 2: Get Your Credentials
1. In Supabase Dashboard, go to **Settings** → **API**
2. Copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public key** (starts with `eyJhbGc...`)
   - **service_role key** (starts with `eyJhbGc...`) - **KEEP THIS SECRET!**

### Step 3: Run Database Migration
1. In Supabase Dashboard, go to **SQL Editor**
2. Click "New Query"
3. Copy the entire contents of `backend/supabase/migrations/001_initial_schema.sql`
4. Paste into the SQL Editor
5. Click "Run" (or press Cmd/Ctrl + Enter)
6. Wait for success message

### Step 4: Configure Environment Variables
1. Copy `backend/env.example` to `backend/.env` (if not exists)
2. Add your Supabase credentials:

```env
# Supabase Configuration
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...your-anon-key
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...your-service-role-key

# Keep existing JWT config
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
```

### Step 5: Test the Connection
1. Start your backend:
   ```bash
   cd backend
   npm run dev
   ```
2. You should see: `✅ Connected to Supabase successfully`
3. Test an endpoint:
   ```bash
   curl http://localhost:5002/health
   ```

## Verification Checklist

- [ ] Supabase project created
- [ ] Credentials copied to `.env` file
- [ ] SQL migration script executed successfully
- [ ] Backend starts without errors
- [ ] Can create a user via `/api/auth/signup`
- [ ] Can login via `/api/auth/login`

## Troubleshooting

### "Missing SUPABASE_URL environment variable"
- Check that `.env` file exists in `backend/` directory
- Verify all three Supabase variables are set

### "Failed to connect to Supabase"
- Verify your `SUPABASE_URL` is correct
- Check that your `SUPABASE_SERVICE_ROLE_KEY` is correct
- Ensure your Supabase project is active (not paused)

### "relation 'users' does not exist"
- Run the SQL migration script in Supabase SQL Editor
- Check that all tables were created (go to Table Editor in Supabase)

### "permission denied for table"
- Make sure you're using `SUPABASE_SERVICE_ROLE_KEY` (not anon key) in backend
- Check RLS policies if using anon key

## Next Steps

1. **Set up Row Level Security (RLS) policies** for production
2. **Configure database backups** in Supabase dashboard
3. **Set up real-time subscriptions** if needed for live updates
4. **Consider migrating to Supabase Auth** for built-in authentication features

## Important Notes

- **Service Role Key**: Has full database access, bypasses RLS. Only use in backend!
- **Anon Key**: Respects RLS policies. Safe for frontend use.
- **Database Password**: Keep secure, used for direct PostgreSQL connections
- **JWT**: Currently using custom JWT. Can migrate to Supabase Auth later.

## Support

- Supabase Docs: https://supabase.com/docs
- Supabase Discord: https://discord.supabase.com
- Project Issues: Check the main README.md

