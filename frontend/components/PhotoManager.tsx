import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert, ScrollView, Dimensions } from 'react-native';
import { X, Eye, EyeOff, Move } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Typography } from '../constants/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRID_PADDING = 20;
const GRID_GAP = 12;
const PHOTO_WIDTH = (SCREEN_WIDTH - (GRID_PADDING * 2) - GRID_GAP) / 2;
const PHOTO_HEIGHT = PHOTO_WIDTH * 1.33; // 4:3 aspect ratio

interface Photo {
  uri: string;
  id?: string;
  isHidden?: boolean;
}

interface PhotoManagerProps {
  photos: Photo[];
  maxPhotos?: number;
  onPhotosChange: (photos: Photo[]) => void;
  editing?: boolean;
}

export default function PhotoManager({
  photos,
  maxPhotos = 6,
  onPhotosChange,
  editing = false,
}: PhotoManagerProps) {
  const [localPhotos, setLocalPhotos] = useState<Photo[]>(photos);
  
  // Update local photos when props change
  useEffect(() => {
    if (photos && photos.length > 0) {
      setLocalPhotos(photos);
    } else if (photos && photos.length === 0) {
      setLocalPhotos([]);
    }
  }, [photos]);

  const handleAddPhoto = async () => {
    if (localPhotos.length >= maxPhotos) {
      Alert.alert('Limit reached', `You can add up to ${maxPhotos} photos`);
      return;
    }

    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera roll permissions');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        allowsMultipleSelection: true,
      });

      if (!result.canceled && result.assets) {
        const newPhotos = result.assets
          .slice(0, maxPhotos - localPhotos.length)
          .map(asset => ({
            uri: asset.uri,
            isHidden: false,
          }));

        const updated = [...localPhotos, ...newPhotos];
        setLocalPhotos(updated);
        onPhotosChange(updated);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleDeletePhoto = (index: number) => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updated = localPhotos.filter((_, i) => i !== index);
            setLocalPhotos(updated);
            onPhotosChange(updated);
          },
        },
      ]
    );
  };

  const handleToggleHidden = (index: number) => {
    const updated = localPhotos.map((photo, i) =>
      i === index ? { ...photo, isHidden: !photo.isHidden } : photo
    );
    setLocalPhotos(updated);
    onPhotosChange(updated);
  };

  const handleMovePhoto = (fromIndex: number, toIndex: number) => {
    const updated = [...localPhotos];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    setLocalPhotos(updated);
    onPhotosChange(updated);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My photos ({localPhotos.length} photos)</Text>
        {editing && localPhotos.length < maxPhotos && (
          <TouchableOpacity style={styles.addButton} onPress={handleAddPhoto}>
            <Text style={styles.addButtonText}>Add Photo</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.grid}>
        {localPhotos.map((photo, index) => (
          <View key={index} style={styles.photoContainer}>
            <Image 
              source={{ uri: photo.uri }} 
              style={styles.photo}
              onError={(error) => {
                console.error('PhotoManager - Image load error:', photo.uri?.substring(0, 50));
              }}
              defaultSource={require('../assets/logo.png')}
            />
            
            {editing && (
              <>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeletePhoto(index)}
                >
                  <X size={16} color="#FFFFFF" />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.hideButton}
                  onPress={() => handleToggleHidden(index)}
                >
                  {photo.isHidden ? (
                    <EyeOff size={16} color="#FFFFFF" />
                  ) : (
                    <Eye size={16} color="#FFFFFF" />
                  )}
                </TouchableOpacity>

                {photo.isHidden && (
                  <View style={styles.hiddenOverlay}>
                    <Text style={styles.hiddenText}>Hidden</Text>
                  </View>
                )}
              </>
            )}
          </View>
        ))}

        {editing && localPhotos.length < maxPhotos && (
          <TouchableOpacity style={styles.addPhotoCard} onPress={handleAddPhoto}>
            <Text style={styles.addPhotoText}>+</Text>
            <Text style={styles.addPhotoLabel}>Add Photo</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    fontFamily: Typography.bodyBold,
  },
  addButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8F243E',
    fontFamily: Typography.bodyBold,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: GRID_PADDING,
    gap: GRID_GAP,
  },
  photoContainer: {
    width: PHOTO_WIDTH,
    height: PHOTO_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#E5E7EB',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  deleteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hideButton: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hiddenOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 8,
    alignItems: 'center',
  },
  hiddenText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  addPhotoCard: {
    width: PHOTO_WIDTH,
    height: PHOTO_HEIGHT,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPhotoText: {
    fontSize: 32,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  addPhotoLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: Typography.body,
  },
});

