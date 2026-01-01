import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth';
import { VerificationService } from '../services/verificationService';
import { UserService } from '../services/userService';

const router = express.Router();

// Request email verification
router.post('/email/request', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const user = await UserService.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { token, expiresAt } = await VerificationService.createEmailVerification(
      userId,
      user.email
    );

    // TODO: Send verification email
    // In production, integrate with email service (SendGrid, AWS SES, etc.)
    // For now, return token (in production, send via email)

    res.json({
      message: 'Verification email sent',
      token, // Remove this in production
      expiresAt,
    });
  } catch (error: any) {
    console.error('Email verification request error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Verify email token
router.post('/email/verify', authenticateToken, [
  body('token').isString().notEmpty(),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.user.id;
    const { token } = req.body;

    const verified = await VerificationService.verifyEmailToken(userId, token);

    if (!verified) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    res.json({ message: 'Email verified successfully' });
  } catch (error: any) {
    console.error('Email verification error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Request photo verification
router.post('/photo/request', authenticateToken, [
  body('selfieUrl').isURL(),
  body('profilePhotoUrl').isURL(),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.user.id;
    const { selfieUrl, profilePhotoUrl } = req.body;

    const verification = await VerificationService.createPhotoVerification(
      userId,
      selfieUrl,
      profilePhotoUrl
    );

    res.json({
      message: 'Photo verification submitted',
      verification,
    });
  } catch (error: any) {
    console.error('Photo verification request error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Request phone verification
router.post('/phone/request', authenticateToken, [
  body('phoneNumber').isMobilePhone('any'),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.user.id;
    const { phoneNumber } = req.body;

    const { code, expiresAt } = await VerificationService.createPhoneVerification(
      userId,
      phoneNumber
    );

    // TODO: Send SMS
    // In production, integrate with SMS service (Twilio, AWS SNS, etc.)
    // For now, return code (remove in production)

    res.json({
      message: 'Verification code sent',
      code, // Remove this in production
      expiresAt,
    });
  } catch (error: any) {
    console.error('Phone verification request error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Verify phone code
router.post('/phone/verify', authenticateToken, [
  body('code').isLength({ min: 6, max: 6 }).isNumeric(),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.user.id;
    const { code } = req.body;

    const verified = await VerificationService.verifyPhoneCode(userId, code);

    if (!verified) {
      return res.status(400).json({ message: 'Invalid or expired code' });
    }

    res.json({ message: 'Phone verified successfully' });
  } catch (error: any) {
    console.error('Phone verification error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get verification status
router.get('/status', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const status = await VerificationService.getVerificationStatus(userId);

    res.json(status);
  } catch (error: any) {
    console.error('Get verification status error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;

