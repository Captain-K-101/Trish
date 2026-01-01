import React, { useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, FlatList } from 'react-native';
import PhotoCard from './PhotoCard';
import PromptCard from './PromptCard';
import BioCard from './BioCard';
import VitalsCard from './VitalsCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface CardItem {
  type: 'photo' | 'prompt' | 'bio' | 'vitals';
  cardId: string;
  data: any;
}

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

interface ProfileCardStackProps {
  profile: Profile;
  onCardFocusChange: (cardId: string | null) => void;
  onLikeCard: (cardId: string, cardType: 'photo' | 'prompt' | 'bio' | 'vitals') => void;
  onGiftCard: (cardId: string, cardType: 'photo' | 'prompt' | 'bio' | 'vitals') => void;
  likedCards: Set<string>;
  giftedCards: Set<string>;
}

export default function ProfileCardStack({
  profile,
  onCardFocusChange,
  onLikeCard,
  onGiftCard,
  likedCards,
  giftedCards,
}: ProfileCardStackProps) {
  const [focusedCardId, setFocusedCardId] = useState<string | null>(null);

  // Validate profile data
  if (!profile || !profile.id) {
    console.error('ProfileCardStack - Invalid profile:', profile);
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Invalid profile data</Text>
      </View>
    );
  }

  // Track card visibility on scroll using viewable items
  const viewableItemsChanged = React.useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      // Get the most visible item (first one in viewport)
      const mostVisible = viewableItems[0];
      if (mostVisible?.item?.cardId && mostVisible.item.cardId !== focusedCardId) {
        setFocusedCardId(mostVisible.item.cardId);
        onCardFocusChange(mostVisible.item.cardId);
      }
    }
  }).current;

  const viewabilityConfig = React.useRef({
    itemVisiblePercentThreshold: 50,
    minimumViewTime: 100,
  }).current;

  // Build card items array - memoized to prevent unnecessary recalculations
  // Hinge-style: Interleave photos with prompts, match prompts to photos when possible
  const cardItems = React.useMemo(() => {
    const items: CardItem[] = [];
    
    // Get sorted prompts by displayOrder
    const sortedPrompts = profile.prompts 
      ? [...profile.prompts].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
      : [];
    
    // Track which prompts have been used
    const usedPromptIndices = new Set<number>();
    
    // First pass: Match prompts to photos when possible
    if (profile.images && Array.isArray(profile.images) && profile.images.length > 0) {
      profile.images.forEach((imageUri, index) => {
        if (imageUri) {
          // Try to find a prompt for this photo (by index or displayOrder)
          let matchedPrompt = null;
          let matchedPromptIndex = -1;
          
          // Look for prompt with matching displayOrder or index
          for (let i = 0; i < sortedPrompts.length; i++) {
            if (!usedPromptIndices.has(i)) {
              const prompt = sortedPrompts[i];
              // Match by displayOrder if it matches photo index, or use first available
              if (prompt.displayOrder === index || (index === 0 && matchedPromptIndex === -1)) {
                matchedPrompt = prompt;
                matchedPromptIndex = i;
                break;
              }
            }
          }
          
          // If no match found, use first unused prompt
          if (!matchedPrompt) {
            for (let i = 0; i < sortedPrompts.length; i++) {
              if (!usedPromptIndices.has(i)) {
                matchedPrompt = sortedPrompts[i];
                matchedPromptIndex = i;
                break;
              }
            }
          }
          
          if (matchedPrompt) {
            usedPromptIndices.add(matchedPromptIndex);
            items.push({
              type: 'photo',
              cardId: `photo-${index}`,
              data: { imageUri, index, promptText: matchedPrompt.promptText },
            });
          } else {
            items.push({
              type: 'photo',
              cardId: `photo-${index}`,
              data: { imageUri, index },
            });
          }
          
          // Insert vitals after the 2nd photo (index 1, which is the 2nd card)
          if (index === 1 && profile.vitals && Object.keys(profile.vitals).length > 0) {
            items.push({
              type: 'vitals',
              cardId: `vitals-${profile.id}`,
              data: { vitals: profile.vitals },
            });
          }
        }
      });
    }

    // Add remaining standalone prompts as text cards
    sortedPrompts.forEach((prompt, index) => {
      if (!usedPromptIndices.has(index) && prompt && prompt.id && prompt.promptText && prompt.answer) {
        items.push({
          type: 'prompt',
          cardId: `prompt-${prompt.id}`,
          data: { prompt },
        });
      }
    });

    // Bio card
    if (profile.bio && profile.bio.trim()) {
      items.push({
        type: 'bio',
        cardId: `bio-${profile.id}`,
        data: { bio: profile.bio },
      });
    }

    // Note: Vitals card is now inserted after the 2nd photo (see above)

    console.log('ProfileCardStack - Built cardItems:', items.length, 'items');
    console.log('ProfileCardStack - Profile data:', {
      images: profile.images?.length || 0,
      bio: !!profile.bio,
      prompts: profile.prompts?.length || 0,
      vitals: !!profile.vitals,
    });

    return items;
  }, [profile]);

  const renderCard = ({ item }: { item: CardItem }) => {
    console.log('ProfileCardStack - Rendering card:', item.type, item.cardId);
    switch (item.type) {
      case 'photo':
        console.log('ProfileCardStack - Photo card imageUri:', item.data.imageUri?.substring(0, 50));
        return (
          <PhotoCard
            imageUri={item.data.imageUri}
            index={item.data.index}
            promptText={item.data.promptText}
            onLike={() => onLikeCard(item.cardId, 'photo')}
            onGift={() => onGiftCard(item.cardId, 'photo')}
            isLiked={likedCards.has(item.cardId)}
            isGifted={giftedCards.has(item.cardId)}
          />
        );
      case 'bio':
        return (
          <BioCard
            bio={item.data.bio}
            onLike={() => onLikeCard(item.cardId, 'bio')}
            onGift={() => onGiftCard(item.cardId, 'bio')}
            isLiked={likedCards.has(item.cardId)}
            isGifted={giftedCards.has(item.cardId)}
          />
        );
      case 'prompt':
        return (
          <PromptCard
            promptText={item.data.prompt.promptText}
            answer={item.data.prompt.answer}
            onLike={() => onLikeCard(item.cardId, 'prompt')}
            onGift={() => onGiftCard(item.cardId, 'prompt')}
            isLiked={likedCards.has(item.cardId)}
            isGifted={giftedCards.has(item.cardId)}
          />
        );
      case 'vitals':
        return (
          <VitalsCard
            vitals={item.data.vitals}
            onLike={() => onLikeCard(item.cardId, 'vitals')}
            onGift={() => onGiftCard(item.cardId, 'vitals')}
            isLiked={likedCards.has(item.cardId)}
            isGifted={giftedCards.has(item.cardId)}
          />
        );
      default:
        return null;
    }
  };

  // Debug: Log if cardItems is empty
  if (cardItems.length === 0) {
    console.warn('ProfileCardStack - No cards to render!', {
      profileId: profile.id,
      hasImages: !!profile.images?.length,
      hasBio: !!profile.bio,
      hasPrompts: !!profile.prompts?.length,
      hasVitals: !!profile.vitals,
    });
  }

  if (cardItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No profile content available</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <FlatList
        data={cardItems}
        renderItem={renderCard}
        keyExtractor={(item) => item.cardId}
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={true}
        onViewableItemsChanged={viewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        removeClippedSubviews={false}
        initialNumToRender={cardItems.length}
        maxToRenderPerBatch={10}
        windowSize={21}
        pagingEnabled={false}
        snapToInterval={undefined}
        decelerationRate="fast"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    paddingBottom: 100, // Space for action bar
    paddingTop: 8, // Top padding for first card
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
});

