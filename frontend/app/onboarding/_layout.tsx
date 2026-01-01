import { Stack } from 'expo-router';
import { OnboardingProvider } from './onboarding-context';

export default function OnboardingLayout() {
  return (
    <OnboardingProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="step1-account" />
        <Stack.Screen name="step2-location" />
        <Stack.Screen name="step3-photos" />
        <Stack.Screen name="step4-preferences" />
        <Stack.Screen name="step5-bio" />
        <Stack.Screen name="step6-interests" />
        <Stack.Screen name="step7-prompts" />
      </Stack>
    </OnboardingProvider>
  );
}

