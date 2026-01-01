import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Typography } from '../constants/theme';
import VisibilityBadge, { VisibilityType } from './VisibilityBadge';

interface ProfileDetailRowProps {
  label: string;
  value: string | null | undefined;
  visibility?: VisibilityType;
  onPress?: () => void;
  onVisibilityPress?: () => void;
  showChevron?: boolean;
}

export default function ProfileDetailRow({
  label,
  value,
  visibility,
  onPress,
  onVisibilityPress,
  showChevron = true,
}: ProfileDetailRowProps) {
  const displayValue = value || 'Not answered yet';

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.content}>
        <View style={styles.left}>
          <Text style={styles.label}>{label}</Text>
          <Text style={[styles.value, !value && styles.placeholder]}>
            {displayValue}
          </Text>
        </View>
        <View style={styles.right}>
          {visibility && (
            <VisibilityBadge
              visibility={visibility}
              onPress={onVisibilityPress}
            />
          )}
          {showChevron && onPress && (
            <ChevronRight size={20} color="#9CA3AF" style={styles.chevron} />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  left: {
    flex: 1,
    marginRight: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
    fontFamily: Typography.bodyBold,
  },
  value: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: Typography.body,
  },
  placeholder: {
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chevron: {
    marginLeft: 4,
  },
});

