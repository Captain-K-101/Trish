import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOnboarding } from './onboarding-context';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/api';
import { router } from 'expo-router';
import { BrandColors, Gradients, Typography } from '../../constants/theme';
import LoadingOverlay from '../../components/LoadingOverlay';
import { HapticFeedback } from '../../utils/haptics';
import { urisToBase64, isLocalFile, isRemoteUrl } from '../../utils/imageUtils';

// Available prompt templates
const PROMPT_TEMPLATES = [
  {
    id: 'two_truths_lie',
    text: 'Two truths and a lie',
    placeholder: 'Share two truths and one lie about yourself...',
  },
  {
    id: 'perfect_weekend',
    text: 'My perfect weekend',
    placeholder: 'Describe your ideal weekend...',
  },
  {
    id: 'most_irrational_fear',
    text: 'My most irrational fear',
    placeholder: 'What\'s something you\'re irrationally afraid of?',
  },
  {
    id: 'biggest_risk',
    text: 'The biggest risk I\'ve ever taken',
    placeholder: 'Tell us about a big risk you took...',
  },
  {
    id: 'best_travel_story',
    text: 'My best travel story',
    placeholder: 'Share your favorite travel memory...',
  },
  {
    id: 'dating_dealbreaker',
    text: 'My biggest dating dealbreaker',
    placeholder: 'What\'s something that would be a dealbreaker?',
  },
  {
    id: 'simple_pleasures',
    text: 'My simple pleasures',
    placeholder: 'What are the little things that make you happy?',
  },
  {
    id: 'life_goal',
    text: 'A life goal of mine',
    placeholder: 'What\'s something you want to achieve in life?',
  },
  {
    id: 'unusual_skill',
    text: 'An unusual skill I have',
    placeholder: 'What\'s a unique or unusual skill you possess?',
  },
  {
    id: 'favorite_memory',
    text: 'My favorite memory',
    placeholder: 'Share a favorite memory that makes you smile...',
  },
  {
    id: 'what_i_order',
    text: 'What I order for the table',
    placeholder: 'When dining out, what do you always order?',
  },
  {
    id: 'green_flags',
    text: 'Green flags I look for',
    placeholder: 'What are some positive traits you look for?',
  },
];

