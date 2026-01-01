import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { router, useLocalSearchParams } from 'expo-router';
import { Typography } from '../constants/theme';
import { ArrowLeft } from 'lucide-react-native';
import PhotoManager from '../components/PhotoManager';
import PromptManager, { Prompt } from '../components/PromptManager';
import SectionHeader from '../components/SectionHeader';
import ProfileDetailRow, { VisibilityType } from '../components/ProfileDetailRow';

export default function ProfileEditor() {
  const { user, setUser, token } = useAuth();
  const params = useLocalSearchParams();
  const [editing, setEditing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  
  // Get anchor from query params to scroll to specific section
  const anchor = params.anchor as string | undefined;
  
  // Profile data state
  const [photos, setPhotos] = useState<Array<{ uri: string; id?: string; isHidden?: boolean }>>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [topPhotoEnabled, setTopPhotoEnabled] = useState(false);
  
  // Section expansion state
  const [identifyExpanded, setIdentifyExpanded] = useState(true);
  const [vibeExpanded, setVibeExpanded] = useState(false);
  const [vicesExpanded, setVicesExpanded] = useState(false);
  
  // Visibility settings
  const [visibilitySettings, setVisibilitySettings] = useState<Record<string, VisibilityType>>({});
  
  useEffect(() => {
    loadProfileData();
  }, [token]);
  
  useEffect(() => {
    if (user) {
      console.log('ProfileEditor - User images:', {
        hasImages: !!user.images,
        imagesCount: user.images?.length || 0,
        firstImage: user.images?.[0],
        allImages: user.images,
      });
      if (user.images && user.images.length > 0) {
        // Filter out invalid/placeholder URLs and map to Photo format
        const validPhotos = user.images
          .filter((uri: string) => {
            if (!uri || typeof uri !== 'string') return false;
            const trimmed = uri.trim();
            if (trimmed.length === 0) return false;
            // Accept HTTP/HTTPS URLs, file://, content://, or Supabase storage URLs
            return trimmed.startsWith('http://') || 
                   trimmed.startsWith('https://') || 
                   trimmed.startsWith('file://') || 
                   trimmed.startsWith('content://');
          })
          .map((uri: string, index: number) => ({ 
            uri: uri.trim(), 
            id: `photo-${index}` 
          }));
        console.log('ProfileEditor - Valid photos:', validPhotos.length, validPhotos.map(p => p.uri.substring(0, 50)));
        setPhotos(validPhotos);
      } else {
        setPhotos([]);
      }
      loadPrompts();
    }
  }, [user]);
  
  // Scroll to anchor section when component mounts
  useEffect(() => {
    if (anchor) {
      // Expand relevant section based on anchor
      if (anchor === 'photos') {
        // Photos section is always visible, no need to expand
      } else if (anchor === 'prompts') {
        // Prompts section is always visible, no need to expand
      } else if (anchor === 'about') {
        setIdentifyExpanded(true);
      }
    }
  }, [anchor]);
  
  const loadProfileData = async () => {
    if (!token) {
      setLoadingProfile(false);
      return;
    }
    
    try {
      setLoadingProfile(true);
      const response = await api.get('/auth/me');
      if (response.data.user) {
        setUser(response.data.user);
      }
    } catch (error: any) {
      console.error('Error loading profile:', error);
      if (error.response?.status === 500 || error.response?.status === 0) {
        Alert.alert('Error', 'Could not load profile data. Please check your connection.');
      } else if (error.response?.status !== 401 && error.response?.status !== 404) {
        Alert.alert('Error', 'Could not load profile data');
      }
    } finally {
      setLoadingProfile(false);
    }
  };
  
  const loadPrompts = async () => {
    if (!user) return;
    
    try {
      const userPrompts = (user as any).prompts;
      if (userPrompts && Array.isArray(userPrompts)) {
        setPrompts(userPrompts.map((p: any) => ({
          id: p.id,
          promptId: p.promptId,
          promptText: p.promptText,
          answer: p.answer,
          displayOrder: p.displayOrder || 0,
        })));
      } else {
        setPrompts([]);
      }
    } catch (error) {
      console.error('Error loading prompts:', error);
      setPrompts([]);
    }
  };
  
  const handleClose = () => {
    router.back();
  };
  
  const handleSave = async () => {
    try {
      setLoading(true);
      const updateData: any = {
        images: photos.map(p => p.uri),
      };
      
      const response = await api.put('/auth/profile', updateData);
      setUser(response.data.user);
      Alert.alert('Success', 'Profile updated successfully');
      router.back();
    } catch (err: any) {
      console.error('Error updating profile:', err);
      const message = err.response?.data?.message || 'Unable to update profile. Please try again.';
      Alert.alert('Update Failed', message);
    } finally {
      setLoading(false);
    }
  };
  
  const handlePhotosChange = (newPhotos: Array<{ uri: string; id?: string; isHidden?: boolean }>) => {
    setPhotos(newPhotos);
  };
  
  const handlePromptsChange = (newPrompts: Prompt[]) => {
    setPrompts(newPrompts);
  };
  
  const formatHeight = (cm?: number | null) => {
    if (!cm) return null;
    const feet = Math.floor(cm / 30.48);
    const inches = Math.round((cm % 30.48) / 2.54);
    return `${feet}'${inches}"`;
  };
  
  if (loadingProfile) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#8F243E', '#6B1A2E']}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Edit Profile</Text>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8F243E" />
        </View>
      </View>
    );
  }
  
  const userData = user as any;
  const completionPercentage = user?.profile_completion_percentage ?? 0;
  
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8F243E', '#6B1A2E']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={handleClose} style={styles.backButton}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>
              {user?.name || 'Profile'} - {completionPercentage}%
            </Text>
          </View>
          <TouchableOpacity onPress={handleSave} style={styles.editHeaderButton} disabled={loading}>
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.editHeaderText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>
      </LinearGradient>
      
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <PhotoManager
          photos={photos}
          maxPhotos={6}
          onPhotosChange={handlePhotosChange}
          editing={editing}
        />
        
        {editing && (
          <View style={styles.topPhotoContainer}>
            <View style={styles.topPhotoContent}>
              <Text style={styles.topPhotoTitle}>Top Photo</Text>
              <Text style={styles.topPhotoDescription}>
                Don't automatically hide your profile until you like the most relevant one first.
              </Text>
            </View>
          </View>
        )}
        
        <PromptManager
          prompts={prompts}
          maxPrompts={6}
          onPromptsChange={handlePromptsChange}
          editing={editing}
        />
        
        <View style={styles.card}>
          <SectionHeader
            title="Identify"
            isExpanded={identifyExpanded}
            onToggle={() => setIdentifyExpanded(!identifyExpanded)}
          />
          {identifyExpanded && (
            <View>
              <ProfileDetailRow
                label="Pronouns"
                value={userData?.pronouns || null}
                visibility={visibilitySettings.pronouns || 'hidden'}
                onPress={() => {}}
                onVisibilityPress={() => {}}
              />
              <ProfileDetailRow
                label="Gender"
                value={userData?.gender || null}
                visibility={visibilitySettings.gender || 'visible'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Sexuality"
                value={userData?.orientation || null}
                visibility={visibilitySettings.orientation || 'visible'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="I'm interested in"
                value={userData?.interested_in || null}
                visibility={visibilitySettings.interested_in || 'always_hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Name"
                value={user?.name || null}
                visibility={visibilitySettings.name || 'always_hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Age"
                value={user?.age?.toString() || null}
                visibility={visibilitySettings.age || 'always_hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Height"
                value={formatHeight(userData?.height_cm) || null}
                visibility={visibilitySettings.height || 'always_hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Location"
                value={userData?.location_name || null}
                visibility={visibilitySettings.location || 'always_hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Ethnicity"
                value={userData?.ethnicity || null}
                visibility={visibilitySettings.ethnicity || 'hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Children"
                value={userData?.lifestyle?.kids || null}
                visibility={visibilitySettings.children || 'visible'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Family plans"
                value={userData?.family_plans || null}
                visibility={visibilitySettings.family_plans || 'hidden'}
                onPress={() => {}}
              />
            </View>
          )}
        </View>
        
        <View style={styles.card}>
          <SectionHeader
            title="My Vibe"
            isExpanded={vibeExpanded}
            onToggle={() => setVibeExpanded(!vibeExpanded)}
          />
          {vibeExpanded && (
            <View>
              <ProfileDetailRow
                label="Work"
                value={userData?.occupation || null}
                visibility={visibilitySettings.work || 'hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Job title"
                value={userData?.job_title || null}
                visibility={visibilitySettings.job_title || 'visible'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="College or university"
                value={userData?.college || null}
                visibility={visibilitySettings.college || 'hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Education level"
                value={userData?.education_level || null}
                visibility={visibilitySettings.education_level || 'always_hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Religious belief"
                value={userData?.religion || null}
                visibility={visibilitySettings.religion || 'hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Home town"
                value={userData?.home_town || null}
                visibility={visibilitySettings.home_town || 'hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Politics"
                value={userData?.politics || null}
                visibility={visibilitySettings.politics || 'hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Language spoken"
                value={userData?.languages?.join(', ') || null}
                visibility={visibilitySettings.languages || 'hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Dating intentions"
                value={userData?.relationship_goals || null}
                visibility={visibilitySettings.dating_intentions || 'hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Relationship type"
                value={userData?.relationship_type || null}
                visibility={visibilitySettings.relationship_type || 'hidden'}
                onPress={() => {}}
              />
            </View>
          )}
        </View>
        
        <View style={styles.card}>
          <SectionHeader
            title="My vices"
            isExpanded={vicesExpanded}
            onToggle={() => setVicesExpanded(!vicesExpanded)}
          />
          {vicesExpanded && (
            <View>
              <ProfileDetailRow
                label="Drinking"
                value={userData?.lifestyle?.drinking || null}
                visibility={visibilitySettings.drinking || 'visible'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Smoking"
                value={userData?.lifestyle?.smoking || null}
                visibility={visibilitySettings.smoking || 'visible'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Marijuana"
                value={userData?.lifestyle?.marijuana || null}
                visibility={visibilitySettings.marijuana || 'hidden'}
                onPress={() => {}}
              />
              <ProfileDetailRow
                label="Drugs"
                value={userData?.lifestyle?.drugs || null}
                visibility={visibilitySettings.drugs || 'hidden'}
                onPress={() => {}}
              />
            </View>
          )}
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
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: Typography.bodyBold,
  },
  editHeaderButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  editHeaderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: Typography.bodyBold,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  topPhotoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  topPhotoContent: {
    flex: 1,
    marginRight: 16,
  },
  topPhotoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: Typography.bodyBold,
  },
  topPhotoDescription: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: Typography.body,
  },
});

