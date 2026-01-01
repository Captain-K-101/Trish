import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { TouchableOpacity } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { api, getErrorMessage } from '../lib/api';
import ProfileCardStack from '../components/ProfileCardStack';
import { BrandColors, Typography } from '../constants/theme';

export default function ProfilePreview() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      // Get user's own profile as others see it
      const response = await api.get('/auth/me');
      const userData = response.data.user;
      
      console.log('ProfilePreview - User data:', {
        id: userData.id,
        name: userData.name,
        age: userData.age,
        imagesCount: userData.images?.length || 0,
        promptsCount: userData.prompts?.length || 0,
        bio: !!userData.bio,
      });
      
      // Format as profile data for ProfileCardStack
      // ProfileCardStack expects the same format as SingleProfileViewer receives
      const formattedProfile = {
        id: userData.id || userData._id,
        name: userData.name,
        age: userData.age,
        bio: userData.bio || undefined,
        images: Array.isArray(userData.images) 
          ? userData.images
              .filter((img: string) => img && typeof img === 'string' && img.trim().length > 0)
              .map((img: string) => img.trim())
              .filter((img: string) => img.startsWith('http://') || img.startsWith('https://') || img.startsWith('file://') || img.startsWith('content://'))
          : [],
        prompts: Array.isArray(userData.prompts) 
          ? userData.prompts
              .filter((p: any) => p && (p.id || p.promptId) && p.answer && p.answer.trim())
              .map((p: any) => ({
                id: p.id || p.promptId,
                promptId: p.promptId || p.id,
                promptText: p.promptText || p.prompt_text || '',
                answer: p.answer || '',
                displayOrder: p.displayOrder !== undefined ? p.displayOrder : (p.display_order !== undefined ? p.display_order : 0),
              }))
          : [],
        vitals: {
          age: userData.age,
          gender: userData.gender,
          orientation: userData.orientation,
          height: typeof userData.height_cm === 'number' ? userData.height_cm : undefined,
          education: userData.education_level,
          occupation: userData.occupation,
          relationshipGoals: userData.relationship_goals,
          languages: Array.isArray(userData.languages) 
            ? userData.languages 
            : (userData.languages ? [userData.languages] : undefined),
          // Note: distance is not needed for own profile preview
        },
      };
      
      console.log('ProfilePreview - Formatted profile:', {
        id: formattedProfile.id,
        name: formattedProfile.name,
        imagesCount: formattedProfile.images.length,
        promptsCount: formattedProfile.prompts.length,
        bio: !!formattedProfile.bio,
        vitalsKeys: Object.keys(formattedProfile.vitals || {}).length,
        images: formattedProfile.images.slice(0, 3), // First 3 images for debugging
        prompts: formattedProfile.prompts.slice(0, 2).map((p: any) => ({ id: p.id, promptText: p.promptText, hasAnswer: !!p.answer })), // First 2 prompts for debugging
      });
      
      setProfileData(formattedProfile);
    } catch (error: any) {
      console.error('ProfilePreview - Error loading profile:', error);
      Alert.alert('Error', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft size={24} color={BrandColors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Profile Preview</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
        </View>
      </View>
    );
  }

  if (!profileData) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft size={24} color={BrandColors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Profile Preview</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Complete your profile to see preview</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color={BrandColors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Profile Preview</Text>
        <View style={styles.headerRight} />
      </View>
      <View style={styles.content}>
        <ProfileCardStack
          profile={profileData}
          onCardFocusChange={() => {}}
          onLikeCard={() => {}}
          onGiftCard={() => {}}
          likedCards={new Set()}
          giftedCards={new Set()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
  },
  headerRight: {
    width: 40,
  },
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    textAlign: 'center',
  },
});
