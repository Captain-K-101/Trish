# Supabase Migration Guide for Trish Dating App

## Overview
This guide will help you migrate from MongoDB (Mongoose) to Supabase (PostgreSQL) for the Trish dating app backend.

## Prerequisites

### 1. Supabase Account Setup
1. Go to [https://supabase.com](https://supabase.com)
2. Sign up for a free account (or log in if you have one)
3. Create a new project:
   - Click "New Project"
   - Enter project name: `trish-dating-app`
   - Enter database password (save this securely!)
   - Select a region closest to you
   - Wait for project to be created (2-3 minutes)

### 2. Get Your Supabase Credentials
Once your project is created:

1. Go to **Settings** → **API**
2. Copy the following values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon/public key**: `eyJhbGc...` (starts with `eyJ`)
   - **service_role key**: `eyJhbGc...` (keep this secret!)

3. Go to **Settings** → **Database**
   - Copy the **Connection string** (URI format)
   - Or note: Host, Database name, Port, User, Password

### 3. Environment Variables Required

Add these to your `backend/.env` file:

```env
# Supabase Configuration
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Database Connection (optional, for direct PostgreSQL access)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres

# Keep existing JWT config (or migrate to Supabase Auth later)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
```

## Migration Steps

### Step 1: Install Dependencies
```bash
cd backend
npm install @supabase/supabase-js
npm install --save-dev @types/pg pg
```

### Step 2: Run Database Migrations
1. Go to Supabase Dashboard → **SQL Editor**
2. Run the migration SQL script (provided in `supabase/migrations/001_initial_schema.sql`)
3. This creates all tables, indexes, and relationships

### Step 3: Update Code
- Database connection file updated
- Models converted to Supabase queries
- Routes updated to use Supabase client
- Authentication updated (can use Supabase Auth or keep JWT)

### Step 4: Test
- Test all API endpoints
- Verify data operations
- Check authentication flow

## Database Schema

The following tables will be created:

1. **users** - User profiles and authentication
2. **wallets** - User wallet balances
3. **transactions** - Wallet transaction history
4. **user_interactions** - Likes, passes, superlikes
5. **matches** - Matched users
6. **conversations** - Chat conversations
7. **messages** - Chat messages
8. **gifts** - Available gifts catalog
9. **sent_gifts** - Gift sending history

## Key Differences: MongoDB → Supabase

### 1. Object IDs
- **MongoDB**: `ObjectId` (e.g., `507f1f77bcf86cd799439011`)
- **Supabase**: `UUID` (e.g., `550e8400-e29b-41d4-a716-446655440000`)

### 2. Queries
- **MongoDB**: `User.findOne({ email })`
- **Supabase**: `supabase.from('users').select('*').eq('email', email).single()`

### 3. Relationships
- **MongoDB**: `ref: 'User'` in schema
- **Supabase**: Foreign key constraints and joins

### 4. Geospatial Queries
- **MongoDB**: `2dsphere` index
- **Supabase**: PostGIS extension with `point` type

## Security Notes

1. **Row Level Security (RLS)**: Supabase supports RLS policies. We'll set up basic policies.
2. **Service Role Key**: Only use in backend, never expose to frontend
3. **Anon Key**: Safe for frontend use with RLS policies
4. **JWT**: Can continue using custom JWT or migrate to Supabase Auth

## Next Steps After Migration

1. Set up Row Level Security policies
2. Configure database backups
3. Set up real-time subscriptions (if needed)
4. Consider migrating to Supabase Auth for built-in auth features
5. Set up database functions/triggers for complex operations

## Rollback Plan

If you need to rollback:
1. Keep MongoDB connection code in a separate branch
2. Database migrations can be reversed
3. Environment variables can be switched back

