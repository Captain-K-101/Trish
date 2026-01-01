import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { router, useLocalSearchParams } from 'expo-router';
import { BrandColors, Gradients, Typography } from '../../constants/theme';

export default function EmailAuth() {
  const params = useLocalSearchParams();
  const mode = params.mode === 'login' ? 'login' : 'signup';
  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const { login, signup } = useAuth();

  useEffect(() => {
    setIsLogin(mode === 'login');
  }, [mode]);

  const getErrorMessage = (error: any): string => {
    // Use improved error message from api.ts if available
    if (error?.userMessage) {
      return error.userMessage;
    }
    if (!error?.response) {
      return 'Unable to connect. Please check your internet connection.';
    }

    const status = error.response.status;
    const message = error.response.data?.message || '';

    if (status === 401) {
      return 'Invalid email or password. Please try again.';
    }
    if (status === 400) {
      if (message.includes('email')) {
        return 'Please enter a valid email address.';
      }
      if (message.includes('password')) {
        return 'Password must be at least 6 characters.';
      }
      return message || 'Please check your information and try again.';
    }
    if (status === 409) {
      return 'An account with this email already exists.';
    }
    if (status >= 500) {
      return 'Server error. Please try again in a moment.';
    }
    return message || 'Something went wrong. Please try again.';
  };

  const handleSubmit = async () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Please enter your email address.');
      return;
    }
    if (!password.trim()) {
      Alert.alert('Password Required', 'Please enter your password.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Password Too Short', 'Password must be at least 6 characters.');
      return;
    }

    // For signup, validate legal checkboxes
    if (!isLogin) {
      if (!termsAccepted || !privacyAccepted) {
        Alert.alert('Required', 'Please accept the Terms of Service and Privacy Policy to continue.');
        return;
      }
    }

    try {
      setLoading(true);
      if (isLogin) {
        await login(email, password);
        router.replace('/(tabs)');
      } else {
        // For signup, we'll handle it in onboarding
        // Store email/password in context or navigate to onboarding
        router.push({
          pathname: '/onboarding',
          params: { email, password, termsAccepted, privacyAccepted, marketingConsent, authMethod: 'email' },
        });
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      const userMessage = getErrorMessage(error);
      Alert.alert(
        isLogin ? 'Login Failed' : 'Sign Up Failed',
        userMessage,
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    router.push('/auth/forgot-password');
  };

  const openTerms = () => {
    // TODO: Replace with actual Terms URL
    Alert.alert('Terms of Service', 'Terms URL will be configured');
  };

  const openPrivacy = () => {
    // TODO: Replace with actual Privacy URL
    Alert.alert('Privacy Policy', 'Privacy URL will be configured');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Gradients.primary}
        style={styles.header}
      >
        <Text style={styles.title}>Trish</Text>
        <Text style={styles.subtitle}>
          {isLogin ? 'Welcome back!' : 'Create your account'}
        </Text>
      </LinearGradient>
      
      <ScrollView style={styles.content}>
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!loading}
            placeholderTextColor="#9CA3AF"
          />
          
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
            placeholderTextColor="#9CA3AF"
          />

          {isLogin && (
            <TouchableOpacity 
              style={styles.forgotPassword} 
              onPress={handleForgotPassword}
            >
              <Text style={styles.forgotPasswordText}>Forgot password?</Text>
            </TouchableOpacity>
          )}

          {!isLogin && (
            <View style={styles.legalSection}>
              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => {
                  setTermsAccepted(prev => !prev);
                }}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
                  {termsAccepted && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>
                  I agree to the{' '}
                  <Text style={styles.link} onPress={openTerms}>Terms of Service</Text>
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => {
                  setPrivacyAccepted(prev => !prev);
                }}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <View style={[styles.checkbox, privacyAccepted && styles.checkboxChecked]}>
                  {privacyAccepted && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>
                  I agree to the{' '}
                  <Text style={styles.link} onPress={openPrivacy}>Privacy Policy</Text>
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => {
                  setMarketingConsent(prev => !prev);
                }}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <View style={[styles.checkbox, marketingConsent && styles.checkboxChecked]}>
                  {marketingConsent && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>
                  I want to receive marketing emails (optional)
                </Text>
              </TouchableOpacity>
            </View>
          )}
          
          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                {isLogin ? 'Login' : 'Sign Up'}
              </Text>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.switchButton} 
            onPress={() => {
              const newMode = !isLogin ? 'login' : 'signup';
              router.setParams({ mode: newMode });
            }}
            disabled={loading}
          >
            <Text style={styles.switchText}>
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Login'}
            </Text>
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
    paddingTop: 100,
    paddingBottom: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: Typography.display,
  },
  subtitle: {
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 8,
    fontFamily: Typography.body,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  form: {
    flex: 1,
    justifyContent: 'center',
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontFamily: 'Inter_400Regular',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 16,
  },
  forgotPasswordText: {
    color: '#E94E87',
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  legalSection: {
    marginBottom: 16,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 4,
    marginRight: 12,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: BrandColors.primary,
    borderColor: BrandColors.primary,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
  },
  link: {
    color: BrandColors.primary,
    textDecorationLine: 'underline',
  },
  button: {
    backgroundColor: BrandColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
    minHeight: 52,
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: Typography.bodyBold,
  },
  switchButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  switchText: {
    color: BrandColors.primary,
    fontSize: 16,
    fontFamily: Typography.body,
  },
});



