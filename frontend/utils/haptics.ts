import * as Haptics from 'expo-haptics';

/**
 * Haptic feedback utilities for better user experience
 */

export const HapticFeedback = {
  /**
   * Light impact feedback (for button presses, selections)
   */
  light: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {
      // Silently fail if haptics not available
    });
  },

  /**
   * Medium impact feedback (for important actions)
   */
  medium: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {
      // Silently fail if haptics not available
    });
  },

  /**
   * Heavy impact feedback (for errors, confirmations)
   */
  heavy: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {
      // Silently fail if haptics not available
    });
  },

  /**
   * Success notification feedback
   */
  success: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {
      // Silently fail if haptics not available
    });
  },

  /**
   * Warning notification feedback
   */
  warning: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {
      // Silently fail if haptics not available
    });
  },

  /**
   * Error notification feedback
   */
  error: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {
      // Silently fail if haptics not available
    });
  },

  /**
   * Selection feedback (for toggles, switches)
   */
  selection: () => {
    Haptics.selectionAsync().catch(() => {
      // Silently fail if haptics not available
    });
  },
};