export default function Step7Prompts() {
  const { data, updateData, setCurrentStep } = useOnboarding();
  const { setUser, setToken } = useAuth();
  const insets = useSafeAreaInsets();
  const [prompts, setPrompts] = useState<Array<{
    promptId: string;
    promptText: string;
    answer: string;
    displayOrder: number;
  }>>(data.prompts || []);
  const [loading, setLoading] = useState(false);

  const addPrompt = (template: typeof PROMPT_TEMPLATES[0]) => {
    if (prompts.length >= 6) {
      Alert.alert('Limit reached', 'You can add up to 6 prompts');
      return;
    }

    // Check if this prompt is already added
    if (prompts.some(p => p.promptId === template.id)) {
      Alert.alert('Already added', 'You\'ve already added this prompt');
      return;
    }

    HapticFeedback.selection();
    setPrompts([
      ...prompts,
      {
        promptId: template.id,
        promptText: template.text,
        answer: '',
        displayOrder: prompts.length,
      },
    ]);
  };

  const removePrompt = (index: number) => {
    HapticFeedback.selection();
    const updated = prompts.filter((_, i) => i !== index);
    // Reorder displayOrder
    const reordered = updated.map((p, i) => ({ ...p, displayOrder: i }));
    setPrompts(reordered);
  };

  const updateAnswer = (index: number, answer: string) => {
    const updated = [...prompts];
    updated[index].answer = answer;
    setPrompts(updated);
  };

  const handleComplete = async () => {
    // Validate that we have at least 4 prompts with answers
    const completedPrompts = prompts.filter(p => p.answer.trim().length > 0);
    
    if (completedPrompts.length < 4) {
      Alert.alert('Prompts Required', 'Please complete at least 4 prompts to finish your profile');
      return;
    }

    try {
      setLoading(true);
      HapticFeedback.light();
      
      // Update data with prompts
      updateData({ prompts: completedPrompts });

      // Step 3: Convert local file URIs to base64 for upload
      let imageData: string[] = [];
      
      if (data.images && data.images.length > 0) {
        // Check if images are local files that need converting
        const localImages = data.images.filter((img: string) => isLocalFile(img));
        const remoteImages = data.images.filter((img: string) => isRemoteUrl(img));
        
        if (localImages.length > 0) {
          try {
            // Convert local file URIs to base64
            console.log('Converting local images to base64 for upload...');
            const base64Images = await urisToBase64(localImages);
            imageData = [...remoteImages, ...base64Images];
          } catch (uploadError: any) {
            console.error('Error converting images to base64:', uploadError);
            Alert.alert('Upload Error', 'Failed to prepare images for upload. Please try again.');
            setLoading(false);
            return;
          }
        } else {
          // All images are already remote URLs
          imageData = remoteImages;
        }
      } else {
        // No images provided - this should not happen due to validation, but handle it
        imageData = ['https://via.placeholder.com/300'];
      }

      // Complete onboarding by calling API
      const response = await api.post('/onboarding/complete', {
        // Step 1
        email: data.email,
        password: data.password,
        name: data.name,
        dateOfBirth: data.dateOfBirth?.toISOString(),
        gender: data.gender,
        orientation: data.orientation,
        // Step 2
        location: data.location?.coordinates 
          ? { coordinates: data.location.coordinates }
          : { coordinates: [40.7128, -74.0060] }, // Default to NYC
        // Step 3 - send base64 images or URLs (backend will handle upload)
        images: imageData,
        // Step 4 - required, use defaults if missing
        ageRange: data.ageRange || { min: 18, max: 100 },
        maxDistance: data.maxDistance || 50,
        genderPreference: data.genderPreference || ['all'],
        relationshipGoals: data.relationshipGoals || 'not_sure',
        // Step 5 (optional)
        bio: data.bio,
        // Step 6 (optional)
        interests: data.interests || [],
        // Step 7 (required)
        prompts: completedPrompts,
      });

      // Save token and user
      const newToken = response.data.token;
      const newUser = response.data.user;
      
      setToken(newToken);
      setUser(newUser);
      
      // Also save to AsyncStorage directly to ensure it's persisted
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('auth_token', newToken);
      await AsyncStorage.setItem('auth_user', JSON.stringify(newUser));
      
      // Set API default header
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

      // Success feedback
      HapticFeedback.success();
      
      // Navigate to main app (discover tab is the index route)
      router.replace('/(tabs)');
    } catch (error: any) {
      console.error('Onboarding completion error:', error);
      HapticFeedback.error();
      
      const errorMessage = error.response?.data?.message || error.message || 'Failed to complete profile';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const availableTemplates = PROMPT_TEMPLATES.filter(
    template => !prompts.some(p => p.promptId === template.id)
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8F243E', '#6B1A2E']}
        style={styles.header}
      >
        <Text style={styles.title}>Answer Prompts</Text>
        <Text style={styles.subtitle}>Step 7 of 7 • {prompts.filter(p => p.answer.trim()).length}/4 prompts</Text>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(100, insets.bottom + 80) }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.description}>
          Answer at least 4 prompts to help others get to know you better. You can add up to 6 prompts.
        </Text>

        {/* Existing prompts */}
        {prompts.map((prompt, index) => (
          <View key={index} style={styles.promptCard}>
            <View style={styles.promptHeader}>
              <Text style={styles.promptQuestion}>{prompt.promptText}</Text>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removePrompt(index)}
              >
                <Text style={styles.removeButtonText}>×</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.answerInput}
              placeholder="Your answer..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={4}
              value={prompt.answer}
              onChangeText={(text) => updateAnswer(index, text)}
              textAlignVertical="top"
            />
          </View>
        ))}

        {/* Add prompt button */}
        {prompts.length < 6 && (
          <TouchableOpacity
            style={styles.addPromptButton}
            onPress={() => {
              Alert.alert(
                'Add Prompt',
                'Choose a prompt to add',
                [
                  ...availableTemplates.slice(0, 5).map(template => ({
                    text: template.text,
                    onPress: () => addPrompt(template),
                  })),
                  { text: 'Cancel', style: 'cancel' },
                ]
              );
            }}
          >
            <Text style={styles.addPromptButtonText}>+ Add Prompt</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.button,
            prompts.filter(p => p.answer.trim()).length < 4 && styles.buttonDisabled
          ]}
          onPress={handleComplete}
          disabled={prompts.filter(p => p.answer.trim()).length < 4 || loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Completing...' : 'Complete Profile'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {loading && <LoadingOverlay visible={loading} />}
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
    fontFamily: Typography.display,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
    fontFamily: Typography.body,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  description: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 20,
    lineHeight: 24,
    fontFamily: Typography.body,
  },
  promptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  promptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  promptQuestion: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
    fontFamily: Typography.bodyBold,
  },
  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    fontSize: 18,
    color: '#6B7280',
    fontWeight: 'bold',
  },
  answerInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1F2937',
    minHeight: 100,
    fontFamily: Typography.body,
    backgroundColor: '#F9FAFB',
  },
  addPromptButton: {
    borderWidth: 2,
    borderColor: '#8F243E',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  addPromptButtonText: {
    fontSize: 16,
    color: '#8F243E',
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  button: {
    backgroundColor: '#8F243E',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  buttonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: Typography.bodyBold,
  },
});

