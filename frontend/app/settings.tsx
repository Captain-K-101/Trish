import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { api, getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { BrandColors, Typography } from '../constants/theme';

export default function Settings() {
  const params = useLocalSearchParams();
  const anchor = params.anchor as string | undefined;
  const { user, setUser } = useAuth();
  const [pauseState, setPauseState] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (anchor === 'pause') {
      // Scroll to pause section (handled by layout)
    } else if (anchor === 'subscription') {
      // Scroll to subscription section
    } else if (anchor === 'delete-account') {
      // Scroll to delete account section
    }
  }, [anchor]);

  const loadSettings = async () => {
    try {
      setLoadingData(true);
      // Get pause state from user profile or preferences
      const pauseStateValue = (user as any)?.pauseState || false;
      setPauseState(pauseStateValue);
    } catch (error: any) {
      console.error('Error loading settings:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handlePauseToggle = async (value: boolean) => {
    try {
      setLoading(true);
      // Optimistic update
      setPauseState(value);
      
      // TODO: Call API to update pause state
      // const response = await api.put('/auth/settings', { pauseState: value });
      // setUser(response.data.user);
      
      Alert.alert('Success', `Discovery ${value ? 'paused' : 'resumed'}`);
    } catch (error: any) {
      // Revert on error
      setPauseState(!value);
      Alert.alert('Error', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleSubscriptionPress = () => {
    // Navigate to subscription management
    Alert.alert('Subscription', 'Subscription management coming soon');
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              // TODO: Call API to delete account
              // await api.delete('/auth/account');
              Alert.alert('Account Deleted', 'Your account has been deleted.');
              // Logout and redirect to login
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
          <Text style={styles.title}>Settings</Text>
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
        <Text style={styles.title}>Settings</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACCOUNT</Text>
          
          {/* Pause Discovery */}
          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Pause discovery</Text>
              <Text style={styles.settingSubtitle}>
                {pauseState ? 'Your profile is hidden from others' : 'Your profile is visible to others'}
              </Text>
            </View>
            <Switch
              value={pauseState}
              onValueChange={handlePauseToggle}
              disabled={loading}
              trackColor={{ false: '#E5E7EB', true: BrandColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Subscription */}
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={handleSubscriptionPress}
            activeOpacity={0.7}
          >
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Subscription</Text>
              <Text style={styles.settingSubtitle}>
                {(user as any)?.subscription_tier === 'premium' ? 'Premium' : 'Free'}
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          {/* Delete Account */}
          <TouchableOpacity 
            style={[styles.settingRow, styles.dangerRow]}
            onPress={handleDeleteAccount}
            activeOpacity={0.7}
          >
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, styles.dangerText]}>Delete account</Text>
              <Text style={styles.settingSubtitle}>
                Permanently delete your account and all data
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
});
