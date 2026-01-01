import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { api, getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { BrandColors, Typography } from '../constants/theme';

interface GiftingPreferences {
  autoAcceptGifts: boolean;
  giftNotifications: boolean;
  giftVisibility: boolean;
}

export default function GiftingPreferences() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [preferences, setPreferences] = useState<GiftingPreferences>({
    autoAcceptGifts: false,
    giftNotifications: true,
    giftVisibility: true,
  });

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      setLoadingData(true);
      // TODO: Load from API
      // const response = await api.get('/auth/gifting-preferences');
      // setPreferences(response.data.preferences);
      
      const savedPrefs = (user as any)?.giftingPreferences;
      if (savedPrefs) {
        setPreferences(savedPrefs);
      }
    } catch (error: any) {
      console.error('Error loading preferences:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleToggle = async (key: keyof GiftingPreferences, value: boolean) => {
    try {
      setLoading(true);
      const newPreferences = { ...preferences, [key]: value };
      setPreferences(newPreferences);
      
      // TODO: Save to API
      // await api.put('/auth/gifting-preferences', { preferences: newPreferences });
    } catch (error: any) {
      // Revert on error
      setPreferences(prev => ({ ...prev, [key]: !value }));
      Alert.alert('Error', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      // TODO: Save all preferences
      // await api.put('/auth/gifting-preferences', { preferences });
      Alert.alert('Success', 'Gifting preferences updated');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Gifting Preferences</Text>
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
        <Text style={styles.title}>Gifting Preferences</Text>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          <Text style={styles.saveButton}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>GIFT SETTINGS</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Auto-accept gifts</Text>
              <Text style={styles.settingSubtitle}>
                Automatically accept gifts from others
              </Text>
            </View>
            <Switch
              value={preferences.autoAcceptGifts}
              onValueChange={(value) => handleToggle('autoAcceptGifts', value)}
              disabled={loading}
              trackColor={{ false: '#E5E7EB', true: BrandColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Gift notifications</Text>
              <Text style={styles.settingSubtitle}>
                Get notified when you receive a gift
              </Text>
            </View>
            <Switch
              value={preferences.giftNotifications}
              onValueChange={(value) => handleToggle('giftNotifications', value)}
              disabled={loading}
              trackColor={{ false: '#E5E7EB', true: BrandColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Gift visibility</Text>
              <Text style={styles.settingSubtitle}>
                Show received gifts on your profile
              </Text>
            </View>
            <Switch
              value={preferences.giftVisibility}
              onValueChange={(value) => handleToggle('giftVisibility', value)}
              disabled={loading}
              trackColor={{ false: '#E5E7EB', true: BrandColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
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
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.primary,
    fontFamily: Typography.bodyBold,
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
  settingSubtitle: {
    fontSize: 14,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
  },
});
