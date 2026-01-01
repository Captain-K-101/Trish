import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import SingleProfileViewer from '../../components/SingleProfileViewer';

export default function DiscoveryScreen() {
  const handleEndOfFeed = () => {
    // Show "You're all caught up" message
    // Could navigate to filters or show a message
  };

  return (
    <View style={styles.container}>
      <SingleProfileViewer onEndOfFeed={handleEndOfFeed} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
});
