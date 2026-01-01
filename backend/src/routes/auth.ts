import express from 'express';
import { body, validationResult } from 'express-validator';
import { UserService } from '../services/userService';
import { WalletService } from '../services/walletService';
import { OTPService } from '../services/otpService';
import { generateToken, authenticateToken } from '../middleware/auth';
import crypto from 'crypto';

const router = express.Router();

// Validation middleware
const validateSignup = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').trim().isLength({ min: 2, max: 50 }),
  body('age').isInt({ min: 18, max: 100 }),
  body('images').isArray({ min: 1 }),
  body('location.coordinates').isArray({ min: 2, max: 2 }),
  body('preferences.ageRange.min').isInt({ min: 18, max: 100 }),
  body('preferences.ageRange.max').isInt({ min: 18, max: 100 }),
];

const validateLogin = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

// Signup
router.post('/signup', validateSignup, async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name, age, bio, images, interests, location, preferences } = req.body;

    // Check if user already exists
    const existingUser = await UserService.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = await UserService.create({
      email,
      password,
      name,
      age,
      bio,
      images,
      interests,
      location: location.coordinates, // [longitude, latitude]
      preferences,
    });

    // Create wallet with starting balance
    await WalletService.create(user.id, 100);

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: UserService.formatUser(user),
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    if (error.code === '23505') { // Unique constraint violation
      return res.status(400).json({ message: 'User already exists' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Login
router.post('/login', validateLogin, async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const user = await UserService.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await UserService.comparePassword(user.password, password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Update last seen
    await UserService.update(user.id, {
      lastSeen: new Date(),
    });

    // Generate token
    const token = generateToken(user.id);

    // Get updated user
    const updatedUser = await UserService.findById(user.id);
    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Login successful',
      token,
      user: UserService.formatUser(updatedUser),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req: any, res) => {
  try {
    const user = await UserService.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user prompts
    const prompts = await UserService.getUserPrompts(user.id);
    
    // Format user with prompts
    const formattedUser = UserService.formatUser(user);
    
    // Add prompts to response
    const userWithPrompts = {
      ...formattedUser,
      prompts: prompts.map(p => ({
        id: p.id,
        promptId: p.prompt_id,
        promptText: p.prompt_text,
        answer: p.answer,
        displayOrder: p.display_order,
      })),
    };

    res.json({ user: userWithPrompts });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update profile
router.put('/profile', authenticateToken, async (req: any, res) => {
  try {
    const { 
      name, 
      age, 
      bio, 
      images, 
      interests, 
      location, 
      preferences,
      // Extended profile fields
      gender,
      orientation,
      height_cm,
      education_level,
      occupation,
      relationship_goals,
      languages,
      lifestyle,
      // Visibility settings (placeholder - will be stored separately)
      visibility,
      // Prompts
      prompts,
    } = req.body;

    const updateData: any = {};
    if (name) updateData.name = name;
    if (age) updateData.age = age;
    if (bio !== undefined) updateData.bio = bio;
    if (images) updateData.images = images;
    if (interests) updateData.interests = interests;
    if (location) updateData.location = location.coordinates; // [longitude, latitude]
    if (preferences) updateData.preferences = preferences;
    
    // Extended fields (using camelCase for UserService.update)
    if (gender !== undefined) updateData.gender = gender;
    if (orientation !== undefined) updateData.orientation = orientation;
    if (height_cm !== undefined) updateData.heightCm = height_cm;
    if (education_level !== undefined) updateData.educationLevel = education_level;
    if (occupation !== undefined) updateData.occupation = occupation;
    if (relationship_goals !== undefined) updateData.relationshipGoals = relationship_goals;
    if (languages !== undefined) updateData.languages = languages;
    if (lifestyle !== undefined) updateData.lifestyle = lifestyle;

    const user = await UserService.update(req.user.id, updateData);
    
    // TODO: Handle prompts update (separate endpoint or service method)
    // TODO: Handle visibility settings (separate table or field)

    res.json({
      message: 'Profile updated successfully',
      user: UserService.formatUser(user),
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Logout (client-side token removal)
router.post('/logout', authenticateToken, async (req: any, res) => {
  try {
    // Update user offline status
    await UserService.update(req.user.id, {
      isOnline: false,
      lastSeen: new Date(),
    });

    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Phone OTP: Send OTP
router.post('/phone/send-otp', [
  body('countryCode').notEmpty().trim(),
  body('phoneNumber').isMobilePhone('any'),
  body('purpose').isIn(['signup', 'login', 'password_reset']),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { countryCode, phoneNumber, purpose } = req.body;

    const result = await OTPService.createOTP(countryCode, phoneNumber, purpose);
    if (!result) {
      return res.status(500).json({ message: 'Failed to send OTP' });
    }

    // In development, return code in response (remove in production)
    res.json({
      message: 'OTP sent successfully',
      code: process.env.NODE_ENV === 'development' ? result.code : undefined,
      expiresAt: result.expiresAt,
    });
  } catch (error: any) {
    console.error('Send OTP error:', error);
    res.status(400).json({ message: error.message || 'Failed to send OTP' });
  }
});

// Phone OTP: Verify and Signup
router.post('/phone/verify-signup', [
  body('countryCode').notEmpty().trim(),
  body('phoneNumber').isMobilePhone('any'),
  body('code').isLength({ min: 6, max: 6 }).isNumeric(),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { countryCode, phoneNumber, code, termsAccepted, privacyAccepted, marketingConsent } = req.body;

    // Verify OTP
    const isValid = await OTPService.verifyOTP(countryCode, phoneNumber, code, 'signup');
    if (!isValid) {
      return res.status(400).json({ message: 'Invalid or expired OTP code' });
    }

    // Check if user already exists
    const existingUser = await UserService.findByPhone(countryCode, phoneNumber);
    if (existingUser) {
      return res.status(400).json({ message: 'User with this phone number already exists' });
    }

    // Create user (minimal data, will complete in onboarding)
    const user = await UserService.create({
      phone_number: phoneNumber,
      country_code: countryCode,
      phone_verified: true,
      terms_accepted_at: termsAccepted ? new Date() : null,
      privacy_accepted_at: privacyAccepted ? new Date() : null,
      marketing_consent: marketingConsent || false,
      // Temporary email (user can add real email later)
      email: `phone_${phoneNumber}@trish.temp`,
      // Password will be generated in UserService.create if not provided
    });

    // Create wallet
    await WalletService.create(user.id, 100);

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: UserService.formatUser(user),
    });
  } catch (error: any) {
    console.error('Phone signup error:', error);
    if (error.code === '23505') {
      return res.status(400).json({ message: 'User with this phone number already exists' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Phone OTP: Verify and Login
router.post('/phone/verify-login', [
  body('countryCode').notEmpty().trim(),
  body('phoneNumber').isMobilePhone('any'),
  body('code').isLength({ min: 6, max: 6 }).isNumeric(),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { countryCode, phoneNumber, code } = req.body;

    // Verify OTP
    const isValid = await OTPService.verifyOTP(countryCode, phoneNumber, code, 'login');
    if (!isValid) {
      return res.status(400).json({ message: 'Invalid or expired OTP code' });
    }

    // Find user
    const user = await UserService.findByPhone(countryCode, phoneNumber);
    if (!user) {
      return res.status(404).json({ message: 'User not found. Please sign up first.' });
    }

    // Update last seen
    await UserService.update(user.id, {
      lastSeen: new Date(),
    });

    // Generate token
    const token = generateToken(user.id);

    // Get updated user
    const updatedUser = await UserService.findById(user.id);
    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Login successful',
      token,
      user: UserService.formatUser(updatedUser),
    });
  } catch (error) {
    console.error('Phone login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Forgot Password: Send reset email
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail(),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;

    // Find user
    const user = await UserService.findByEmail(email);
    if (!user) {
      // Don't reveal if user exists (security best practice)
      return res.json({ message: 'If an account exists, a password reset link has been sent.' });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Update user
    await UserService.update(user.id, {
      passwordResetToken: resetToken,
      passwordResetExpires: resetExpires,
    });

    // TODO: Send email with reset link
    // In development, log the token
    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEV] Password reset token for ${email}: ${resetToken}`);
    }

    res.json({ message: 'If an account exists, a password reset link has been sent.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Reset Password: Reset with token
router.post('/reset-password', [
  body('token').notEmpty(),
  body('password').isLength({ min: 6 }),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { token, password } = req.body;

    // Find user by reset token
    const { createClient } = require('@supabase/supabase-js');
    const supabase = createClient(
      process.env.SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    );

    const { data: users, error: findError } = await supabase
      .from('users')
      .select('id, password_reset_expires')
      .eq('password_reset_token', token)
      .limit(1);

    if (findError || !users || users.length === 0) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    const user = users[0];

    // Check if token expired
    if (new Date(user.password_reset_expires) < new Date()) {
      return res.status(400).json({ message: 'Reset token has expired' });
    }

    // Update password
    await UserService.update(user.id, {
      password,
      passwordResetToken: null,
      passwordResetExpires: null,
    });

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Social Auth: Google
router.post('/social/google', [
  body('token').notEmpty(),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { token } = req.body;

    // TODO: Verify Google token using google-auth-library
    // For now, we'll create a placeholder implementation
    // In production, use: const { OAuth2Client } = require('google-auth-library');
    
    // Placeholder: Extract user info from token (this should be verified)
    // const ticket = await client.verifyIdToken({ idToken: token });
    // const payload = ticket.getPayload();
    
    // For development, accept token and create/login user
    // In production, verify the token first
    
    // Check if user exists by social provider ID
    const { createClient } = require('@supabase/supabase-js');
    const supabase = createClient(
      process.env.SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    );

    // TODO: Extract email, name, photo from verified Google token
    // For now, use placeholder data
    const email = `google_${Date.now()}@trish.temp`; // Should come from token verification
    const name = 'Google User'; // Should come from token verification
    const socialProviderId = token.substring(0, 50); // Should be actual Google user ID

    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('social_provider', 'google')
      .eq('social_provider_id', socialProviderId)
      .single();

    let user;
    if (existingUser) {
      // Login existing user
      user = existingUser;
    } else {
      // Create new user
      user = await UserService.create({
        email,
        password: crypto.randomBytes(32).toString('hex'),
        name,
        social_provider: 'google',
        social_provider_id: socialProviderId,
      });
      await WalletService.create(user.id, 100);
    }

    // Generate token
    const authToken = generateToken(user.id);

    res.json({
      message: 'Social authentication successful',
      token: authToken,
      user: UserService.formatUser(user),
    });
  } catch (error: any) {
    console.error('Google auth error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Social Auth: Apple
router.post('/social/apple', [
  body('token').notEmpty(),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { token } = req.body;

    // TODO: Verify Apple token
    // For now, placeholder implementation
    
    const { createClient } = require('@supabase/supabase-js');
    const supabase = createClient(
      process.env.SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    );

    const email = `apple_${Date.now()}@trish.temp`;
    const name = 'Apple User';
    const socialProviderId = token.substring(0, 50);

    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('social_provider', 'apple')
      .eq('social_provider_id', socialProviderId)
      .single();

    let user;
    if (existingUser) {
      user = existingUser;
    } else {
      user = await UserService.create({
        email,
        password: crypto.randomBytes(32).toString('hex'),
        name,
        social_provider: 'apple',
        social_provider_id: socialProviderId,
      });
      await WalletService.create(user.id, 100);
    }

    const authToken = generateToken(user.id);

    res.json({
      message: 'Social authentication successful',
      token: authToken,
      user: UserService.formatUser(user),
    });
  } catch (error: any) {
    console.error('Apple auth error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router; 