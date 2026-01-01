import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, ImageBackground, Platform } from 'react-native';
import { router } from 'expo-router';
import { Phone, Mail } from 'lucide-react-native';
import { BrandColors, Gradients, Typography } from '../constants/theme';

export default function AuthLanding() {
  const handlePhoneSignup = () => {
    router.push('/auth/phone-signup');
  };

  const handleEmailSignup = () => {
    router.push('/auth/email?mode=signup');
  };

  const handleGoogleSignup = () => {
    // Will implement OAuth flow
    router.push('/auth/social-callback?provider=google');
  };

  const handleAppleSignup = () => {
    // Will implement OAuth flow
    router.push('/auth/social-callback?provider=apple');
  };

  const handleLogin = () => {
    router.push('/auth/email?mode=login');
  };

  const openTerms = () => {
    // TODO: Replace with actual Terms URL
    Linking.openURL('https://example.com/terms');
  };

  const openPrivacy = () => {
    // TODO: Replace with actual Privacy URL
    Linking.openURL('https://example.com/privacy');
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=800&q=80' }}
        style={styles.backgroundImage}
        blurRadius={20}
      >
        <View style={styles.overlay} />
        
        <View style={styles.content}>
          {/* Logo and Tagline */}
          <View style={styles.brandSection}>
            <Text style={styles.brandName}>Trish</Text>
            <Text style={styles.tagline}>Designed to be meaningful.</Text>
          </View>

          {/* Legal Text */}
          <View style={styles.legalSection}>
            <Text style={styles.legalText}>
              By tapping 'Sign in' / 'Create account', you agree to our{' '}
              <Text style={styles.link} onPress={openTerms}>Terms of Service</Text>.
              {'\n'}Learn how we process your data in our{' '}
              <Text style={styles.link} onPress={openPrivacy}>Privacy Policy</Text>
              {' '}and{' '}
              <Text style={styles.link} onPress={openPrivacy}>Cookies Policy</Text>.
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.createAccountButton} 
              onPress={handleEmailSignup}
            >
              <Text style={styles.createAccountText}>Create account</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.signInButton} 
              onPress={handleLogin}
            >
              <Text style={styles.signInText}>Sign in</Text>
            </TouchableOpacity>
          </View>

          {/* SSO Circular Buttons */}
          <View style={styles.ssoContainer}>
            <TouchableOpacity 
              style={styles.ssoButton} 
              onPress={handlePhoneSignup}
            >
              <Phone size={24} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.ssoButton} 
              onPress={handleEmailSignup}
            >
              <Mail size={24} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.ssoButton, styles.googleSsoButton]} 
              onPress={handleGoogleSignup}
            >
              <Text style={styles.googleSsoText}>G</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.ssoButton, styles.appleSsoButton]} 
              onPress={handleAppleSignup}
            >
              <Text style={styles.appleSsoText}>🍎</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.footerLeft}>
              <Text style={styles.footerIcon}>T</Text>
              <Text style={styles.footerText}>Trish</Text>
            </View>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    justifyContent: 'space-between',
  },
  brandSection: {
    alignItems: 'center',
    marginTop: 100,
    marginBottom: 60,
  },
  brandName: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: Typography.display,
    marginBottom: 12,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 18,
    color: '#FFFFFF',
    fontFamily: Typography.body,
    fontWeight: '300',
    letterSpacing: 0.5,
    opacity: 0.95,
  },
  legalSection: {
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  legalText: {
    fontSize: 11,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 16,
    fontFamily: Typography.body,
    opacity: 0.9,
  },
  link: {
    textDecorationLine: 'underline',
    opacity: 1,
  },
  actionButtons: {
    gap: 12,
    marginBottom: 32,
  },
  createAccountButton: {
    backgroundColor: BrandColors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  createAccountText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  signInButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '400',
    fontFamily: Typography.body,
  },
  ssoContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  ssoButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  googleSsoButton: {
    backgroundColor: '#FFFFFF',
  },
  appleSsoButton: {
    backgroundColor: '#000000',
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  googleSsoText: {
    color: '#1F2937',
    fontSize: 20,
    fontWeight: 'bold',
  },
  appleSsoText: {
    fontSize: 24,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 20,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footerIcon: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: Typography.display,
    opacity: 0.9,
  },
  footerText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: Typography.body,
    opacity: 0.8,
  },
});



