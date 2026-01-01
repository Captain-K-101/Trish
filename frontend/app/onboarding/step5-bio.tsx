import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useOnboarding } from './onboarding-context';
import { router } from 'expo-router';
import { BrandColors, Gradients, Typography } from '../../constants/theme';

export default function Step5Bio() {
  const { data, updateData, setCurrentStep } = useOnboarding();
  const [bio, setBio] = useState(data.bio || '');

  const handleNext = () => {
    updateData({ bio: bio.trim() || undefined });
    setCurrentStep(6);
    router.push('/onboarding/step6-interests');
  };

  const handleSkip = () => {
    updateData({ bio: undefined });
    setCurrentStep(6);
    router.push('/onboarding/step6-interests');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Gradients.primary}
        style={styles.header}
      >
        <Text style={styles.title}>Tell Us About Yourself</Text>
        <Text style={styles.subtitle}>Step 5 of 7 • Optional</Text>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.description}>
          Write a short bio to help others get to know you. You can skip this and add it later.
        </Text>

        <TextInput
          style={styles.textArea}
          placeholder="Share a bit about yourself, your interests, what you're looking for..."
          value={bio}
          onChangeText={setBio}
          multiline
          numberOfLines={6}
          maxLength={500}
          textAlignVertical="top"
        />

        <Text style={styles.charCount}>{bio.length}/500</Text>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipButtonText}>Skip for Now</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={handleNext}>
            <Text style={styles.buttonText}>Next</Text>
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
    paddingBottom: 80,
  },
  description: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 20,
    lineHeight: 24,
  },
  textArea: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 150,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'right',
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 30,
    marginBottom: 30,
    paddingHorizontal: 0,
  },
  skipButton: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  skipButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  button: {
    flex: 1,
    backgroundColor: '#E94E87',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

