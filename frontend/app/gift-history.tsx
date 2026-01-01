import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image, RefreshControl, Alert } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { api, getErrorMessage } from '../lib/api';
import { BrandColors, Typography } from '../constants/theme';

interface Gift {
  id: string;
  name: string;
  imageUrl: string;
  price: number;
}

interface SentGift {
  id: string;
  gift: Gift | null;
  recipient?: {
    id: string;
    name: string;
    images: string[];
  } | null;
  sender?: {
    id: string;
    name: string;
    images: string[];
  } | null;
  message?: string | null;
  status: 'pending' | 'accepted' | 'rejected' | 'declined';
  sentAt: string;
  respondedAt?: string | null;
}

export default function GiftHistory() {
  const [activeTab, setActiveTab] = useState<'sent' | 'received'>('sent');
  const [sentGifts, setSentGifts] = useState<SentGift[]>([]);
  const [receivedGifts, setReceivedGifts] = useState<SentGift[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sentPage, setSentPage] = useState(1);
  const [receivedPage, setReceivedPage] = useState(1);
  const [hasMoreSent, setHasMoreSent] = useState(true);
  const [hasMoreReceived, setHasMoreReceived] = useState(true);

  useEffect(() => {
    loadGifts();
  }, [activeTab]);

  const loadGifts = async (page: number = 1, append: boolean = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      if (activeTab === 'sent') {
        const response = await api.get(`/gifts/sent?page=${page}&limit=20`);
        const gifts = response.data.sentGifts || [];
        
        if (append) {
          setSentGifts(prev => [...prev, ...gifts]);
        } else {
          setSentGifts(gifts);
        }
        
        setHasMoreSent(response.data.pagination?.pages > page);
        setSentPage(page);
      } else {
        const response = await api.get(`/gifts/received?page=${page}&limit=20`);
        const gifts = response.data.sentGifts || [];
        
        if (append) {
          setReceivedGifts(prev => [...prev, ...gifts]);
        } else {
          setReceivedGifts(gifts);
        }
        
        setHasMoreReceived(response.data.pagination?.pages > page);
        setReceivedPage(page);
      }
    } catch (error: any) {
      console.error('Error loading gifts:', error);
      Alert.alert('Error', getErrorMessage(error));
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    if (activeTab === 'sent') {
      setSentPage(1);
      setSentGifts([]);
    } else {
      setReceivedPage(1);
      setReceivedGifts([]);
    }
    loadGifts(1, false);
  };

  const handleLoadMore = () => {
    if (loadingMore) return;
    
    const nextPage = activeTab === 'sent' ? sentPage + 1 : receivedPage + 1;
    const hasMore = activeTab === 'sent' ? hasMoreSent : hasMoreReceived;
    
    if (hasMore) {
      loadGifts(nextPage, true);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return BrandColors.success;
      case 'rejected':
      case 'declined':
        return BrandColors.error;
      case 'pending':
        return BrandColors.warning;
      default:
        return BrandColors.textSecondary;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'Accepted';
      case 'rejected':
        return 'Rejected';
      case 'declined':
        return 'Declined';
      case 'pending':
        return 'Pending';
      default:
        return status;
    }
  };

  const renderGiftCard = (gift: SentGift, isSent: boolean) => {
    const user = isSent ? gift.recipient : gift.sender;
    const avatarUrl = user?.images?.[0] || null;
    const userName = user?.name || 'Unknown User';
    const giftImage = gift.gift?.imageUrl || 'https://via.placeholder.com/100';
    const giftName = gift.gift?.name || 'Unknown Gift';
    const giftPrice = gift.gift?.price || 0;

    return (
      <View key={gift.id} style={styles.giftCard}>
        <View style={styles.giftCardHeader}>
          <View style={styles.userInfo}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitial}>{userName.charAt(0).toUpperCase()}</Text>
              </View>
            )}
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{userName}</Text>
              <Text style={styles.dateText}>{formatDate(gift.sentAt)}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(gift.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(gift.status) }]}>
              {getStatusText(gift.status)}
            </Text>
          </View>
        </View>
        
        <View style={styles.giftInfo}>
          <Image 
            source={{ uri: giftImage }} 
            style={styles.giftImage}
          />
          <View style={styles.giftDetails}>
            <Text style={styles.giftName}>{giftName}</Text>
            <Text style={styles.giftPrice}>{giftPrice} points</Text>
            {gift.message && (
              <Text style={styles.giftMessage} numberOfLines={2}>
                "{gift.message}"
              </Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  const currentGifts = activeTab === 'sent' ? sentGifts : receivedGifts;
  const isEmpty = currentGifts.length === 0 && !loading;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={BrandColors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Gift History</Text>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'sent' && styles.tabActive]}
          onPress={() => {
            setActiveTab('sent');
            if (sentGifts.length === 0) {
              loadGifts(1, false);
            }
          }}
        >
          <Text style={[styles.tabText, activeTab === 'sent' && styles.tabTextActive]}>
            Sent
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'received' && styles.tabActive]}
          onPress={() => {
            setActiveTab('received');
            if (receivedGifts.length === 0) {
              loadGifts(1, false);
            }
          }}
        >
          <Text style={[styles.tabText, activeTab === 'received' && styles.tabTextActive]}>
            Received
          </Text>
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
        </View>
      ) : isEmpty ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {activeTab === 'sent' 
              ? "You haven't sent any gifts yet" 
              : "No gifts received yet"}
          </Text>
          <Text style={styles.emptySubtext}>
            {activeTab === 'sent'
              ? "Start sending gifts to show your interest!"
              : "Gifts you receive will appear here"}
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={BrandColors.primary}
            />
          }
          onScroll={({ nativeEvent }) => {
            const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
            const paddingToBottom = 20;
            if (layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom) {
              handleLoadMore();
            }
          }}
          scrollEventThrottle={400}
        >
          {currentGifts.map(gift => renderGiftCard(gift, activeTab === 'sent'))}
          
          {loadingMore && (
            <View style={styles.loadingMore}>
              <ActivityIndicator size="small" color={BrandColors.primary} />
            </View>
          )}
          
          {!hasMoreSent && activeTab === 'sent' && sentGifts.length > 0 && (
            <Text style={styles.endText}>No more gifts</Text>
          )}
          
          {!hasMoreReceived && activeTab === 'received' && receivedGifts.length > 0 && (
            <Text style={styles.endText}>No more gifts</Text>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
  },
  headerRight: {
    width: 40,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: BrandColors.primary,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
  },
  tabTextActive: {
    color: BrandColors.primary,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    textAlign: 'center',
  },
  giftCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  giftCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BrandColors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarInitial: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
    marginBottom: 2,
  },
  dateText: {
    fontSize: 12,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  giftInfo: {
    flexDirection: 'row',
  },
  giftImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: '#F3F4F6',
  },
  giftDetails: {
    flex: 1,
  },
  giftName: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
    marginBottom: 4,
  },
  giftPrice: {
    fontSize: 14,
    color: BrandColors.primary,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
    marginBottom: 4,
  },
  giftMessage: {
    fontSize: 14,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    fontStyle: 'italic',
    marginTop: 4,
  },
  loadingMore: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  endText: {
    textAlign: 'center',
    color: BrandColors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.body,
    paddingVertical: 20,
  },
});
