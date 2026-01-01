import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  ScrollView, 
  TextInput,
  ActivityIndicator,
  Image,
  Dimensions 
} from 'react-native';
import { X } from 'lucide-react-native';
import { api, getErrorMessage } from '../lib/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Gift {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  price: number;
}

interface GiftBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onSend: (giftId: string, note?: string) => void;
  walletBalance?: number;
}

export default function GiftBottomSheet({ 
  visible, 
  onClose, 
  onSend,
  walletBalance = 0 
}: GiftBottomSheetProps) {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedGift, setSelectedGift] = useState<Gift | null>(null);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (visible) {
      loadGifts();
    } else {
      // Reset state when closed
      setGifts([]);
      setError(null);
      setSelectedGift(null);
      setNote('');
    }
  }, [visible]);

  const loadGifts = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('GiftBottomSheet - Loading gifts from /gifts/catalog');
      const response = await api.get('/gifts/catalog');
      console.log('GiftBottomSheet - API Response:', {
        status: response.status,
        data: response.data,
        giftsCount: response.data?.gifts?.length || 0,
        rawGifts: response.data?.gifts,
      });
      
      // Handle both array and object with gifts property
      let giftsList = [];
      if (Array.isArray(response.data)) {
        giftsList = response.data;
      } else if (response.data?.gifts && Array.isArray(response.data.gifts)) {
        giftsList = response.data.gifts;
      } else if (response.data?.gifts && !Array.isArray(response.data.gifts)) {
        // If gifts is an object, convert to array
        giftsList = Object.values(response.data.gifts);
      }
      
      // Filter out any null/undefined gifts and ensure they have required fields
      giftsList = giftsList.filter((gift: any) => 
        gift && 
        gift.id && 
        gift.name && 
        (gift.isActive !== false) // Include if isActive is true or undefined
      );
      
      console.log('GiftBottomSheet - Filtered gifts:', giftsList.length);
      setGifts(giftsList);
      
      if (giftsList.length === 0) {
        setError('No gifts available at the moment');
      }
    } catch (error: any) {
      console.error('GiftBottomSheet - Error loading gifts:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        url: error?.config?.url,
        baseURL: error?.config?.baseURL,
        fullError: error,
      });
      const errorMessage = getErrorMessage(error);
      setError(errorMessage || 'Unable to load gifts. Please try again.');
      setGifts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!selectedGift) return;
    
    if (walletBalance < selectedGift.price) {
      // Show error - insufficient balance
      return;
    }

    setSending(true);
    try {
      await onSend(selectedGift.id, note.trim() || undefined);
      setNote('');
      setSelectedGift(null);
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Send a Gift</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color="#1F2937" />
            </TouchableOpacity>
          </View>

          <Text style={styles.balance}>Your Balance: {walletBalance} points</Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#8F243E" />
              <Text style={styles.loadingText}>Loading gifts...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={loadGifts}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : gifts.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No gifts available at the moment</Text>
              <TouchableOpacity style={styles.retryButton} onPress={loadGifts}>
                <Text style={styles.retryButtonText}>Refresh</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <ScrollView 
                style={styles.giftsContainer} 
                contentContainerStyle={styles.giftsContentContainer}
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.sectionTitle}>Choose a Gift</Text>
                <View style={styles.giftsGrid}>
                  {gifts.map((gift) => (
                    <TouchableOpacity
                      key={gift.id}
                      style={[
                        styles.giftCard,
                        selectedGift?.id === gift.id && styles.giftCardSelected
                      ]}
                      onPress={() => setSelectedGift(gift)}
                      disabled={walletBalance < gift.price}
                    >
                      <Image
                        source={{ uri: gift.imageUrl || 'https://via.placeholder.com/100' }}
                        style={styles.giftImage}
                        resizeMode="cover"
                      />
                      <Text style={styles.giftName} numberOfLines={2}>
                        {gift.name}
                      </Text>
                      <Text style={[
                        styles.giftPrice,
                        walletBalance < gift.price && styles.giftPriceDisabled
                      ]}>
                        {gift.price} pts
                      </Text>
                      {walletBalance < gift.price && (
                        <Text style={styles.insufficientText}>Insufficient</Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>

                {selectedGift && (
                  <View style={styles.noteSection}>
                    <Text style={styles.noteLabel}>Add a note (optional)</Text>
                    <TextInput
                      style={styles.noteInput}
                      placeholder="Say something nice..."
                      placeholderTextColor="#9CA3AF"
                      value={note}
                      onChangeText={setNote}
                      multiline
                      maxLength={200}
                    />
                    <Text style={styles.noteCount}>{note.length}/200</Text>
                  </View>
                )}
              </ScrollView>

              <View style={styles.footer}>
                <TouchableOpacity
                  style={[
                    styles.sendButton,
                    (!selectedGift || sending || walletBalance < (selectedGift?.price || 0)) && styles.sendButtonDisabled
                  ]}
                  onPress={handleSend}
                  disabled={!selectedGift || sending || walletBalance < (selectedGift?.price || 0)}
                >
                  {sending ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.sendButtonText}>
                      Send Gift {selectedGift ? `(${selectedGift.price} pts)` : ''}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 20,
    flex: 1, // Ensure container can grow
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    fontFamily: 'Inter_700Bold',
  },
  closeButton: {
    padding: 4,
  },
  balance: {
    fontSize: 16,
    color: '#6B7280',
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontFamily: 'Inter_400Regular',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  errorContainer: {
    padding: 40,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 16,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#8F243E',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  giftsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  giftsContentContainer: {
    paddingBottom: 20,
    flexGrow: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  giftsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  giftCard: {
    width: (SCREEN_WIDTH - 64) / 2,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  giftCardSelected: {
    borderColor: '#8F243E',
    backgroundColor: '#FCE7F3',
  },
  giftImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginBottom: 8,
  },
  giftName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  giftPrice: {
    fontSize: 14,
    color: '#8F243E',
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  giftPriceDisabled: {
    color: '#9CA3AF',
  },
  insufficientText: {
    fontSize: 10,
    color: '#EF4444',
    marginTop: 4,
    fontFamily: 'Inter_400Regular',
  },
  noteSection: {
    marginTop: 20,
    marginBottom: 20,
  },
  noteLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
    fontFamily: 'Inter_600SemiBold',
  },
  noteInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: '#1F2937',
    minHeight: 100,
    textAlignVertical: 'top',
    fontFamily: 'Inter_400Regular',
  },
  noteCount: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'right',
    marginTop: 4,
    fontFamily: 'Inter_400Regular',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  sendButton: {
    backgroundColor: '#8F243E',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});

