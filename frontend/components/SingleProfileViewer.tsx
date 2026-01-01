import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Animated, Dimensions, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import ProfileCardStack from './ProfileCardStack';
import ActionBar from './ActionBar';
import GiftBottomSheet from './GiftBottomSheet';
import ProfileMenu from './ProfileMenu';
import FilterBar from './FilterBar';
import { api } from '../lib/api';
import { Typography } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Profile {
  id: string;
  name: string;
  age: number;
  bio?: string;
  images: string[];
  prompts?: Array<{
    id: string;
    promptId: string;
    promptText: string;
    answer: string;
    displayOrder: number;
  }>;
  vitals?: any;
  distance?: number;
}

interface SingleProfileViewerProps {
  onEndOfFeed: () => void;
}

export default function SingleProfileViewer({ onEndOfFeed }: SingleProfileViewerProps) {
  const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);
  const [profileQueue, setProfileQueue] = useState<Profile[]>([]);
  const [focusedCardId, setFocusedCardId] = useState<string | null>(null);
  const [likedCards, setLikedCards] = useState<Set<string>>(new Set());
  const [giftedCards, setGiftedCards] = useState<Set<string>>(new Set());
  const [likedProfiles, setLikedProfiles] = useState<Set<string>>(new Set());
  const [giftedProfiles, setGiftedProfiles] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [showGiftSheet, setShowGiftSheet] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [giftTargetCard, setGiftTargetCard] = useState<{ cardId: string; cardType: string } | null>(null);
  
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadInitialProfiles();
    loadWalletBalance();
  }, []);

  useEffect(() => {
    // Prefetch when queue is low
    if (profileQueue.length < 5 && hasMore && !loading) {
      prefetchProfiles();
    }
  }, [profileQueue.length, hasMore, loading]);

  const loadInitialProfiles = async () => {
    try {
      setLoading(true);
      console.log('SingleProfileViewer - Fetching profiles from /discover...');
      const response = await api.get('/discover?limit=10');
      const profiles = response.data.profiles || [];
      
      console.log('SingleProfileViewer - API Response:', {
        profilesCount: profiles.length,
        hasMore: response.data.hasMore,
        testMode: response.data.testMode,
        nextCursor: response.data.nextCursor,
      });
      
      if (profiles.length > 0) {
        const firstProfile = profiles[0];
        console.log('SingleProfileViewer - First profile data:', {
          id: firstProfile.id,
          name: firstProfile.name,
          images: firstProfile.images?.length || 0,
          bio: !!firstProfile.bio,
          prompts: firstProfile.prompts?.length || 0,
          vitals: !!firstProfile.vitals,
        });
        setCurrentProfile(firstProfile);
        setProfileQueue(profiles.slice(1));
        setCursor(response.data.nextCursor);
        setHasMore(response.data.hasMore ?? true);
      } else {
        console.warn('SingleProfileViewer - No profiles returned from API');
        onEndOfFeed();
      }
    } catch (error: any) {
      console.error('SingleProfileViewer - Error loading profiles:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        stack: error?.stack,
      });
      // Don't call onEndOfFeed on error - let user retry
      // onEndOfFeed();
    } finally {
      setLoading(false);
    }
  };

  const prefetchProfiles = async () => {
    if (!hasMore || loading) return;
    
    try {
      const response = await api.get(`/discover?limit=10&cursor=${cursor || ''}`);
      const profiles = response.data.profiles || [];
      
      setProfileQueue(prev => [...prev, ...profiles]);
      setCursor(response.data.nextCursor);
      setHasMore(response.data.hasMore);
    } catch (error) {
      console.error('Error prefetching profiles:', error);
    }
  };

  const loadWalletBalance = async () => {
    try {
      const response = await api.get('/wallet/balance');
      setWalletBalance(response.data.balance || 0);
    } catch (error) {
      console.error('Error loading wallet balance:', error);
    }
  };

  const advanceToNextProfile = (direction: 'left' | 'right' = 'right') => {
    console.log('advanceToNextProfile called', {
      queueLength: profileQueue.length,
      hasMore,
      currentProfileId: currentProfile?.id,
    });

    // Helper function to animate and set next profile
    const animateToProfile = (nextProfile: Profile) => {
      if (!nextProfile || !nextProfile.id || !nextProfile.name) {
        console.error('animateToProfile called with invalid profile:', nextProfile);
        onEndOfFeed();
        return;
      }

      // Validate profile has at least some content
      const hasContent = (nextProfile.images && Array.isArray(nextProfile.images) && nextProfile.images.length > 0) || 
                        (nextProfile.bio && nextProfile.bio.trim().length > 0) || 
                        (nextProfile.prompts && Array.isArray(nextProfile.prompts) && nextProfile.prompts.length > 0);
      
      if (!hasContent) {
        console.warn('Profile has no content, skipping:', nextProfile.id, {
          images: nextProfile.images?.length || 0,
          bio: !!nextProfile.bio,
          prompts: nextProfile.prompts?.length || 0,
        });
        // Skip this profile and try next one
        setProfileQueue(prev => {
          const remaining = prev.slice(1);
          if (remaining.length > 0) {
            // Recursively try next profile
            setTimeout(() => advanceToNextProfile(direction), 100);
          } else if (hasMore) {
            // Prefetch more profiles
            prefetchProfiles().then(() => {
              setTimeout(() => advanceToNextProfile(direction), 100);
            });
          } else {
            onEndOfFeed();
          }
          return remaining;
        });
        return;
      }

      console.log('Animating to profile:', nextProfile.id, nextProfile.name, {
        images: nextProfile.images?.length || 0,
        prompts: nextProfile.prompts?.length || 0,
        hasBio: !!nextProfile.bio,
      });
      
      // Animate out current profile
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: direction === 'left' ? -SCREEN_WIDTH : SCREEN_WIDTH,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        console.log('Animation complete, setting new profile:', nextProfile.id);
        // Reset animations first
        slideAnim.setValue(0);
        fadeAnim.setValue(1);
        // Set new profile and reset state
        setCurrentProfile(nextProfile);
        setFocusedCardId(null);
        setLikedCards(new Set());
        setGiftedCards(new Set());
      });
    };

    // Use functional state update to get the latest queue state
    setProfileQueue(currentQueue => {
      // If queue is empty, try to prefetch
      if (currentQueue.length === 0) {
        if (hasMore) {
          console.log('Queue empty, prefetching profiles...');
          setLoading(true);
          // Prefetch profiles
          prefetchProfiles()
            .then(() => {
              // After prefetch, get updated queue state
              setTimeout(() => {
                setProfileQueue(updatedQueue => {
                  setLoading(false);
                  if (updatedQueue.length > 0) {
                    const nextProfile = updatedQueue[0];
                    console.log('Found next profile after prefetch:', nextProfile?.id, nextProfile?.name);
                    if (nextProfile) {
                      animateToProfile(nextProfile);
                      return updatedQueue.slice(1);
                    } else {
                      onEndOfFeed();
                      return updatedQueue;
                    }
                  } else {
                    console.log('No profiles after prefetch, ending feed');
                    onEndOfFeed();
                    return updatedQueue;
                  }
                });
              }, 100);
            })
            .catch(error => {
              console.error('Error prefetching profiles:', error);
              setLoading(false);
              onEndOfFeed();
            });
        } else {
          console.log('No more profiles available, ending feed');
          onEndOfFeed();
        }
        return currentQueue; // Return unchanged for now
      }

      // Queue has profiles, get the next one
      const nextProfile = currentQueue[0];
      if (!nextProfile || !nextProfile.id || !nextProfile.name) {
        console.error('Next profile is invalid:', nextProfile);
        onEndOfFeed();
        return currentQueue;
      }

      console.log('Advancing to next profile:', nextProfile.id, nextProfile.name, {
        hasImages: !!nextProfile.images?.length,
        imagesCount: nextProfile.images?.length || 0,
        hasPrompts: !!nextProfile.prompts?.length,
        hasBio: !!nextProfile.bio,
        hasVitals: !!nextProfile.vitals,
      });
      animateToProfile(nextProfile);
      return currentQueue.slice(1);
    });
  };

  const handlePass = async () => {
    if (!currentProfile) return;

    try {
      await api.post('/profile-actions/pass', { profileId: currentProfile.id });
    } catch (error) {
      console.error('Error passing:', error);
    }

    advanceToNextProfile('left');
  };

  const handleLike = async (cardId?: string, cardType?: string) => {
    if (!currentProfile) return;

    const targetCardId = cardId || focusedCardId || `bio-${currentProfile.id}`;
    const targetCardType = cardType || (focusedCardId?.startsWith('photo') ? 'photo' :
      focusedCardId?.startsWith('prompt') ? 'prompt' :
      focusedCardId?.startsWith('vitals') ? 'vitals' : 'bio');

    try {
      await api.post('/likes', {
        profileId: currentProfile.id,
        cardId: targetCardId,
        cardType: targetCardType,
      });

      setLikedCards(prev => new Set([...prev, targetCardId]));
      setLikedProfiles(prev => new Set([...prev, currentProfile.id]));
    } catch (error) {
      console.error('Error liking:', error);
    }

    advanceToNextProfile('right');
  };

  const handleGift = (cardId?: string, cardType?: string) => {
    if (!currentProfile) return;

    const targetCardId = cardId || focusedCardId || `bio-${currentProfile.id}`;
    const targetCardType = cardType || (focusedCardId?.startsWith('photo') ? 'photo' :
      focusedCardId?.startsWith('prompt') ? 'prompt' :
      focusedCardId?.startsWith('vitals') ? 'vitals' : 'bio');

    setGiftTargetCard({ cardId: targetCardId, cardType: targetCardType });
    setShowGiftSheet(true);
  };

  const handleSendGift = async (giftId: string, note?: string) => {
    if (!currentProfile || !giftTargetCard) return;

    try {
      await api.post('/gifts/send', {
        recipientId: currentProfile.id,
        giftId,
        message: note,
        cardId: giftTargetCard.cardId,
        cardType: giftTargetCard.cardType,
      });

      setGiftedCards(prev => new Set([...prev, giftTargetCard!.cardId]));
      setGiftedProfiles(prev => new Set([...prev, currentProfile.id]));
      setShowGiftSheet(false);
      setGiftTargetCard(null);

      // Show success toast (you can add a toast library)
      advanceToNextProfile('right');
    } catch (error: any) {
      console.error('Error sending gift:', error);
      if (error.response?.status === 400 && error.response?.data?.message === 'Insufficient balance') {
        // Show error message
      }
    }
  };

  const handleRemove = async () => {
    if (!currentProfile) return;

    try {
      await api.post('/profile-actions/remove', { profileId: currentProfile.id });
    } catch (error) {
      console.error('Error removing:', error);
    }

    advanceToNextProfile('right');
  };

  const handleBlock = async () => {
    if (!currentProfile) return;

    try {
      await api.post('/profile-actions/block', { profileId: currentProfile.id });
    } catch (error) {
      console.error('Error blocking:', error);
    }

    advanceToNextProfile('right');
  };

  const handleReport = async () => {
    if (!currentProfile) return;

    // Open report modal (implement report UI)
    // For now, just call the API
    try {
      await api.post('/profile-actions/report', {
        profileId: currentProfile.id,
        reportType: 'other',
      });
    } catch (error) {
      console.error('Error reporting:', error);
    }

    advanceToNextProfile('right');
  };

  if (loading && !currentProfile) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#8F243E', '#6B1A2E']}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Discover</Text>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8F243E" />
        </View>
      </View>
    );
  }

  if (!currentProfile && !loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#8F243E', '#6B1A2E']}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Discover</Text>
        </LinearGradient>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>You're all caught up!</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => {
              console.log('Retrying profile load...');
              loadInitialProfiles();
            }}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8F243E', '#6B1A2E']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>
              {currentProfile.name}, {currentProfile.age}
            </Text>
            {currentProfile.distance !== undefined && (
              <Text style={styles.headerSubtitle}>
                {currentProfile.distance.toFixed(1)} km away
              </Text>
            )}
          </View>
          <ProfileMenu
            onRemove={handleRemove}
            onBlock={handleBlock}
            onReport={handleReport}
          />
        </View>
      </LinearGradient>

      <FilterBar />

      <Animated.View
        style={[
          styles.profileContainer,
          {
            transform: [{ translateX: slideAnim }],
            opacity: fadeAnim,
          },
        ]}
      >
        <ProfileCardStack
          profile={currentProfile}
          onCardFocusChange={setFocusedCardId}
          onLikeCard={(cardId, cardType) => handleLike(cardId, cardType)}
          onGiftCard={(cardId, cardType) => handleGift(cardId, cardType)}
          likedCards={likedCards}
          giftedCards={giftedCards}
        />
      </Animated.View>

      <ActionBar
        onPass={handlePass}
        onLike={() => handleLike()}
        onGift={() => handleGift()}
        isLiked={likedProfiles.has(currentProfile.id)}
        isGifted={giftedProfiles.has(currentProfile.id)}
      />

      <GiftBottomSheet
        visible={showGiftSheet}
        onClose={() => {
          setShowGiftSheet(false);
          setGiftTargetCard(null);
        }}
        onSend={handleSendGift}
        walletBalance={walletBalance}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: Typography.body,
    lineHeight: 34, // 28 * 1.2
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    fontWeight: '400',
    color: '#FFFFFF',
    marginTop: 4,
    opacity: 0.9,
    fontFamily: Typography.body,
    lineHeight: 21, // 15 * 1.4
    letterSpacing: 0,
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
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#6B7280',
    fontFamily: 'Inter_400Regular',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#8F243E',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  profileContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});

