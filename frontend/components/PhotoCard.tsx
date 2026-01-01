import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions } from 'react-native';
import { Heart, Gift } from 'lucide-react-native';
import { Typography } from '../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH;
// Calculate dynamic image height
const HEADER_HEIGHT = 200; // Approximate header + filter bar
const ACTION_BAR_HEIGHT = 100;
const AVAILABLE_HEIGHT = SCREEN_HEIGHT - HEADER_HEIGHT - ACTION_BAR_HEIGHT;
const IMAGE_HEIGHT = Math.max(AVAILABLE_HEIGHT * 0.65, 400); // 65% of available, min 400px

interface PhotoCardProps {
  imageUri: string;
  index: number;
  promptText?: string;
  onLike?: () => void;
  onGift?: () => void;
  isLiked?: boolean;
  isGifted?: boolean;
}

export default function PhotoCard({ 
  imageUri, 
  index, 
  promptText,
  onLike, 
  onGift, 
  isLiked = false,
  isGifted = false 
}: PhotoCardProps) {
  const [imageError, setImageError] = React.useState(false);
  const [imageLoading, setImageLoading] = React.useState(true);
  
  console.log('PhotoCard - Rendering:', { imageUri: imageUri?.substring(0, 50), index });
  
  // Set loading timeout to prevent infinite loading
  React.useEffect(() => {
    if (imageUri) {
      const timeout = setTimeout(() => {
        if (imageLoading) {
          console.warn('PhotoCard - Image load timeout, showing placeholder');
          setImageLoading(false);
          setImageError(true);
        }
      }, 5000); // 5 second timeout
      
      return () => clearTimeout(timeout);
    }
  }, [imageUri, imageLoading]);
  
  // Check if image URI is valid (allow placeholders for preview)
  const isValidImage = imageUri && imageUri.trim() !== '';
  
  if (!isValidImage || imageError) {
    return (
      <View style={styles.container}>
        {promptText && (
          <View style={styles.promptContainer}>
            <Text style={styles.promptText}>{promptText}</Text>
          </View>
        )}
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>Photo {index + 1}</Text>
        </View>
        <View style={styles.overlay}>
          <View style={styles.actions}>
            {onLike && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={onLike}
                activeOpacity={0.7}
                disabled={isLiked}
              >
                <Heart
                  size={20}
                  color={isLiked ? '#8F243E' : '#000000'}
                  fill={isLiked ? '#8F243E' : 'none'}
                />
              </TouchableOpacity>
            )}
            {onGift && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={onGift}
                activeOpacity={0.7}
                disabled={isGifted}
              >
                <Gift
                  size={20}
                  color={isGifted ? '#8F243E' : '#000000'}
                  fill={isGifted ? '#8F243E' : 'none'}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      {promptText && (
        <View style={styles.promptContainer}>
          <Text style={styles.promptText}>{promptText}</Text>
        </View>
      )}
      {imageLoading && !imageError && (
        <View style={styles.loadingOverlay}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      )}
      <Image
        source={{ uri: imageUri }}
        style={[styles.image, imageError && styles.imageError]}
        resizeMode="cover"
        onError={(error) => {
          console.error('PhotoCard - Image load error:', error.nativeEvent.error, 'URI:', imageUri?.substring(0, 80));
          setImageError(true);
          setImageLoading(false);
        }}
        onLoad={() => {
          console.log('PhotoCard - Image loaded successfully');
          setImageLoading(false);
          setImageError(false);
        }}
        onLoadStart={() => {
          setImageLoading(true);
          setImageError(false);
        }}
      />
      {imageError && (
        <View style={styles.errorOverlay}>
          <Text style={styles.errorText}>Photo {index + 1}</Text>
        </View>
      )}
      <View style={styles.overlay}>
        <View style={styles.actions}>
          {onLike && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={onLike}
              activeOpacity={0.7}
              disabled={isLiked}
            >
              <Heart
                size={20}
                color={isLiked ? '#8F243E' : '#000000'}
                fill={isLiked ? '#8F243E' : 'none'}
              />
            </TouchableOpacity>
          )}
          {onGift && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={onGift}
              activeOpacity={0.7}
              disabled={isGifted}
            >
              <Gift
                size={20}
                color={isGifted ? '#8F243E' : '#000000'}
                fill={isGifted ? '#8F243E' : 'none'}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH - 32, // Account for 16px margin on each side
    minHeight: IMAGE_HEIGHT,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  promptContainer: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  promptText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    fontFamily: Typography.body,
    lineHeight: 26, // 20 * 1.3
    letterSpacing: -0.3,
  },
  image: {
    width: '100%',
    height: IMAGE_HEIGHT,
    backgroundColor: '#E5E7EB',
  },
  overlay: {
    position: 'absolute',
    bottom: 16,
    right: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  placeholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E5E7EB',
  },
  placeholderText: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '500',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  loadingText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '500',
  },
  imageError: {
    opacity: 0.3,
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E5E7EB',
  },
  errorText: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '500',
  },
});

