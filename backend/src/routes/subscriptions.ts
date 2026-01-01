import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth';
import { SubscriptionService } from '../services/subscriptionService';

const router = express.Router();

// Get subscription
router.get('/', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const subscription = await SubscriptionService.getSubscription(userId);
    const features = subscription
      ? SubscriptionService.getFeatures(subscription.tier)
      : SubscriptionService.getFeatures('free');

    res.json({
      subscription,
      features,
    });
  } catch (error: any) {
    console.error('Get subscription error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create subscription (after payment)
router.post('/', authenticateToken, [
  body('tier').isIn(['premium', 'premium_plus']),
  body('paymentProvider').isString(),
  body('paymentProviderSubscriptionId').isString(),
  body('currentPeriodStart').isISO8601(),
  body('currentPeriodEnd').isISO8601(),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.user.id;
    const {
      tier,
      paymentProvider,
      paymentProviderSubscriptionId,
      currentPeriodStart,
      currentPeriodEnd,
      trialStart,
      trialEnd,
      metadata,
    } = req.body;

    const subscription = await SubscriptionService.createSubscription(
      userId,
      tier,
      paymentProvider,
      paymentProviderSubscriptionId,
      new Date(currentPeriodStart),
      new Date(currentPeriodEnd),
      trialStart ? new Date(trialStart) : undefined,
      trialEnd ? new Date(trialEnd) : undefined,
      metadata
    );

    res.status(201).json({
      message: 'Subscription created successfully',
      subscription,
      features: SubscriptionService.getFeatures(tier),
    });
  } catch (error: any) {
    console.error('Create subscription error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Cancel subscription
router.post('/cancel', authenticateToken, [
  body('cancelAtPeriodEnd').optional().isBoolean(),
], async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const { cancelAtPeriodEnd = true } = req.body;

    const subscription = await SubscriptionService.cancelSubscription(
      userId,
      cancelAtPeriodEnd
    );

    res.json({
      message: cancelAtPeriodEnd
        ? 'Subscription will be cancelled at the end of the billing period'
        : 'Subscription cancelled immediately',
      subscription,
    });
  } catch (error: any) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ message: error.message || 'Internal server error' });
  }
});

// Get features
router.get('/features', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const hasPremium = await SubscriptionService.hasPremiumFeatures(userId);
    const hasPremiumPlus = await SubscriptionService.hasPremiumPlusFeatures(userId);

    const tier = hasPremiumPlus ? 'premium_plus' : hasPremium ? 'premium' : 'free';
    const features = SubscriptionService.getFeatures(tier);

    res.json({
      tier,
      features,
    });
  } catch (error: any) {
    console.error('Get features error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Webhook endpoint (for payment providers)
router.post('/webhook/:provider', express.raw({ type: 'application/json' }), async (req: any, res: any) => {
  try {
    const { provider } = req.params;
    
    if (provider !== 'stripe' && provider !== 'revenuecat') {
      return res.status(400).json({ message: 'Invalid provider' });
    }

    // TODO: Verify webhook signature (important for security)
    // For Stripe: verify using stripe.webhooks.constructEvent
    // For RevenueCat: verify using their signature verification

    await SubscriptionService.processWebhook(provider, req.body);

    res.json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;

