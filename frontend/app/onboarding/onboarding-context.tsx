import React, { createContext, useContext, useState, ReactNode } from 'react';

interface OnboardingData {
  // Step 1
  email?: string;
  password?: string;
  name?: string;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'non-binary' | 'prefer_not_to_say';
  orientation?: 'straight' | 'gay' | 'lesbian' | 'bisexual' | 'pansexual' | 'asexual' | 'demisexual' | 'queer' | 'questioning' | 'other';
  
  // Step 2
  location?: { coordinates: [number, number] };
  
  // Step 3
  images?: string[];
  
  // Step 4
  ageRange?: { min: number; max: number };
  maxDistance?: number;
  genderPreference?: ('male' | 'female' | 'non-binary' | 'all')[];
  relationshipGoals?: 'casual' | 'serious' | 'marriage' | 'friendship' | 'not_sure';
  
  // Step 5 (optional)
  bio?: string;
  
  // Step 6 (optional)
  interests?: string[];
  
  // Step 7 (required)
  prompts?: Array<{
    promptId: string;
    promptText: string;
    answer: string;
    displayOrder: number;
  }>;
}

interface OnboardingContextType {
  currentStep: number;
  data: OnboardingData;
  setCurrentStep: (step: number) => void;
  updateData: (stepData: Partial<OnboardingData>) => void;
  reset: () => void;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({});

  const updateData = (stepData: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...stepData }));
  };

  const reset = () => {
    setCurrentStep(1);
    setData({});
  };

  return (
    <OnboardingContext.Provider
      value={{
        currentStep,
        data,
        setCurrentStep,
        updateData,
        reset,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within OnboardingProvider');
  }
  return context;
}

