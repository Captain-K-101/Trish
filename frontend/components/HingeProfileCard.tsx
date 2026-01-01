import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Heart, X, Star } from 'lucide-react-native';
import PhotoCarousel from './PhotoCarousel';
import PromptCard from './PromptCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 40;

interface User {
  id: string;
  name: string;
  age: number;
  bio?: string;
  images: string[];
  interests?: string[];
  distance?: number;
  prompts?: Array<{
    id: string;
    promptId: string;
    promptText: string;
    answer: string;
    displayOrder: number;
  }>;
}

interface HingeProfileCardProps {
  user: User;
  onLike?: (elementType?: 'photo' | 'prompt', elementId?: string) => void;
  onPass?: () => void;
  onSuperLike?: () => void;
  likedPhotos?: number[];
  likedPrompts?: string[];
}

export default function HingeProfileCard({
  user,
  onLike,
  onPass,
  onSuperLike,
  likedPhotos = [],
  likedPrompts = [],
}: HingeProfileCardProps) {
  const [localLikedPhotos, setLocalLikedPhotos] = useState<number[]>(likedPhotos);
  const [localLikedPrompts, setLocalLikedPrompts] = useState<string[]>(likedPrompts);

  const handlePhotoLike = (photoIndex: number) => {
    if (!localLikedPhotos.includes(photoIndex)) {
      setLocalLikedPhotos([...localLikedPhotos, photoIndex]);
      if (onLike) {
        onLike('photo', photoIndex.toString());
      }
    }
  };

  const handlePromptLike = (promptId: string) => {
    if (!localLikedPrompts.includes(promptId)) {
      setLocalLikedPrompts([...localLikedPrompts, promptId]);
      if (onLike) {
        onLike('prompt', promptId);
      }
    }
  };

  const handleProfileLike = () => {
    if (onLike) {
      onLike(undefined, undefined);
    }
  };

  return (
    <View style={styles.container}>
      {/* Photo Carousel */}
      <PhotoCarousel
        images={user.images || []}
        onLikePhoto={handlePhotoLike}
        likedPhotos={localLikedPhotos}
      />

      {/* Profile Info */}
      <View style={styles.profileInfo}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.age}>{user.age}</Text>
          {user.distance !== undefined && (
            <Text style={styles.distance}>• {user.distance.toFixed(1)} km away</Text>
          )}
        </View>

        {/* Bio */}
        {user.bio && (
          <Text style={styles.bio} numberOfLines={3}>
            {user.bio}
          </Text>
        )}

        {/* Prompts */}
        {user.prompts && user.prompts.length > 0 && (
          <View style={styles.promptsContainer}>
            {user.prompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                promptText={prompt.promptText}
                answer={prompt.answer}
                onLike={() => handlePromptLike(prompt.id)}
                isLiked={localLikedPrompts.includes(prompt.id)}
              />
            ))}
          </View>
        )}

        {/* Interests */}
        {user.interests && user.interests.length > 0 && (
          <View style={styles.interestsContainer}>
            {user.interests.slice(0, 6).map((interest, idx) => (
              <View key={idx} style={styles.interestTag}>
                <Text style={styles.interestText}>{interest}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.passButton]}
            onPress={onPass}
            activeOpacity={0.7}
          >
            <X size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.superlikeButton]}
            onPress={onSuperLike}
            activeOpacity={0.7}
          >
            <Star size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.likeButton]}
            onPress={handleProfileLike}
            activeOpacity={0.7}
          >
            <Heart size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
  },
  profileInfo: {
    padding: 20,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginRight: 8,
    fontFamily: 'Inter_700Bold',
  },
  age: {
    fontSize: 24,
    color: '#6B7280',
    fontFamily: 'Inter_400Regular',
  },
  distance: {
    fontSize: 16,
    color: '#9CA3AF',
    marginLeft: 8,
    fontFamily: 'Inter_400Regular',
  },
  bio: {
    fontSize: 16,
    color: '#4B5563',
    lineHeight: 24,
    marginBottom: 16,
    fontFamily: 'Inter_400Regular',
  },
  promptsContainer: {
    marginBottom: 16,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
    gap: 8,
  },
  interestTag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  interestText: {
    fontSize: 14,
    color: '#4B5563',
    fontFamily: 'Inter_400Regular',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingTop: 8,
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  passButton: {
    backgroundColor: '#EF4444',
  },
  superlikeButton: {
    backgroundColor: '#3B82F6',
  },
  likeButton: {
    backgroundColor: '#10B981',
  },
});

