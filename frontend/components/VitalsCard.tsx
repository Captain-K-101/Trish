import React from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { MapPin, GraduationCap, Briefcase, Ruler, User, Languages, Heart as HeartIcon, Target } from 'lucide-react-native';
import { Typography } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface VitalsCardProps {
  vitals: {
    age?: number;
    gender?: string;
    distance?: number;
    education?: string;
    occupation?: string;
    height?: number;
    relationshipGoals?: string;
    languages?: string[];
  };
  onLike?: () => void;
  onGift?: () => void;
  isLiked?: boolean;
  isGifted?: boolean;
}

export default function VitalsCard({ 
  vitals, 
  onLike, 
  onGift, 
  isLiked = false,
  isGifted = false 
}: VitalsCardProps) {
  const formatHeight = (cm?: number) => {
    if (!cm) return null;
    const feet = Math.floor(cm / 30.48);
    const inches = Math.round((cm % 30.48) / 2.54);
    return `${feet}'${inches}"`;
  };

  // Build array of vitals items for horizontal display
  const vitalsItems = [];
  
  if (vitals.age) vitalsItems.push({ icon: User, value: vitals.age.toString(), key: 'age' });
  if (vitals.gender) vitalsItems.push({ icon: User, value: vitals.gender, key: 'gender' });
  if (vitals.orientation) vitalsItems.push({ icon: HeartIcon, value: vitals.orientation, key: 'orientation' });
  if (vitals.occupation) vitalsItems.push({ icon: Briefcase, value: vitals.occupation, key: 'occupation' });
  if (vitals.education) vitalsItems.push({ icon: GraduationCap, value: vitals.education, key: 'education' });
  if (vitals.height) vitalsItems.push({ icon: Ruler, value: formatHeight(vitals.height) || '', key: 'height' });
  if (vitals.distance !== undefined) vitalsItems.push({ icon: MapPin, value: `${vitals.distance.toFixed(1)} km away`, key: 'distance' });
  if (vitals.relationshipGoals) vitalsItems.push({ icon: Target, value: vitals.relationshipGoals, key: 'relationshipGoals' });
  if (vitals.languages && vitals.languages.length > 0) vitalsItems.push({ icon: Languages, value: vitals.languages.join(', '), key: 'languages' });

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        {vitalsItems.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <View key={item.key} style={styles.vitalItem}>
              <IconComponent size={16} color="#6B7280" />
              <Text style={styles.value}>{item.value}</Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH - 32,
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: '#FFFFFF',
    paddingVertical: 24,
    paddingHorizontal: 24,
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
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingRight: 8,
    alignItems: 'center',
  },
  vitalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 20,
    paddingVertical: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
    fontFamily: Typography.body,
    lineHeight: 22, // 16 * 1.4
    letterSpacing: 0,
  },
});

