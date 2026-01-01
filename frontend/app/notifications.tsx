import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { api, getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { BrandColors, Typography } from '../constants/theme';

interface NotificationPreferences {
  newMatches: boolean;
  newMessages: boolean;
  giftReceived: boolean;
  profileViews: boolean;
  likes: boolean;
}

export default function Notifications() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    newMatches: true,
    newMessages: true,
    giftReceived: true,
    profileViews: true,
    likes: true,
  });

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      setLoadingData(true);
      // TODO: Load from API
      // const response = await api.get('/auth/notification-preferences');
      // setPreferences(response.data.preferences);
      
      // For now, use defaults
      const savedPrefs = (user as any)?.notificationPreferences;
      if (savedPrefs) {
        setPreferences(savedPrefs);
      }
    } catch (error: any) {
      console.error('Error loading preferences:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleToggle = async (key: keyof NotificationPreferences, value: boolean) => {
    try {
      setLoading(true);
      const newPreferences = { ...preferences, [key]: value };
      setPreferences(newPreferences);
      
      // TODO: Save to API
      // await api.put('/auth/notification-preferences', { preferences: newPreferences });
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
      // await api.put('/auth/notification-preferences', { preferences });
      Alert.alert('Success', 'Notification preferences updated');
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
          <Text style={styles.title}>Notifications</Text>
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
        <Text style={styles.title}>Notifications</Text>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          <Text style={styles.saveButton}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>NOTIFICATIONS</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>New matches</Text>
              <Text style={styles.settingSubtitle}>Get notified when someone likes you back</Text>
            </View>
            <Switch
              value={preferences.newMatches}
              onValueChange={(value) => handleToggle('newMatches', value)}
              disabled={loading}
              trackColor={{ false: '#E5E7EB', true: BrandColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>New messages</Text>
              <Text style={styles.settingSubtitle}>Get notified when you receive a message</Text>
            </View>
            <Switch
              value={preferences.newMessages}
              onValueChange={(value) => handleToggle('newMessages', value)}
              disabled={loading}
              trackColor={{ false: '#E5E7EB', true: BrandColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Gift received</Text>
              <Text style={styles.settingSubtitle}>Get notified when someone sends you a gift</Text>
            </View>
            <Switch
              value={preferences.giftReceived}
              onValueChange={(value) => handleToggle('giftReceived', value)}
              disabled={loading}
              trackColor={{ false: '#E5E7EB', true: BrandColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Profile views</Text>
              <Text style={styles.settingSubtitle}>Get notified when someone views your profile</Text>
            </View>
            <Switch
              value={preferences.profileViews}
              onValueChange={(value) => handleToggle('profileViews', value)}
              disabled={loading}
              trackColor={{ false: '#E5E7EB', true: BrandColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Likes</Text>
              <Text style={styles.settingSubtitle}>Get notified when someone likes your profile</Text>
            </View>
            <Switch
              value={preferences.likes}
              onValueChange={(value) => handleToggle('likes', value)}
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
