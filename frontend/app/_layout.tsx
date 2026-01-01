import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../contexts/AuthContext';

export default function RootLayout() {
  // System fonts don't need loading - they're always available

  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="auth-landing" />
        <Stack.Screen name="auth/email" />
        <Stack.Screen name="auth/phone-signup" />
        <Stack.Screen name="auth/phone-signup-otp" />
        <Stack.Screen name="auth/phone-login" />
        <Stack.Screen name="auth/phone-login-otp" />
        <Stack.Screen name="auth/forgot-password" />
        <Stack.Screen name="auth/reset-password" />
        <Stack.Screen name="auth/social-callback" />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="chat/[conversationId]" options={{ headerShown: false }} />
        <Stack.Screen name="preferences" options={{ headerShown: false }} />
        <Stack.Screen name="profile-preview" options={{ headerShown: false }} />
        <Stack.Screen name="profile-editor" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen name="gifting-preferences" options={{ headerShown: false }} />
        <Stack.Screen name="shipping-delivery" options={{ headerShown: false }} />
        <Stack.Screen name="gift-privacy" options={{ headerShown: false }} />
        <Stack.Screen name="gift-history" options={{ headerShown: false }} />
        <Stack.Screen name="account-privacy" options={{ headerShown: false }} />
        <Stack.Screen name="notifications" options={{ headerShown: false }} />
        <Stack.Screen name="blocked-users" options={{ headerShown: false }} />
        <Stack.Screen name="help-support" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </AuthProvider>
  );
} 