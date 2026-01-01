import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useOnboarding } from './onboarding-context';
import { router } from 'expo-router';
import { BrandColors, Gradients, Typography } from '../../constants/theme';

const RELATIONSHIP_GOALS = [
  { value: 'casual', label: 'Casual' },
  { value: 'serious', label: 'Serious Relationship' },
  { value: 'marriage', label: 'Marriage' },
  { value: 'friendship', label: 'Friendship' },
  { value: 'not_sure', label: 'Not Sure' },
] as const;

export default function Step4Preferences() {
  const { data, updateData, setCurrentStep } = useOnboarding();
  const [ageMin, setAgeMin] = useState(data.ageRange?.min?.toString() || '18');
  const [ageMax, setAgeMax] = useState(data.ageRange?.max?.toString() || '35');
  const [maxDistance, setMaxDistance] = useState(data.maxDistance?.toString() || '50');
  const [genderPreference, setGenderPreference] = useState<('male' | 'female' | 'non-binary' | 'all')[]>(
    data.genderPreference || ['all']
  );
  const [relationshipGoals, setRelationshipGoals] = useState(data.relationshipGoals);

  const handleNext = () => {
    const min = parseInt(ageMin);
    const max = parseInt(ageMax);
    const distance = parseInt(maxDistance);

    if (isNaN(min) || isNaN(max) || min < 18 || max > 100) {
      Alert.alert('Error', 'Age range must be between 18 and 100');
      return;
    }
    if (min > max) {
      Alert.alert('Error', 'Minimum age cannot be greater than maximum age');
      return;
    }
    if (isNaN(distance) || distance < 1 || distance > 100) {
      Alert.alert('Error', 'Distance must be between 1 and 100 km');
      return;
    }
    if (!relationshipGoals) {
      Alert.alert('Error', 'Please select your relationship goals');
      return;
    }

    updateData({
      ageRange: { min, max },
      maxDistance: distance,
      genderPreference,
      relationshipGoals,
    });
    setCurrentStep(5);
    router.push('/onboarding/step5-bio');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Gradients.primary}
        style={styles.header}
      >
        <Text style={styles.title}>Your Preferences</Text>
        <Text style={styles.subtitle}>Step 4 of 7</Text>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.label}>Age Range</Text>
        <View style={styles.ageRow}>
          <View style={styles.ageInput}>
            <Text style={styles.ageLabel}>Min</Text>
            <TextInput
              style={styles.input}
              value={ageMin}
              onChangeText={setAgeMin}
              keyboardType="numeric"
              placeholder="18"
            />
          </View>
          <Text style={styles.ageSeparator}>-</Text>
          <View style={styles.ageInput}>
            <Text style={styles.ageLabel}>Max</Text>
            <TextInput
              style={styles.input}
              value={ageMax}
              onChangeText={setAgeMax}
              keyboardType="numeric"
              placeholder="35"
            />
          </View>
        </View>

        <Text style={styles.label}>Maximum Distance (km)</Text>
        <TextInput
          style={styles.input}
          value={maxDistance}
          onChangeText={setMaxDistance}
          keyboardType="numeric"
          placeholder="50"
        />

        <Text style={styles.label}>Looking For</Text>
        <View style={styles.options}>
          {RELATIONSHIP_GOALS.map((goal) => (
            <TouchableOpacity
              key={goal.value}
              style={[styles.option, relationshipGoals === goal.value && styles.optionSelected]}
              onPress={() => setRelationshipGoals(goal.value)}
            >
              <Text style={[styles.optionText, relationshipGoals === goal.value && styles.optionTextSelected]}>
                {goal.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.button} onPress={handleNext}>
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
    paddingBottom: 80,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
    marginTop: 16,
  },
  ageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ageInput: {
    flex: 1,
  },
  ageLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  ageSeparator: {
    fontSize: 20,
    color: '#1F2937',
    marginTop: 20,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  option: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 10,
    marginBottom: 10,
  },
  optionSelected: {
    backgroundColor: '#E94E87',
    borderColor: '#E94E87',
  },
  optionText: {
    fontSize: 14,
    color: '#6B7280',
  },
  optionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  button: {
    backgroundColor: BrandColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 30,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

