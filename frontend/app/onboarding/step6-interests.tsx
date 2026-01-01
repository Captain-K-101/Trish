import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOnboarding } from './onboarding-context';
import { router } from 'expo-router';
import { BrandColors, Gradients, Typography } from '../../constants/theme';
import { HapticFeedback } from '../../utils/haptics';

const INTERESTS = [
  'Music', 'Travel', 'Sports', 'Reading', 'Cooking', 'Movies', 'Gaming',
  'Art', 'Photography', 'Dancing', 'Fitness', 'Yoga', 'Hiking', 'Beach',
  'Food', 'Wine', 'Coffee', 'Technology', 'Fashion', 'Animals', 'Nature',
  'Adventure', 'Comedy', 'Theater', 'Writing', 'Meditation', 'Cycling',
  'Running', 'Swimming', 'Tennis', 'Basketball', 'Soccer', 'Volleyball',
  'Golf', 'Skiing', 'Surfing', 'Camping', 'Fishing', 'Gardening',
];

export default function Step6Interests() {
  const { data, updateData, setCurrentStep } = useOnboarding();
  const insets = useSafeAreaInsets();
  const [selectedInterests, setSelectedInterests] = useState<string[]>(data.interests || []);

  const toggleInterest = (interest: string) => {
    HapticFeedback.selection();
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      if (selectedInterests.length < 10) {
        setSelectedInterests([...selectedInterests, interest]);
      } else {
        HapticFeedback.warning();
        Alert.alert('Limit reached', 'You can select up to 10 interests');
      }
    }
  };

  const handleNext = () => {
    // Update data with interests (even if empty, user can skip)
    updateData({ interests: selectedInterests });
    setCurrentStep(7);
    router.push('/onboarding/step7-prompts');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Gradients.primary}
        style={styles.header}
      >
        <Text style={styles.title}>Your Interests</Text>
        <Text style={styles.subtitle}>Step 6 of 7 • Optional</Text>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={[
          styles.scrollContent, 
          { paddingBottom: Math.max(100, insets.bottom + 80) }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.description}>
          Select your interests to help us find better matches. You can skip this and add interests later.
        </Text>

        <View style={styles.interestsGrid}>
          {INTERESTS.map((interest) => {
            const isSelected = selectedInterests.includes(interest);
            return (
              <TouchableOpacity
                key={interest}
                style={[styles.interestChip, isSelected && styles.interestChipSelected]}
                onPress={() => toggleInterest(interest)}
                accessibilityRole="button"
                accessibilityLabel={`${interest} interest${isSelected ? ', selected' : ''}`}
                accessibilityState={{ selected: isSelected }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={[styles.interestText, isSelected && styles.interestTextSelected]}>
                  {interest}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.selectedCount}>
          {selectedInterests.length} selected (optional)
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={handleNext}
          accessibilityRole="button"
          accessibilityLabel="Next step"
          accessibilityHint="Continue to prompts step"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.buttonText}>Next</Text>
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
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100, // Base padding, will be overridden by inline style with safe area
  },
  description: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 20,
    lineHeight: 24,
  },
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  interestChip: {
    paddingHorizontal: 20,
    paddingVertical: 14, // Increased for better touch target
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 10,
    marginBottom: 10,
    minHeight: 44, // Minimum touch target size
    minWidth: 60, // Minimum width for touch target
    justifyContent: 'center',
    alignItems: 'center',
  },
  interestChipSelected: {
    backgroundColor: '#E94E87',
    borderColor: '#E94E87',
  },
  interestText: {
    fontSize: 14,
    color: '#6B7280',
  },
  interestTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  selectedCount: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#8F243E',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

