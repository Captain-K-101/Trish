import React, { useState, useRef } from 'react';
import { View, StyleSheet, Dimensions, Image, ScrollView, TouchableOpacity } from 'react-native';
import { Heart } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 40;

interface PhotoCarouselProps {
  images: string[];
  onLikePhoto?: (photoIndex: number) => void;
  likedPhotos?: number[];
}

export default function PhotoCarousel({ images, onLikePhoto, likedPhotos = [] }: PhotoCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  if (!images || images.length === 0) {
    return (
      <View style={styles.container}>
        <Image
          source={{ uri: 'https://via.placeholder.com/400' }}
          style={styles.image}
          resizeMode="cover"
        />
      </View>
    );
  }

  const handleScroll = (event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / CARD_WIDTH);
    setCurrentIndex(index);
  };

  const handleLike = (index: number) => {
    if (onLikePhoto) {
      onLikePhoto(index);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {images.map((imageUri, index) => (
          <View key={index} style={styles.imageContainer}>
            <Image
              source={{ uri: imageUri || 'https://via.placeholder.com/400' }}
              style={styles.image}
              resizeMode="cover"
            />
            {onLikePhoto && (
              <TouchableOpacity
                style={styles.likeButton}
                onPress={() => handleLike(index)}
                activeOpacity={0.7}
              >
                <Heart
                  size={24}
                  color={likedPhotos.includes(index) ? '#8F243E' : '#FFFFFF'}
                  fill={likedPhotos.includes(index) ? '#8F243E' : 'none'}
                />
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>
      
      {images.length > 1 && (
        <View style={styles.dotsContainer}>
          {images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex && styles.dotActive
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: 400,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    width: CARD_WIDTH,
    height: 400,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  likeButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 20,
    padding: 8,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  dotActive: {
    backgroundColor: '#FFFFFF',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

