import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/api';
import { router } from 'expo-router';
import { Typography, BrandColors } from '../../constants/theme';
import { 
  Settings, 
  Image as ImageIcon, 
  MessageCircle, 
  User, 
  Sliders, 
  PauseCircle, 
  Gift, 
  Truck, 
  Lock, 
  Receipt, 
  Shield, 
  Bell, 
  Ban, 
  HelpCircle,
  ChevronRight
} from 'lucide-react-native';

// Calculate missing items based on profile completion
const calculateMissingItems = (user: any): string[] => {
  const missing: string[] = [];
  
  // Check photos (minimum 6 required)
  if (!user?.images || user.images.length < 6) {
    missing.push('Photos');
  }
  
  // Check prompts (minimum 4 required)
  if (!user?.prompts || user.prompts.length < 4) {
    missing.push('Prompts');
  }
  
  // Check about/bio
  if (!user?.bio || user.bio.trim().length === 0) {
    missing.push('About');
  }
  
  // Check basics (age, location, etc.)
  if (!user?.age || !user?.location) {
    missing.push('Basics');
  }
  
  // Check verification
  if (!user?.isVerified) {
    missing.push('Verification');
  }
  
  return missing;
};

// Get completion callout body text based on missing items priority
const getCompletionCalloutBody = (missingItems: string[]): string => {
  if (missingItems.includes('Photos')) {
    return 'Add at least 2 more photos to complete your profile.';
  } else if (missingItems.includes('Prompts')) {
    return 'Answer 3 prompts so people can start better conversations.';
  } else if (missingItems.includes('About')) {
    return 'Add a short \'About\' section to help people understand you faster.';
  } else if (missingItems.includes('Basics')) {
    return 'Fill in your basics to improve match quality.';
  } else if (missingItems.includes('Verification')) {
    return 'Verify your profile to build trust.';
  }
  return '';
};

// Get completion callout anchor based on missing items priority
const getCompletionCalloutAnchor = (missingItems: string[]): string => {
  if (missingItems.includes('Photos')) {
    return 'photos';
  } else if (missingItems.includes('Prompts')) {
    return 'prompts';
  } else if (missingItems.includes('About')) {
    return 'about';
  }
  return '';
};

// Settings Row Component
interface SettingsRowProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress: () => void;
  showDivider?: boolean;
}

const SettingsRow: React.FC<SettingsRowProps> = ({ icon, title, subtitle, onPress, showDivider = true }) => {
  return (
    <>
      <TouchableOpacity 
        style={styles.settingsRow} 
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.settingsRowIcon}>
          {icon}
        </View>
        <View style={styles.settingsRowText}>
          <Text style={styles.settingsRowTitle}>{title}</Text>
          {subtitle && (
            <Text style={styles.settingsRowSubtitle}>{subtitle}</Text>
          )}
        </View>
        <ChevronRight size={16} color="#9CA3AF" />
      </TouchableOpacity>
      {showDivider && <View style={styles.divider} />}
    </>
  );
};

// Section Header Component
interface SectionHeaderProps {
  title: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title }) => {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
    </View>
  );
};

