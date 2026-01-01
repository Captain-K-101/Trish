import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

// Complete web browser authentication
WebBrowser.maybeCompleteAuthSession();

export default function SocialCallback() {
  const params = useLocalSearchParams();
  const provider = params.provider as string;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { setToken, setUser } = useAuth();

  useEffect(() => {
    handleSocialAuth();
  }, []);

  const handleSocialAuth = async () => {
    try {
      setLoading(true);

      if (provider === 'google') {
        await handleGoogleAuth();
      } else if (provider === 'apple') {
        await handleAppleAuth();
      } else {
        throw new Error('Invalid provider');
      }
    } catch (err: any) {
      console.error('Social auth error:', err);
      setError(err.message || 'Authentication failed');
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      // Configure Google OAuth
      const redirectUri = AuthSession.makeRedirectUri({ useProxy: true });
      const clientId = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '';

      if (!clientId) {
        throw new Error('Google Client ID not configured');
      }

      // Request authentication
      const request = new AuthSession.AuthRequest({
        clientId,
        scopes: ['openid', 'profile', 'email'],
        redirectUri,
        responseType: AuthSession.ResponseType.Token,
      });

      const result = await request.promptAsync({
        authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
      });

      if (result.type === 'success') {
        const { access_token } = result.params;

        // Send token to backend for verification
        const response = await api.post('/auth/social/google', {
          token: access_token,
        });

        const { token, user } = response.data;
        setToken(token);
        setUser(user);

        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.setItem('auth_token', token);
        await AsyncStorage.setItem('auth_user', JSON.stringify(user));
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // Navigate to onboarding (social users still need DOB/age gate)
        router.replace({
          pathname: '/onboarding',
          params: { authMethod: 'social', provider: 'google' },
        });
      } else {
        throw new Error('Google authentication cancelled or failed');
      }
    } catch (err: any) {
      throw new Error(`Google auth failed: ${err.message}`);
    }
  };

  const handleAppleAuth = async () => {
    try {
      // Apple Sign In
      const credential = await AuthSession.startAsync({
        authUrl: 'https://appleid.apple.com/auth/authorize',
        returnUrl: AuthSession.makeRedirectUri({ useProxy: true }),
      });

      if (credential.type === 'success') {
        const { id_token } = credential.params;

        // Send token to backend
        const response = await api.post('/auth/social/apple', {
          token: id_token,
        });

        const { token, user } = response.data;
        setToken(token);
        setUser(user);

        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.setItem('auth_token', token);
        await AsyncStorage.setItem('auth_user', JSON.stringify(user));
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        router.replace({
          pathname: '/onboarding',
          params: { authMethod: 'social', provider: 'apple' },
        });
      } else {
        throw new Error('Apple authentication cancelled or failed');
      }
    } catch (err: any) {
      throw new Error(`Apple auth failed: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={BrandColors.primary} />
        <Text style={styles.message}>Authenticating with {provider}...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
        <Text style={styles.message} onPress={() => router.back()}>
          Go back
        </Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  message: {
    marginTop: 20,
    fontSize: 16,
    color: '#6B7280',
    fontFamily: 'Inter_400Regular',
  },
  error: {
    fontSize: 18,
    color: '#EF4444',
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
    marginBottom: 20,
  },
});



