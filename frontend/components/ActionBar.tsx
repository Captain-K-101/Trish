import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { X, Heart, Gift } from 'lucide-react-native';
import { BrandColors, Typography } from '../constants/theme';

interface ActionBarProps {
  onPass: () => void;
  onLike: () => void;
  onGift: () => void;
  isLiked?: boolean;
  isGifted?: boolean;
}

export default function ActionBar({ 
  onPass, 
  onLike, 
  onGift, 
  isLiked = false,
  isGifted = false 
}: ActionBarProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, styles.passButton]}
        onPress={onPass}
        activeOpacity={0.7}
      >
        <X size={28} color="#FFFFFF" />
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.button, styles.likeButton, isLiked && styles.buttonDisabled]}
        onPress={onLike}
        activeOpacity={0.7}
        disabled={isLiked}
      >
        <Heart 
          size={28} 
          color="#FFFFFF" 
          fill={isLiked ? "#FFFFFF" : "none"}
        />
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.button, styles.giftButton, isGifted && styles.buttonDisabled]}
        onPress={onGift}
        activeOpacity={0.7}
        disabled={isGifted}
      >
        <Gift size={28} color="#FFFFFF" />
        <Text style={styles.giftLabel}>Gift</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  button: {
    width: 64,
    height: 64,
    borderRadius: 32,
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
  likeButton: {
    backgroundColor: '#10B981',
  },
  giftButton: {
    backgroundColor: '#8F243E',
    width: 100,
    flexDirection: 'row',
    gap: 6,
  },
  giftLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

