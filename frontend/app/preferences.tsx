import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Switch } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { ArrowLeft, Lock } from 'lucide-react-native';
import { router } from 'expo-router';
import { Typography } from '../constants/theme';

export default function PreferencesScreen() {
  const { user, setUser, token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  
  // Member preferences
  const [genderPreference, setGenderPreference] = useState('all');
  const [neighborhood, setNeighborhood] = useState('');
  const [maxDistance, setMaxDistance] = useState('50');
  const [ageMin, setAgeMin] = useState('18');
  const [ageMax, setAgeMax] = useState('100');
  const [ageDealBreaker, setAgeDealBreaker] = useState(false);
  const [distanceDealBreaker, setDistanceDealBreaker] = useState(false);
  const [ethnicity, setEthnicity] = useState('all');
  const [religion, setReligion] = useState('all');
  const [relationshipType, setRelationshipType] = useState('all');
  
  // Subscription tier (placeholder - will come from user object)
  const subscriptionTier = (user as any)?.subscription_tier || 'free';
  const isPremium = subscriptionTier === 'premium' || subscriptionTier === 'premium_plus';

  useEffect(() => {
    loadPreferences();
  }, [token]);

  const loadPreferences = async () => {
    if (!token) {
      setLoadingData(false);
      return;
    }

    try {
      setLoadingData(true);
      // TODO: Add API endpoint to fetch preferences
      // For now, use user preferences if available
      if (user?.preferences) {
        setAgeMin(user.preferences.ageRange?.min?.toString() || '18');
        setAgeMax(user.preferences.ageRange?.max?.toString() || '100');
        setMaxDistance(user.preferences.maxDistance?.toString() || '50');
      }
    } catch (error: any) {
      console.error('Error loading preferences:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const updateData = {
        preferences: {
          ageRange: {
            min: parseInt(ageMin),
            max: parseInt(ageMax),
            dealBreaker: ageDealBreaker,
          },
          maxDistance: {
            value: parseInt(maxDistance),
            dealBreaker: distanceDealBreaker,
          },
          genderPreference,
          ethnicity,
          religion,
          relationshipType,
        },
      };

      const response = await api.put('/auth/profile', updateData);
      setUser(response.data.user);
      Alert.alert('Success', 'Preferences updated successfully');
      router.back();
    } catch (err: any) {
      console.error('Error updating preferences:', err);
      const message = err.response?.data?.message || 'Unable to update preferences. Please try again.';
      Alert.alert('Update Failed', message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = () => {
    router.push('/(tabs)/wallet');
  };

  if (loadingData) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#8F243E', '#6B1A2E']}
          style={styles.header}
        >
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Dating preferences</Text>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8F243E" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8F243E', '#6B1A2E']}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dating preferences</Text>
        <View style={styles.headerRight} />
      </LinearGradient>
      
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Member Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Member preferences</Text>
          
          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>I'm interested in</Text>
            <View style={styles.optionsRow}>
              {['Women', 'Men', 'Everyone'].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    genderPreference === option.toLowerCase() && styles.optionButtonSelected,
                  ]}
                  onPress={() => setGenderPreference(option.toLowerCase())}
                >
                  <Text
                    style={[
                      styles.optionText,
                      genderPreference === option.toLowerCase() && styles.optionTextSelected,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>My neighbourhood</Text>
            <TextInput
              style={styles.input}
              value={neighborhood}
              onChangeText={setNeighborhood}
              placeholder="Enter your neighborhood"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.preferenceRow}>
            <View style={styles.preferenceRowHeader}>
              <Text style={styles.preferenceLabel}>Maximum distance</Text>
              <View style={styles.dealBreakerContainer}>
                <Text style={styles.dealBreakerLabel}>Deal-breaker</Text>
                <Switch
                  value={distanceDealBreaker}
                  onValueChange={setDistanceDealBreaker}
                  trackColor={{ false: '#E5E7EB', true: '#8F243E' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
            <TextInput
              style={styles.input}
              value={maxDistance}
              onChangeText={setMaxDistance}
              placeholder="50"
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
            />
            <Text style={styles.inputHint}>mi</Text>
          </View>

          <View style={styles.preferenceRow}>
            <View style={styles.preferenceRowHeader}>
              <Text style={styles.preferenceLabel}>Age range</Text>
              <View style={styles.dealBreakerContainer}>
                <Text style={styles.dealBreakerLabel}>Deal-breaker</Text>
                <Switch
                  value={ageDealBreaker}
                  onValueChange={setAgeDealBreaker}
                  trackColor={{ false: '#E5E7EB', true: '#8F243E' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
            <View style={styles.ageRangeRow}>
              <TextInput
                style={[styles.input, styles.ageInput]}
                value={ageMin}
                onChangeText={setAgeMin}
                placeholder="18"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
              <Text style={styles.ageSeparator}>-</Text>
              <TextInput
                style={[styles.input, styles.ageInput]}
                value={ageMax}
                onChangeText={setAgeMax}
                placeholder="100"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>

          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Ethnicity</Text>
            <TouchableOpacity style={styles.selectButton}>
              <Text style={styles.selectButtonText}>{ethnicity === 'all' ? 'Open to all' : ethnicity}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Religion</Text>
            <TouchableOpacity style={styles.selectButton}>
              <Text style={styles.selectButtonText}>{religion === 'all' ? 'Open to all' : religion}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Relationship type</Text>
            <TouchableOpacity style={styles.selectButton}>
              <Text style={styles.selectButtonText}>{relationshipType === 'all' ? 'Open to all' : relationshipType}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Subscriber Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subscriber preferences</Text>
          
          {!isPremium && (
            <View style={styles.upgradeBox}>
              <TouchableOpacity style={styles.upgradeButton} onPress={handleUpgrade}>
                <Text style={styles.upgradeButtonText}>Upgrade</Text>
              </TouchableOpacity>
              <Text style={styles.upgradeText}>Fine-tune your preferences with a subscription.</Text>
            </View>
          )}

          {/* Locked preferences */}
          {[
            'Height',
            'Dating Intentions',
            'Children',
            'Family plans',
            'Drugs',
            'Smoking',
            'Marijuana',
            'Drinking',
            'Politics',
            'Education',
          ].map((pref) => (
            <TouchableOpacity
              key={pref}
              style={styles.lockedPreferenceRow}
              onPress={!isPremium ? handleUpgrade : undefined}
              disabled={isPremium}
            >
              <Text style={styles.lockedPreferenceLabel}>{pref}</Text>
              <View style={styles.lockedPreferenceRight}>
                <Text style={styles.lockedPreferenceValue}>Open to all</Text>
                {!isPremium && <Lock size={16} color="#9CA3AF" />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={loading}>
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>Save Preferences</Text>
          )}
        </TouchableOpacity>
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
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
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
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 20,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontFamily: Typography.bodyBold,
  },
  preferenceRow: {
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 16,
  },
  preferenceRowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  preferenceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
    fontFamily: Typography.bodyBold,
  },
  dealBreakerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dealBreakerLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: Typography.body,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  optionButtonSelected: {
    backgroundColor: '#8F243E',
    borderColor: '#8F243E',
  },
  optionText: {
    fontSize: 14,
    color: '#1F2937',
    fontFamily: Typography.body,
  },
  optionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#FFFFFF',
    fontFamily: Typography.body,
  },
  inputHint: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    fontFamily: Typography.body,
  },
  ageRangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ageInput: {
    flex: 1,
  },
  ageSeparator: {
    fontSize: 18,
    color: '#1F2937',
    fontFamily: Typography.body,
  },
  selectButton: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#FFFFFF',
  },
  selectButtonText: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: Typography.body,
  },
  upgradeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#8F243E',
  },
  upgradeButton: {
    backgroundColor: '#8F243E',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 12,
  },
  upgradeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  upgradeText: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    fontFamily: Typography.body,
  },
  lockedPreferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    opacity: 0.6,
  },
  lockedPreferenceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    fontFamily: Typography.bodyBold,
  },
  lockedPreferenceRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lockedPreferenceValue: {
    fontSize: 16,
    color: '#6B7280',
    fontFamily: Typography.body,
  },
  saveButton: {
    backgroundColor: '#8F243E',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 20,
    marginTop: 32,
    marginBottom: 20,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
});

