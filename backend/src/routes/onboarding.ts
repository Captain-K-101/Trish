import express from 'express';
import { body, validationResult } from 'express-validator';
import { OnboardingService, OnboardingStep1Data, OnboardingStep2Data, OnboardingStep3Data, OnboardingStep4Data, OnboardingStep5Data, OnboardingStep6Data, OnboardingStep7Data } from '../services/onboardingService';
import { generateToken } from '../middleware/auth';

const router = express.Router();

// Validation for each step
const validateStep1 = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').trim().isLength({ min: 2, max: 50 }),
  body('dateOfBirth').isISO8601().toDate(),
  body('gender').isIn(['male', 'female', 'non-binary', 'prefer_not_to_say']),
  body('orientation').isIn(['straight', 'gay', 'lesbian', 'bisexual', 'pansexual', 'asexual', 'demisexual', 'queer', 'questioning', 'other']),
];

const validateStep2 = [
  body('location.coordinates').isArray({ min: 2, max: 2 }),
  body('location.coordinates.*').isFloat(),
];

const validateStep3 = [
  body('images').isArray({ min: 6, max: 6 }),
  body('images.*').custom((value) => {
    // Accept either URL or base64 data URL
    if (typeof value !== 'string') {
      throw new Error('Each image must be a string');
    }
    // Check if it's a valid URL
    if (value.startsWith('http://') || value.startsWith('https://')) {
      try {
        new URL(value);
        return true;
      } catch {
        throw new Error('Invalid URL format');
      }
    }
    // Check if it's a base64 data URL (for upload)
    if (value.startsWith('data:image/')) {
      return true;
    }
    throw new Error('Image must be a valid URL or base64 data URL');
  }),
];

const validateStep4 = [
  body('ageRange.min').isInt({ min: 18, max: 100 }),
  body('ageRange.max').isInt({ min: 18, max: 100 }),
  body('maxDistance').isInt({ min: 1, max: 100 }),
  body('genderPreference').isArray(),
  body('relationshipGoals').isIn(['casual', 'serious', 'marriage', 'friendship', 'not_sure']),
];

const validateStep5 = [
  body('bio').optional().isLength({ max: 500 }),
];

const validateStep6 = [
  body('interests').optional().isArray(),
  body('interests.*').isString().isLength({ max: 50 }),
];

const validateStep7 = [
  body('prompts').isArray({ min: 4, max: 6 }),
  body('prompts.*.promptId').isString().notEmpty(),
  body('prompts.*.promptText').isString().notEmpty(),
  body('prompts.*.answer').isString().notEmpty(),
  body('prompts.*.displayOrder').isInt({ min: 0 }),
];

// Complete onboarding (all steps at once)
router.post('/complete', [
  ...validateStep1,
  ...validateStep2,
  ...validateStep3,
  ...validateStep4,
  ...validateStep5,
  ...validateStep6,
  ...validateStep7,
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.error('Onboarding validation errors:', errors.array());
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const {
      // Step 1
      email,
      password,
      name,
      dateOfBirth,
      gender,
      orientation,
      // Step 2
      location,
      // Step 3
      images,
      // Step 4
      ageRange,
      maxDistance,
      genderPreference,
      relationshipGoals,
      // Step 5 (optional)
      bio,
      // Step 6 (optional)
      interests,
      // Step 7 (required)
      prompts,
    } = req.body;

    const step1: OnboardingStep1Data = {
      email,
      password,
      name,
      dateOfBirth: new Date(dateOfBirth),
      gender,
      orientation,
    };

    const step2: OnboardingStep2Data = {
      location: location.coordinates,
    };

    const step3: OnboardingStep3Data = {
      images,
    };

    const step4: OnboardingStep4Data = {
      ageRange,
      maxDistance,
      genderPreference,
      relationshipGoals,
    };

    const step5: OnboardingStep5Data | undefined = bio ? { bio } : undefined;
    const step6: OnboardingStep6Data | undefined = interests ? { interests } : undefined;
    const step7: OnboardingStep7Data = {
      prompts: prompts.map((p: any) => ({
        promptId: p.promptId,
        promptText: p.promptText,
        answer: p.answer,
        displayOrder: p.displayOrder || 0,
      })),
    };

    const result = await OnboardingService.completeOnboarding(
      step1,
      step2,
      step3,
      step4,
      step5,
      step6,
      step7
    );

    res.status(201).json({
      message: 'Onboarding completed successfully',
      token: result.token,
      user: result.user,
    });
  } catch (error: any) {
    console.error('Onboarding error:', error);
    if (error.message.includes('Validation failed')) {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === '23505') {
      return res.status(400).json({ message: 'User already exists' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Save onboarding progress (for step-by-step flow)
router.post('/progress/:userId', async (req: any, res: any) => {
  try {
    const { userId } = req.params;
    const { step, data } = req.body;

    if (!step || step < 1 || step > 6) {
      return res.status(400).json({ message: 'Invalid step number' });
    }

    await OnboardingService.saveOnboardingProgress(userId, step, data);

    res.json({ message: 'Progress saved' });
  } catch (error) {
    console.error('Save progress error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get onboarding progress
router.get('/progress/:userId', async (req: any, res: any) => {
  try {
    const { userId } = req.params;
    const step = await OnboardingService.getOnboardingProgress(userId);

    res.json({ step, canSkip: OnboardingService.canSkipStep(step) });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;

