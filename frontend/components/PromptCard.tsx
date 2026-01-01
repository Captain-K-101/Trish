import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Heart, Gift } from 'lucide-react-native';
import { Typography } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface PromptCardProps {
  promptText: string;
  answer: string;
  onLike?: () => void;
  onGift?: () => void;
  isLiked?: boolean;
  isGifted?: boolean;
}

export default function PromptCard({ 
  promptText, 
  answer, 
  onLike, 
  onGift,
  isLiked = false,
  isGifted = false 
}: PromptCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.promptText}>{promptText}</Text>
        <Text style={styles.answerText}>{answer}</Text>
      </View>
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
  content: {
    marginBottom: 16,
  },
  promptText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
    fontFamily: Typography.body,
    lineHeight: 26, // 20 * 1.3
    letterSpacing: -0.3,
  },
  answerText: {
    fontSize: 22,
    fontWeight: '500',
    color: '#1F2937',
    lineHeight: 31, // 22 * 1.4
    fontFamily: Typography.body,
    letterSpacing: -0.2,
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