export default function ProfileHub() {
  const { user, setUser, token } = useAuth();
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    loadProfileData();
  }, [token]);

  const loadProfileData = async () => {
    if (!token) {
      setLoadingProfile(false);
      return;
    }

    try {
      setLoadingProfile(true);
      const response = await api.get('/auth/me');
      if (response.data.user) {
        setUser(response.data.user);
      }
    } catch (error: any) {
      console.error('Error loading profile:', error);
      if (error.response?.status === 500 || error.response?.status === 0) {
        Alert.alert('Error', 'Could not load profile data. Please check your connection.');
      } else if (error.response?.status !== 401 && error.response?.status !== 404) {
        Alert.alert('Error', 'Could not load profile data');
      }
    } finally {
      setLoadingProfile(false);
    }
  };

  // Calculate profile data
  const completionPercent = user?.profile_completion_percentage ?? 0;
  const missingItems = user ? calculateMissingItems(user) : [];
  const displayName = user?.name || 'Your profile';
  const age = user?.age;
  // Get first valid image URL - prioritize http/https URLs
  let avatarUrl = null;
  if (user?.images && Array.isArray(user.images) && user.images.length > 0) {
    // First try to find an http/https URL
    const httpUrl = user.images.find((img: string) => 
      img && 
      typeof img === 'string' && 
      img.trim() && 
      (img.startsWith('http://') || img.startsWith('https://'))
    );
    // Fallback to first image if no http URL found
    avatarUrl = httpUrl || user.images[0];
  }
  
  console.log('ProfileHub - Avatar URL:', {
    hasImages: !!user?.images,
    imagesCount: user?.images?.length || 0,
    avatarUrl,
    firstImage: user?.images?.[0],
    allImages: user?.images,
  });
  
  // Subscription state (placeholder - update when backend provides this)
  const subscriptionState = (user as any)?.subscriptionState || 'FREE';
  
  // Account state (placeholder - update when backend provides this)
  const pauseState = (user as any)?.pauseState || false;
  
  // Gifting state (placeholder - update when backend provides this)
  const shippingConfigured = (user as any)?.shippingConfigured || false;
  const giftPrivacyConfigured = (user as any)?.giftPrivacyConfigured || false;
  
  // Notifications state (placeholder - update when backend provides this)
  const notificationsEnabled = (user as any)?.notificationsEnabled !== false; // Default to true
  
  // Navigation handlers
  const handleSettingsPress = () => {
    try {
      router.push('/settings');
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };
  
  const handleSubscriptionBadgePress = () => {
    try {
      router.push('/settings?anchor=subscription');
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };
  
  const handleViewProfile = () => {
    try {
      router.push('/profile-preview');
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };
  
  const handleEditProfile = () => {
    try {
      router.push('/profile-editor');
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };
  
  const handleCompleteProfile = () => {
    try {
      const anchor = getCompletionCalloutAnchor(missingItems);
      if (anchor) {
        router.push(`/profile-editor?anchor=${anchor}`);
      } else {
        router.push('/profile-editor');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };
  
  const handleRowPress = (route: string, anchor?: string) => {
    try {
      if (anchor) {
        router.push(`${route}?anchor=${anchor}`);
      } else {
        router.push(route);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };
  
  // Get avatar initial
  const getAvatarInitial = () => {
    if (displayName && displayName !== 'Your profile') {
      return displayName.charAt(0).toUpperCase();
    }
    return '?';
  };
  
  // Loading state
  if (loadingProfile) {
    return (
      <View style={styles.container}>
        <View style={styles.appBar}>
          <Text style={styles.appBarTitle}>Profile</Text>
          <View style={styles.appBarRight} />
        </View>
        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Skeleton placeholders */}
          <View style={styles.skeletonAvatar} />
          <View style={styles.skeletonName} />
          <View style={styles.skeletonProgress} />
          <View style={styles.skeletonButton} />
          <View style={styles.skeletonButton} />
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <View key={i} style={styles.skeletonRow} />
          ))}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* App Bar */}
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>Profile</Text>
        <TouchableOpacity 
          onPress={handleSettingsPress}
          style={styles.appBarRight}
          activeOpacity={0.7}
        >
          <Settings size={24} color={BrandColors.textPrimary} />
        </TouchableOpacity>
      </View>
      
      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Block */}
        <View style={styles.headerBlock}>
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            {avatarUrl ? (
            <Image
                source={{ uri: avatarUrl }} 
              style={styles.avatar}
                onError={(error) => {
                  console.error('Profile avatar image error:', error);
                }}
                defaultSource={require('../../assets/logo.png')}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitial}>{getAvatarInitial()}</Text>
              </View>
            )}
          </View>
          
          {/* Name Line with Subscription Badge */}
          <View style={styles.nameRow}>
            <Text style={styles.nameText}>
              {displayName}{age ? `, ${age}` : ''}
            </Text>
            <TouchableOpacity
              onPress={handleSubscriptionBadgePress}
              style={[
                styles.subscriptionBadge,
                subscriptionState === 'PREMIUM' ? styles.subscriptionBadgePremium : styles.subscriptionBadgeFree
              ]}
              activeOpacity={0.7}
            >
              <Text style={[
                styles.subscriptionBadgeText,
                subscriptionState === 'PREMIUM' && styles.subscriptionBadgeTextPremium
              ]}>
                {subscriptionState === 'PREMIUM' ? 'Premium' : 'Free'}
              </Text>
            </TouchableOpacity>
        </View>

          {/* Secondary Line */}
          <Text style={styles.secondaryLine}>
            Manage your profile, preferences, and account
          </Text>
          
          {/* Completion Indicator */}
          <View style={styles.completionRow}>
            <Text style={styles.completionLabel}>Profile completion</Text>
            <Text style={styles.completionValue}>{completionPercent}%</Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View 
              style={[
                styles.progressBarFill, 
                { width: `${completionPercent}%` }
              ]} 
            />
          </View>
          </View>

        {/* Primary CTAs */}
        <View style={styles.ctaContainer}>
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={handleViewProfile}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[BrandColors.primary, BrandColors.primaryDark]}
              style={styles.primaryButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.primaryButtonText}>View Profile</Text>
            </LinearGradient>
          </TouchableOpacity>
          
              <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleEditProfile}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>Edit Profile</Text>
              </TouchableOpacity>
        </View>
        
        {/* Completion Callout */}
        {completionPercent < 80 && (
          <View style={styles.completionCallout}>
            <Text style={styles.completionCalloutTitle}>Boost your matches</Text>
            <Text style={styles.completionCalloutBody}>
              {getCompletionCalloutBody(missingItems)}
            </Text>
              <TouchableOpacity
              onPress={handleCompleteProfile}
              activeOpacity={0.7}
            >
              <Text style={styles.completionCalloutCTA}>Complete profile</Text>
              </TouchableOpacity>
            </View>
          )}
        
        {/* Secondary Options List */}
        
        {/* GROUP 1: Profile */}
        <SectionHeader title="PROFILE" />
        <View style={styles.settingsGroup}>
          <SettingsRow
            icon={<ImageIcon size={24} color={BrandColors.textPrimary} />}
            title="Photos"
            subtitle={missingItems.includes('Photos') ? 'Incomplete' : undefined}
            onPress={() => handleRowPress('/profile-editor', 'photos')}
          />
          <SettingsRow
            icon={<MessageCircle size={24} color={BrandColors.textPrimary} />}
            title="Prompts"
            subtitle={missingItems.includes('Prompts') ? 'Incomplete' : undefined}
            onPress={() => handleRowPress('/profile-editor', 'prompts')}
          />
          <SettingsRow
            icon={<User size={24} color={BrandColors.textPrimary} />}
            title="About me"
            subtitle={missingItems.includes('About') ? 'Incomplete' : undefined}
            onPress={() => handleRowPress('/profile-editor', 'about')}
            showDivider={false}
          />
        </View>

        {/* GROUP 2: Dating */}
        <SectionHeader title="DATING" />
        <View style={styles.settingsGroup}>
          <SettingsRow
            icon={<Sliders size={24} color={BrandColors.textPrimary} />}
            title="Dating preferences"
            onPress={() => handleRowPress('/preferences')}
          />
          <SettingsRow
            icon={<PauseCircle size={24} color={BrandColors.textPrimary} />}
            title="Pause discovery"
            subtitle={pauseState ? 'Paused' : 'Active'}
            onPress={() => handleRowPress('/settings', 'pause')}
            showDivider={false}
          />
                </View>
        
        {/* GROUP 3: Gifting */}
        <SectionHeader title="GIFTING" />
        <View style={styles.settingsGroup}>
          <SettingsRow
            icon={<Gift size={24} color={BrandColors.textPrimary} />}
            title="Gifting preferences"
            onPress={() => handleRowPress('/gifting-preferences')}
          />
          <SettingsRow
            icon={<Truck size={24} color={BrandColors.textPrimary} />}
            title="Shipping & delivery"
            subtitle={shippingConfigured ? 'Set' : 'Not set'}
            onPress={() => handleRowPress('/shipping-delivery')}
          />
          <SettingsRow
            icon={<Lock size={24} color={BrandColors.textPrimary} />}
            title="Gift privacy"
            subtitle={giftPrivacyConfigured ? 'On' : 'Off'}
            onPress={() => handleRowPress('/gift-privacy')}
          />
          <SettingsRow
            icon={<Receipt size={24} color={BrandColors.textPrimary} />}
            title="Gift history"
            onPress={() => handleRowPress('/gift-history')}
            showDivider={false}
          />
        </View>

        {/* GROUP 4: Account & support */}
        <SectionHeader title="ACCOUNT & SUPPORT" />
        <View style={styles.settingsGroup}>
          <SettingsRow
            icon={<Shield size={24} color={BrandColors.textPrimary} />}
            title="Account & privacy"
            onPress={() => handleRowPress('/account-privacy')}
          />
          <SettingsRow
            icon={<Bell size={24} color={BrandColors.textPrimary} />}
            title="Notifications"
            subtitle={notificationsEnabled ? 'On' : 'Off'}
            onPress={() => handleRowPress('/notifications')}
          />
          <SettingsRow
            icon={<Ban size={24} color={BrandColors.textPrimary} />}
            title="Blocked users"
            onPress={() => handleRowPress('/blocked-users')}
          />
          <SettingsRow
            icon={<HelpCircle size={24} color={BrandColors.textPrimary} />}
            title="Help & support"
            onPress={() => handleRowPress('/help-support')}
            showDivider={false}
          />
        </View>

        {/* Bottom padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  appBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
  },
  appBarTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
  },
  appBarRight: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  headerBlock: {
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  avatarContainer: {
    marginBottom: 8,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontSize: 24,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  nameText: {
    fontSize: 20,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
    marginRight: 8,
  },
  subscriptionBadge: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 12,
  },
  subscriptionBadgePremium: {
    backgroundColor: BrandColors.accent,
  },
  subscriptionBadgeFree: {
    backgroundColor: '#E5E7EB',
  },
  subscriptionBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: BrandColors.textPrimary,
    fontFamily: Typography.body,
  },
  subscriptionBadgeTextPremium: {
    color: '#FFFFFF',
  },
  secondaryLine: {
    fontSize: 14,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    marginBottom: 12,
  },
  completionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  completionLabel: {
    fontSize: 14,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
  },
  completionValue: {
    fontSize: 14,
    color: BrandColors.textPrimary,
    fontFamily: Typography.body,
    fontWeight: '500',
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 20,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: BrandColors.primary,
    borderRadius: 2,
  },
  ctaContainer: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  primaryButton: {
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  primaryButtonGradient: {
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: Typography.bodyBold,
  },
  secondaryButton: {
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BrandColors.primary,
    backgroundColor: 'transparent',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.primary,
    fontFamily: Typography.bodyBold,
  },
  completionCallout: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    padding: 12,
    borderRadius: 16,
    backgroundColor: BrandColors.background,
    borderWidth: 1,
    borderColor: BrandColors.primaryLight,
  },
  completionCalloutTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
    marginBottom: 4,
  },
  completionCalloutBody: {
    fontSize: 14,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    marginBottom: 8,
  },
  completionCalloutCTA: {
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.primary,
    fontFamily: Typography.bodyBold,
  },
  sectionHeader: {
    paddingTop: 20,
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  sectionHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingsGroup: {
    backgroundColor: '#FFFFFF',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 16,
  },
  settingsRowIcon: {
    width: 24,
    height: 24,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsRowText: {
    flex: 1,
  },
  settingsRowTitle: {
    fontSize: 16,
    fontWeight: '400',
    color: BrandColors.textPrimary,
    fontFamily: Typography.body,
  },
  settingsRowSubtitle: {
    fontSize: 14,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginLeft: 52,
  },
  bottomPadding: {
    height: 20,
  },
  // Skeleton styles
  skeletonAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F3F4F6',
    marginBottom: 8,
  },
  skeletonName: {
    width: '60%',
    height: 20,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    marginBottom: 4,
  },
  skeletonProgress: {
    width: '100%',
    height: 4,
    backgroundColor: '#F3F4F6',
    borderRadius: 2,
    marginBottom: 20,
  },
  skeletonButton: {
    width: '100%',
    height: 44,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    marginBottom: 12,
  },
  skeletonRow: {
    height: 56,
    backgroundColor: '#F3F4F6',
    marginBottom: 1,
    borderRadius: 0,
  },
});
