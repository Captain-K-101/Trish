import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Heart, Gift } from 'lucide-react-native';
import { Typography } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface BioCardProps {
  bio: string;
  onLike?: () => void;
  onGift?: () => void;
  isLiked?: boolean;
  isGifted?: boolean;
}

export default function BioCard({ 
  bio, 
  onLike, 
  onGift, 
  isLiked = false,
  isGifted = false 
}: BioCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.bioText}>{bio}</Text>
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
  );
}

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH - 32,
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 28,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  bioText: {
    fontSize: 17,
    fontWeight: '400',
    color: '#1F2937',
    lineHeight: 27, // 17 * 1.6
    marginBottom: 12,
    fontFamily: Typography.body,
    letterSpacing: 0,
  },
  actions: {
    position: 'absolute',
    bottom: 16,
    right: 20,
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
});

