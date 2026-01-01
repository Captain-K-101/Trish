import { supabase } from '../config/supabase';
import { Subscription } from '../types/supabase';
import { UserService } from './userService';

export class SubscriptionService {
  // Get subscription for user
  static async getSubscription(userId: string): Promise<Subscription | null> {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data as Subscription;
  }

  // Create subscription
  static async createSubscription(
    userId: string,
    tier: 'premium' | 'premium_plus',
    paymentProvider: string,
    paymentProviderSubscriptionId: string,
    currentPeriodStart: Date,
    currentPeriodEnd: Date,
    trialStart?: Date,
    trialEnd?: Date,
    metadata?: Record<string, any>
  ): Promise<Subscription> {
    const { data, error } = await supabase
      .from('subscriptions')
      .insert({
        user_id: userId,
        tier,
        status: 'active',
        payment_provider: paymentProvider,
        payment_provider_subscription_id: paymentProviderSubscriptionId,
        current_period_start: currentPeriodStart.toISOString(),
        current_period_end: currentPeriodEnd.toISOString(),
        trial_start: trialStart?.toISOString(),
        trial_end: trialEnd?.toISOString(),
        metadata,
      })
      .select()
      .single();

    if (error) throw error;

    // Update user subscription tier
    await UserService.update(userId, {
      subscriptionTier: tier,
    });

    return data as Subscription;
  }

  // Update subscription
  static async updateSubscription(
    userId: string,
    updateData: Partial<Subscription>
  ): Promise<Subscription> {
    const update: any = { ...updateData };

    // Convert dates
    if (update.currentPeriodStart) {
      update.current_period_start = update.currentPeriodStart instanceof Date
        ? update.currentPeriodStart.toISOString()
        : update.currentPeriodStart;
      delete update.currentPeriodStart;
    }
    if (update.currentPeriodEnd) {
      update.current_period_end = update.currentPeriodEnd instanceof Date
        ? update.currentPeriodEnd.toISOString()
        : update.currentPeriodEnd;
      delete update.currentPeriodEnd;
    }
    if (update.trialStart) {
      update.trial_start = update.trialStart instanceof Date
        ? update.trialStart.toISOString()
        : update.trialStart;
      delete update.trialStart;
    }
    if (update.trialEnd) {
      update.trial_end = update.trialEnd instanceof Date
        ? update.trialEnd.toISOString()
        : update.trialEnd;
      delete update.trialEnd;
    }
    if (update.cancelledAt) {
      update.cancelled_at = update.cancelledAt instanceof Date
        ? update.cancelledAt.toISOString()
        : update.cancelledAt;
      delete update.cancelledAt;
    }

    const { data, error } = await supabase
      .from('subscriptions')
      .update(update)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    // Update user tier if status changed
    if (update.status === 'cancelled' || update.status === 'expired') {
      await UserService.update(userId, {
        subscriptionTier: 'free',
      });
    } else if (update.tier) {
      await UserService.update(userId, {
        subscriptionTier: update.tier,
      });
    }

    return data as Subscription;
  }

  // Cancel subscription
  static async cancelSubscription(
    userId: string,
    cancelAtPeriodEnd: boolean = true
  ): Promise<Subscription> {
    const subscription = await this.getSubscription(userId);
    
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    return await this.updateSubscription(userId, {
      cancel_at_period_end: cancelAtPeriodEnd,
      cancelled_at: new Date().toISOString(),
      status: cancelAtPeriodEnd ? 'active' : 'cancelled',
    } as any);
  }

  // Check if user has premium features
  static async hasPremiumFeatures(userId: string): Promise<boolean> {
    const subscription = await this.getSubscription(userId);
    
    if (!subscription) return false;
    
    return subscription.status === 'active' && 
           (subscription.tier === 'premium' || subscription.tier === 'premium_plus');
  }

  // Check if user has premium plus features
  static async hasPremiumPlusFeatures(userId: string): Promise<boolean> {
    const subscription = await this.getSubscription(userId);
    
    if (!subscription) return false;
    
    return subscription.status === 'active' && subscription.tier === 'premium_plus';
  }

  // Get subscription features
  static getFeatures(tier: 'free' | 'premium' | 'premium_plus'): {
    unlimitedSwipes: boolean;
    seeLikes: boolean;
    advancedFilters: boolean;
    readReceipts: boolean;
    undoLastSwipe: boolean;
    boostProfile: boolean;
    incognitoMode: boolean;
    idVerification: boolean;
    unlimitedSuperLikes: boolean;
    profileInsights: boolean;
    travelMode: boolean;
    prioritySupport: boolean;
  } {
    const baseFeatures = {
      unlimitedSwipes: false,
      seeLikes: false,
      advancedFilters: false,
      readReceipts: false,
      undoLastSwipe: false,
      boostProfile: false,
      incognitoMode: false,
      idVerification: false,
      unlimitedSuperLikes: false,
      profileInsights: false,
      travelMode: false,
      prioritySupport: false,
    };

    if (tier === 'free') {
      return baseFeatures;
    }

    if (tier === 'premium') {
      return {
        ...baseFeatures,
        unlimitedSwipes: true,
        seeLikes: true,
        advancedFilters: true,
        readReceipts: true,
        undoLastSwipe: true,
        boostProfile: true,
        incognitoMode: true,
      };
    }

    // premium_plus
    return {
      unlimitedSwipes: true,
      seeLikes: true,
      advancedFilters: true,
      readReceipts: true,
      undoLastSwipe: true,
      boostProfile: true,
      incognitoMode: true,
      idVerification: true,
      unlimitedSuperLikes: true,
      profileInsights: true,
      travelMode: true,
      prioritySupport: true,
    };
  }

  // Process webhook (Stripe/RevenueCat)
  static async processWebhook(
    provider: 'stripe' | 'revenuecat',
    event: any
  ): Promise<void> {
    // TODO: Implement webhook processing based on provider
    // This is a placeholder - implement based on your payment provider

    switch (provider) {
      case 'stripe':
        await this.processStripeWebhook(event);
        break;
      case 'revenuecat':
        await this.processRevenueCatWebhook(event);
        break;
    }
  }

  // Process Stripe webhook
  private static async processStripeWebhook(event: any): Promise<void> {
    // TODO: Implement Stripe webhook processing
    // Handle events: subscription.created, subscription.updated, subscription.deleted, etc.
  }

  // Process RevenueCat webhook
  private static async processRevenueCatWebhook(event: any): Promise<void> {
    // TODO: Implement RevenueCat webhook processing
    // Handle events: INITIAL_PURCHASE, RENEWAL, CANCELLATION, etc.
  }
}

