# Test Credentials for Trish Dating App

## Existing Test User

### User 1
- **Email**: `testuser@trish.com`
- **Password**: `password123`
- **Status**: ✅ Active (created during onboarding testing)

## How to Create Additional Test Users

### Option 1: Through the App
1. Open the app
2. Click "Sign up" on the login screen
3. Complete the onboarding flow:
   - Step 1: Enter email, password, name, age
   - Step 2: Allow location permissions
   - Step 3: Upload photos (or skip)
   - Step 4: Set preferences
   - Step 5: Add bio (optional)
   - Step 6: Select interests (optional)

### Option 2: Direct Database Insert (for testing)
You can create test users directly in Supabase SQL editor:

```sql
-- Create a test user (password will need to be hashed)
-- Use the signup endpoint instead for proper password hashing
```

## Recommended Test Users for Full Testing

### User 2 (Female Profile)
- **Email**: `testuser2@trish.com`
- **Password**: `password123`
- **Name**: `Sarah Johnson`
- **Age**: `28`
- **Gender**: `female`
- **Location**: Different coordinates to test distance matching

### User 3 (Male Profile)
- **Email**: `testuser3@trish.com`
- **Password**: `password123`
- **Name**: `Mike Davis`
- **Age**: `32`
- **Gender**: `male`
- **Location**: Different coordinates to test distance matching

## Testing Scenarios

### 1. Discovery & Swiping
- Login with testuser@trish.com
- Should see other users in discovery
- Test swipe left (pass), right (like), up (super like)
- Test action buttons

### 2. Matches
- Create matches by having mutual likes
- View matches list
- Open conversations

### 3. Chat
- Send messages
- Test real-time updates
- Test message history

### 4. Wallet
- View balance
- Add funds
- View transaction history

### 5. Profile
- Edit profile
- Upload photos
- Update bio

## Quick Test Commands

### Check if user exists in database:
```sql
SELECT email, name, age, is_onboarding_completed 
FROM users 
WHERE email = 'testuser@trish.com';
```

### Create additional test users via API:
```bash
curl -X POST http://192.168.1.11:5002/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser2@trish.com",
    "password": "password123",
    "name": "Sarah Johnson",
    "age": 28
  }'
```

