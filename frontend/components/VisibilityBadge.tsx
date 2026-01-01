import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Typography } from '../constants/theme';

export type VisibilityType = 'visible' | 'hidden' | 'always_hidden';

interface VisibilityBadgeProps {
  visibility: VisibilityType;
  onPress?: () => void;
  disabled?: boolean;
}

export default function VisibilityBadge({ visibility, onPress, disabled }: VisibilityBadgeProps) {
  const getVisibilityConfig = (vis: VisibilityType) => {
    switch (vis) {
      case 'visible':
        return { text: 'Visible', color: '#10B981', bgColor: '#D1FAE5' };
      case 'hidden':
        return { text: 'Hidden', color: '#6B7280', bgColor: '#F3F4F6' };
      case 'always_hidden':
        return { text: 'Always Hidden', color: '#374151', bgColor: '#E5E7EB' };
      default:
        return { text: 'Visible', color: '#10B981', bgColor: '#D1FAE5' };
    }
  };

  const config = getVisibilityConfig(visibility);

  const content = (
    <View style={[styles.badge, { backgroundColor: config.bgColor }]}>
      <Text style={[styles.text, { color: config.color }]}>{config.text}</Text>
    </View>
  );

  if (onPress && !disabled) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Typography.body,
  },
});

