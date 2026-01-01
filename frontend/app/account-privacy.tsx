import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, ActivityIndicator, TextInput } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { api, getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { BrandColors, Typography } from '../constants/theme';

export default function AccountPrivacy() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  
  // Privacy settings
  const [profileVisibility, setProfileVisibility] = useState('public');
  const [showAge, setShowAge] = useState(true);
  const [showLocation, setShowLocation] = useState(true);
  const [showLastSeen, setShowLastSeen] = useState(true);
  
  // Account settings
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoadingData(true);
      // TODO: Load from API
      // For now, use defaults
      const savedSettings = (user as any)?.privacySettings;
      if (savedSettings) {
        setProfileVisibility(savedSettings.profileVisibility || 'public');
        setShowAge(savedSettings.showAge !== false);
        setShowLocation(savedSettings.showLocation !== false);
        setShowLastSeen(savedSettings.showLastSeen !== false);
      }
    } catch (error: any) {
      console.error('Error loading settings:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSavePrivacy = async () => {
    try {
      setLoading(true);
      const privacySettings = {
        profileVisibility,
        showAge,
        showLocation,
        showLastSeen,
      };
      
      // TODO: Save to API
      // await api.put('/auth/privacy-settings', { privacySettings });
      Alert.alert('Success', 'Privacy settings updated');
    } catch (error: any) {
      Alert.alert('Error', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all password fields');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }
    
    if (newPassword.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters');
      return;
    }

    try {
      setLoading(true);
      // TODO: Call API
      // await api.put('/auth/change-password', { currentPassword, newPassword });
      Alert.alert('Success', 'Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      Alert.alert('Error', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleChangeEmail = async () => {
    if (!newEmail) {
      Alert.alert('Error', 'Please enter a new email address');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    try {
      setLoading(true);
      // TODO: Call API
      // await api.put('/auth/change-email', { newEmail });
      Alert.alert('Success', 'Email change request sent. Please check your email.');
      setNewEmail('');
    } catch (error: any) {
      Alert.alert('Error', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivateAccount = () => {
    Alert.alert(
      'Deactivate Account',
      'Are you sure you want to deactivate your account? You can reactivate it later by logging in.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Deactivate',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              // TODO: Call API
              // await api.put('/auth/deactivate');
              Alert.alert('Account Deactivated', 'Your account has been deactivated.');
              // Logout
            } catch (error: any) {
              Alert.alert('Error', getErrorMessage(error));
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  if (loadingData) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Account & Privacy</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={BrandColors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Account & Privacy</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Privacy Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PRIVACY</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Show age</Text>
              <Text style={styles.settingSubtitle}>Display your age on your profile</Text>
            </View>
            <Switch
              value={showAge}
              onValueChange={setShowAge}
              disabled={loading}
              trackColor={{ false: '#E5E7EB', true: BrandColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Show location</Text>
              <Text style={styles.settingSubtitle}>Display your location on your profile</Text>
            </View>
            <Switch
              value={showLocation}
              onValueChange={setShowLocation}
              disabled={loading}
              trackColor={{ false: '#E5E7EB', true: BrandColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Show last seen</Text>
              <Text style={styles.settingSubtitle}>Show when you were last active</Text>
            </View>
            <Switch
              value={showLastSeen}
              onValueChange={setShowLastSeen}
              disabled={loading}
              trackColor={{ false: '#E5E7EB', true: BrandColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSavePrivacy}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>Save Privacy Settings</Text>
          </TouchableOpacity>
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACCOUNT</Text>
          
          {/* Change Password */}
          <View style={styles.formSection}>
            <Text style={styles.formTitle}>Change Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Current password"
              placeholderTextColor={BrandColors.textSecondary}
              secureTextEntry
              value={currentPassword}
              onChangeText={setCurrentPassword}
            />
            <TextInput
              style={styles.input}
              placeholder="New password"
              placeholderTextColor={BrandColors.textSecondary}
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TextInput
              style={styles.input}
              placeholder="Confirm new password"
              placeholderTextColor={BrandColors.textSecondary}
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleChangePassword}
              disabled={loading}
            >
              <Text style={styles.actionButtonText}>Change Password</Text>
            </TouchableOpacity>
          </View>

          {/* Change Email */}
          <View style={styles.formSection}>
            <Text style={styles.formTitle}>Change Email</Text>
            <TextInput
              style={styles.input}
              placeholder="New email address"
              placeholderTextColor={BrandColors.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
              value={newEmail}
              onChangeText={setNewEmail}
            />
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleChangeEmail}
              disabled={loading}
            >
              <Text style={styles.actionButtonText}>Change Email</Text>
            </TouchableOpacity>
          </View>

          {/* Deactivate Account */}
          <TouchableOpacity
            style={[styles.settingRow, styles.dangerRow]}
            onPress={handleDeactivateAccount}
            activeOpacity={0.7}
          >
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, styles.dangerText]}>Deactivate account</Text>
              <Text style={styles.settingSubtitle}>
                Temporarily deactivate your account
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
  },
  headerRight: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  dangerRow: {
    borderBottomWidth: 0,
  },
  settingContent: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '400',
    color: BrandColors.textPrimary,
    fontFamily: Typography.body,
    marginBottom: 4,
  },
  dangerText: {
    color: BrandColors.error,
  },
  settingSubtitle: {
    fontSize: 14,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
  },
  chevron: {
    fontSize: 24,
    color: BrandColors.textSecondary,
  },
  saveButton: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    paddingVertical: 12,
    backgroundColor: BrandColors.primary,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: Typography.bodyBold,
  },
  formSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: BrandColors.textPrimary,
    fontFamily: Typography.body,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionButton: {
    paddingVertical: 12,
    backgroundColor: BrandColors.primary,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: Typography.bodyBold,
  },
});
