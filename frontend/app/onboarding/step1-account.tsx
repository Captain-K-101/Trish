import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useOnboarding } from './onboarding-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { BrandColors, Gradients, Typography } from '../../constants/theme';
import { HapticFeedback } from '../../utils/haptics';

const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
] as const;

const ORIENTATIONS = [
  { value: 'straight', label: 'Straight' },
  { value: 'gay', label: 'Gay' },
  { value: 'lesbian', label: 'Lesbian' },
  { value: 'bisexual', label: 'Bisexual' },
  { value: 'pansexual', label: 'Pansexual' },
  { value: 'asexual', label: 'Asexual' },
  { value: 'demisexual', label: 'Demisexual' },
  { value: 'queer', label: 'Queer' },
  { value: 'questioning', label: 'Questioning' },
  { value: 'other', label: 'Other' },
] as const;

export default function Step1Account() {
  const params = useLocalSearchParams();
  const authMethod = params.authMethod as string || 'email'; // Default to 'email' if not specified
  const { user } = useAuth();
  const { data, updateData, setCurrentStep } = useOnboarding();
  // Initialize email and password from params, data, or user - params take priority
  // Use empty string as initial state, then update in useEffect when params are available
  const [email, setEmail] = useState(data.email || user?.email || '');
  const [password, setPassword] = useState(data.password || '');
  const [name, setName] = useState(data.name || user?.name || '');
  const [dateOfBirth, setDateOfBirth] = useState(data.dateOfBirth?.toISOString().split('T')[0] || '');
  const [gender, setGender] = useState(data.gender);
  const [orientation, setOrientation] = useState(data.orientation);

  // Pre-fill data from params or user - this runs when params become available
  useEffect(() => {
    // Always update from params if they exist (params take priority)
    if (params.email) {
      const paramEmail = params.email as string;
      setEmail(paramEmail);
      console.log('Setting email from params:', paramEmail);
    }
    if (params.password) {
      const paramPassword = params.password as string;
      setPassword(paramPassword);
      console.log('Setting password from params');
    }
    if (authMethod === 'social' && user) {
      setName(user.name || '');
      if (user.email && !user.email.includes('@trish.temp')) {
        setEmail(user.email);
      }
    }
  }, [params.email, params.password, authMethod, user]);

  const handleNext = () => {
    // Get email and password values (for email auth method)
    let trimmedEmail = '';
    let trimmedPassword = '';
    
    // Email/password only required for email auth
    if (authMethod !== 'phone' && authMethod !== 'social') {
      // Get email from state, params, or data - prioritize state
      // The TextInput value shows the email, so use state first, then params
      // IMPORTANT: If email state is empty but params.email exists, use params.email
      const emailToValidate = email || (params.email as string) || data.email || '';
      trimmedEmail = emailToValidate.trim();
      const currentPassword = (password || params.password as string) || data.password || '';
      trimmedPassword = currentPassword.trim();
      
      // Debug: Log what we're validating
      console.log('Email validation:', { 
        emailState: email, 
        paramsEmail: params.email,
        dataEmail: data.email,
        emailToValidate,
        trimmedEmail,
        hasAt: trimmedEmail.includes('@'),
        length: trimmedEmail.length
      });
      
      // More lenient email validation - just check for @ and minimum length
      // If trimmedEmail is empty or doesn't have @, it's invalid
      if (!trimmedEmail || trimmedEmail.length < 3 || !trimmedEmail.includes('@')) {
        Alert.alert('Error', `Please enter a valid email address.`);
        return;
      }
      
      if (!trimmedPassword || trimmedPassword.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters');
        return;
      }
    }

    if (!name || name.length < 2) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    if (!dateOfBirth) {
      Alert.alert('Error', 'Please enter your date of birth');
      return;
    }
    const dob = new Date(dateOfBirth);
    const age = new Date().getFullYear() - dob.getFullYear();
    if (age < 18 || age > 100) {
      Alert.alert('Error', 'You must be between 18 and 100 years old');
      return;
    }
    if (!gender) {
      Alert.alert('Error', 'Please select your gender');
      return;
    }
    if (!orientation) {
      Alert.alert('Error', 'Please select your orientation');
      return;
    }

    // Use the validated email and password (already validated above)
    updateData({
      email: authMethod !== 'phone' ? trimmedEmail : undefined,
      password: authMethod !== 'phone' && authMethod !== 'social' ? trimmedPassword : undefined,
      name,
      dateOfBirth: dob,
      gender,
      orientation,
    });
    setCurrentStep(2);
    router.push('/onboarding/step2-location');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Gradients.primary}
        style={styles.header}
      >
        <Text style={styles.title}>Create Your Account</Text>
        <Text style={styles.subtitle}>Step 1 of 7</Text>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          {authMethod !== 'phone' && authMethod !== 'social' && (
            <>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                value={email || (params.email as string) || ''}
                onChangeText={(text) => {
                  console.log('Email changed to:', text);
                  setEmail(text);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />

              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="At least 6 characters"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
              />
            </>
          )}

          {authMethod === 'social' && user?.email && !user.email.includes('@trish.temp') && (
            <>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[styles.input, styles.inputDisabled]}
                value={email}
                editable={false}
                placeholderTextColor="#9CA3AF"
              />
            </>
          )}

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Your name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <Text style={styles.label}>Date of Birth</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={dateOfBirth}
            onChangeText={setDateOfBirth}
            keyboardType="default"
          />

          <Text style={styles.label}>Gender</Text>
          <View style={styles.options}>
            {GENDERS.map((g) => (
              <TouchableOpacity
                key={g.value}
                style={[styles.option, gender === g.value && styles.optionSelected]}
                onPress={() => {
                  HapticFeedback.selection();
                  setGender(g.value);
                }}
                accessibilityRole="button"
                accessibilityLabel={`${g.label} gender${gender === g.value ? ', selected' : ''}`}
                accessibilityState={{ selected: gender === g.value }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={[styles.optionText, gender === g.value && styles.optionTextSelected]}>
                  {g.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Orientation</Text>
          <View style={styles.options}>
            {ORIENTATIONS.map((o) => (
              <TouchableOpacity
                key={o.value}
                style={[styles.option, orientation === o.value && styles.optionSelected]}
                onPress={() => {
                  HapticFeedback.selection();
                  setOrientation(o.value);
                }}
                accessibilityRole="button"
                accessibilityLabel={`${o.label} orientation${orientation === o.value ? ', selected' : ''}`}
                accessibilityState={{ selected: orientation === o.value }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={[styles.optionText, orientation === o.value && styles.optionTextSelected]}>
                  {o.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity 
            style={styles.button} 
            onPress={() => {
              HapticFeedback.light();
              handleNext();
            }}
            accessibilityRole="button"
            accessibilityLabel="Next step"
            accessibilityHint="Continue to location step"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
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
  form: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inputDisabled: {
    backgroundColor: '#F3F4F6',
    color: '#6B7280',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  option: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 10,
    marginBottom: 10,
    minHeight: 44,
    minWidth: 60,
    justifyContent: 'center',
    alignItems: 'center',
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

