import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { Typography } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface FilterBarProps {
  onFilterPress?: (filterType: 'age' | 'height' | 'datingIntentions') => void;
}

export default function FilterBar({ onFilterPress }: FilterBarProps) {
  const handleFilterPress = (filterType: 'age' | 'height' | 'datingIntentions') => {
    if (onFilterPress) {
      onFilterPress(filterType);
    }
    // Placeholder - can be wired to actual filter functionality later
    console.log('Filter pressed:', filterType);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => handleFilterPress('age')}
        activeOpacity={0.7}
      >
        <Text style={styles.filterText}>Age</Text>
        <ChevronDown size={16} color="#6B7280" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => handleFilterPress('height')}
        activeOpacity={0.7}
      >
        <Text style={styles.filterText}>Height</Text>
        <ChevronDown size={16} color="#6B7280" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => handleFilterPress('datingIntentions')}
        activeOpacity={0.7}
      >
        <Text style={styles.filterText}>Dating Intentions</Text>
        <ChevronDown size={16} color="#6B7280" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 12,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    gap: 6,
  },
  filterText: {
    fontSize: 14,
    color: '#1F2937',
    fontFamily: Typography.body,
    fontWeight: '500',
  },
});

