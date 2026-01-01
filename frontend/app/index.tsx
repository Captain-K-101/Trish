import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import Constants from 'expo-constants';
import { BrandColors, Gradients, Typography } from '../constants/theme';
import { initializeApiUrls } from '../lib/api';

export default function Index() {
  const { user, isInitialized } = useAuth();
  const [showLoading, setShowLoading] = useState(true);

  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'index.tsx:useEffect',message:'Index useEffect called',data:{hasConstants:typeof Constants!=='undefined',expoConfigExtra:typeof Constants!=='undefined'?Constants.expoConfig?.extra:undefined,processEnv:typeof process!=='undefined'?{apiUrl:process.env?.EXPO_PUBLIC_API_URL,socketUrl:process.env?.EXPO_PUBLIC_SOCKET_URL}:undefined},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    // Initialize API URLs on app start
    initializeApiUrls().catch(console.error);

    // Wait for auth to initialize before navigating
    if (isInitialized) {
      const timer = setTimeout(() => {
        setShowLoading(false);
        try {
          if (user) {
            if (user.isOnboardingCompleted === false) {
              console.log('Navigating to onboarding');
              router.replace('/onboarding');
            } else {
              console.log('Navigating to tabs');
              router.replace('/(tabs)');
            }
          } else {
            console.log('Navigating to auth landing');
            router.replace('/auth-landing');
          }
        } catch (error) {
          console.error('Navigation error:', error);
          setTimeout(() => router.replace('/auth-landing'), 100);
        }
      }, 1500); // Show splash for at least 1.5 seconds

      return () => clearTimeout(timer);
    }
  }, [isInitialized, user]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Gradients.primary}
        style={styles.gradient}
      >
        <Image 
          source={require('../assets/monochrome_minimalist_logo_icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>Trish</Text>
        <Text style={styles.tagline}>Match. Chat. Connect.</Text>
        {showLoading && (
          <ActivityIndicator 
            size="large" 
            color="#FFFFFF" 
            style={styles.spinner}
          />
        )}
        <Text style={styles.version}>v{Constants.expoConfig?.version || '1.0.0'}</Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 24,
    // No tintColor - use the logo as-is from brandkit
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: Typography.display,
  },
  tagline: {
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 8,
    fontFamily: Typography.body,
    opacity: 0.9,
  },
  spinner: {
    marginTop: 40,
  },
  version: {
    position: 'absolute',
    bottom: 40,
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.6,
    fontFamily: Typography.body,
  },
});
