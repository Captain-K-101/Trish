import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/api';
import { router } from 'expo-router';
import { MessageCircle, Heart, Gift } from 'lucide-react-native';
import { BrandColors, Gradients, Typography } from '../../constants/theme';

interface Match {
  id: string;
  matchedAt: string;
  matchedVia: string;
  conversationId: string | null;
  user: {
    id: string;
    name: string;
    age: number;
    images: string[];
    bio?: string;
  };
  lastMessage?: {
    text: string;
    timestamp: string;
    isRead: boolean;
  };
}

interface Like {
  id: string;
  sender: {
    id: string;
    name: string;
    age: number;
    images: string[];
  } | null;
  cardId: string | null;
  cardType: 'photo' | 'prompt' | 'bio' | 'vitals' | null;
  note: string | null;
  createdAt: string;
}

interface InboundGift {
  id: string;
  sender: {
    id: string;
    name: string;
    age: number;
    images: string[];
  } | null;
  gift: {
    id: string;
    name: string;
    description: string;
    imageUrl: string;
    price: number;
  } | null;
  message: string | null;
  cardId: string | null;
  cardType: 'photo' | 'prompt' | 'bio' | 'vitals' | null;
  status: string;
  sentAt: string;
  createdAt: string;
}

type TabType = 'matches' | 'likes' | 'gifts';

export default function ConnectionsScreen() {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('matches');
  const [matches, setMatches] = useState<Match[]>([]);
  const [likes, setLikes] = useState<Like[]>([]);
  const [gifts, setGifts] = useState<InboundGift[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (token) {
      loadData();
    } else {
      console.warn('ConnectionsScreen - No token available');
      setLoading(false);
    }
  }, [activeTab, token]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      if (activeTab === 'matches') {
        await loadMatches();
      } else if (activeTab === 'likes') {
        await loadLikes();
      } else if (activeTab === 'gifts') {
        await loadGifts();
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadMatches = async () => {
    try {
      const response = await api.get('/matches');
      const matchesData = response.data.matches || [];
      
      const matchesWithMessages = await Promise.all(
        matchesData.map(async (match: Match) => {
          if (match.conversationId) {
            try {
              const messagesResponse = await api.get(`/messages/conversations/${match.conversationId}?limit=1`);
              const messages = messagesResponse.data.messages || [];
              const lastMsg = messages[messages.length - 1];
              return {
                ...match,
                lastMessage: lastMsg ? {
                  text: lastMsg.content || lastMsg.text,
                  timestamp: lastMsg.createdAt || lastMsg.created_at,
                  isRead: lastMsg.isRead || lastMsg.is_read || false,
                } : undefined,
              };
            } catch (err) {
              return match;
            }
          }
          return match;
        })
      );
      
      setMatches(matchesWithMessages);
    } catch (err: any) {
      console.error('Error loading matches:', err);
    }
  };

  const loadLikes = async () => {
    try {
      const response = await api.get('/likes/inbound');
      setLikes(response.data.likes || []);
    } catch (err: any) {
      console.error('Error loading likes:', err);
    }
  };

  const loadGifts = async () => {
    try {
      const response = await api.get('/gifts/inbound');
      setGifts(response.data.gifts || []);
    } catch (err: any) {
      console.error('Error loading gifts:', err);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleMatchPress = (match: Match) => {
    if (match.conversationId) {
      router.push(`/chat/${match.conversationId}`);
    } else {
      router.push(`/chat/new/${match.user.id}`);
    }
  };

  const handleAcceptGift = async (giftId: string) => {
    try {
      const response = await api.post(`/gifts/${giftId}/accept`);
      
      if (response.data.match && response.data.match.conversationId) {
        router.push(`/chat/${response.data.match.conversationId}`);
      } else {
        // Refresh gifts list
        loadGifts();
      }
    } catch (error: any) {
      console.error('Error accepting gift:', error);
    }
  };

  const handleDeclineGift = async (giftId: string) => {
    try {
      await api.post(`/gifts/${giftId}/decline`);
      loadGifts();
    } catch (error: any) {
      console.error('Error declining gift:', error);
    }
  };

  const handleSendGiftToLike = (senderId: string) => {
    // Navigate to discover with this user or open gift modal
    // For now, just show a message
    router.push('/');
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const getCardTypeLabel = (cardType: string | null) => {
    switch (cardType) {
      case 'photo': return 'Photo';
      case 'prompt': return 'Prompt';
      case 'bio': return 'Bio';
      case 'vitals': return 'Vitals';
      default: return 'Profile';
    }
  };

  const renderMatches = () => {
    if (matches.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>💕</Text>
          <Text style={styles.emptyTitle}>No matches yet</Text>
          <Text style={styles.emptyText}>
            When you accept a gift, you'll see your matches here.
          </Text>
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {matches.map((match) => (
          <TouchableOpacity
            key={match.id}
            style={styles.matchCard}
            onPress={() => handleMatchPress(match)}
            activeOpacity={0.7}
          >
            <Image
              source={{ uri: match.user.images?.[0] || 'https://via.placeholder.com/100' }}
              style={styles.matchImage}
            />
            <View style={styles.matchInfo}>
              <View style={styles.matchHeader}>
                <Text style={styles.matchName}>{match.user.name}</Text>
                <Text style={styles.matchAge}>{match.user.age}</Text>
              </View>
              {match.lastMessage ? (
                <Text style={styles.lastMessage} numberOfLines={1}>
                  {match.lastMessage.text}
                </Text>
              ) : (
                <Text style={styles.matchDate}>
                  Matched {formatTime(match.matchedAt)}
                </Text>
              )}
              {match.lastMessage && (
                <Text style={styles.messageTime}>
                  {formatTime(match.lastMessage.timestamp)}
                </Text>
              )}
            </View>
            {match.lastMessage && !match.lastMessage.isRead && (
              <View style={styles.unreadBadge} />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const renderLikes = () => {
    if (likes.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>❤️</Text>
          <Text style={styles.emptyTitle}>No likes yet</Text>
          <Text style={styles.emptyText}>
            When someone likes your profile, you'll see them here.
          </Text>
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {likes.map((like) => (
          <View key={like.id} style={styles.likeCard}>
            <Image
              source={{ uri: like.sender?.images?.[0] || 'https://via.placeholder.com/100' }}
              style={styles.likeImage}
            />
            <View style={styles.likeInfo}>
              <View style={styles.likeHeader}>
                <Text style={styles.likeName}>{like.sender?.name}</Text>
                <Text style={styles.likeAge}>{like.sender?.age}</Text>
              </View>
              {like.cardType && (
                <Text style={styles.likeCardType}>
                  Liked your {getCardTypeLabel(like.cardType)}
                </Text>
              )}
              {like.note && (
                <Text style={styles.likeNote}>"{like.note}"</Text>
              )}
              <Text style={styles.likeTime}>{formatTime(like.createdAt)}</Text>
            </View>
            <TouchableOpacity
              style={styles.sendGiftButton}
              onPress={() => handleSendGiftToLike(like.sender?.id || '')}
              activeOpacity={0.7}
            >
              <Gift size={20} color="#8F243E" />
              <Text style={styles.sendGiftText}>Send Gift</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    );
  };

  const renderGifts = () => {
    if (gifts.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🎁</Text>
          <Text style={styles.emptyTitle}>No gifts yet</Text>
          <Text style={styles.emptyText}>
            When someone sends you a gift, you'll see it here.
          </Text>
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {gifts.map((gift) => (
          <View key={gift.id} style={styles.giftCard}>
            <Image
              source={{ uri: gift.sender?.images?.[0] || 'https://via.placeholder.com/100' }}
              style={styles.giftImage}
            />
            <View style={styles.giftInfo}>
              <View style={styles.giftHeader}>
                <Text style={styles.giftSenderName}>{gift.sender?.name}</Text>
                <Text style={styles.giftSenderAge}>{gift.sender?.age}</Text>
              </View>
              <View style={styles.giftDetails}>
                <Image
                  source={{ uri: gift.gift?.imageUrl || 'https://via.placeholder.com/50' }}
                  style={styles.giftIcon}
                />
                <View style={styles.giftText}>
                  <Text style={styles.giftName}>{gift.gift?.name}</Text>
                  {gift.cardType && (
                    <Text style={styles.giftCardType}>
                      On your {getCardTypeLabel(gift.cardType)}
                    </Text>
                  )}
                  {gift.message && (
                    <Text style={styles.giftMessage}>"{gift.message}"</Text>
                  )}
                </View>
              </View>
              <Text style={styles.giftTime}>{formatTime(gift.sentAt)}</Text>
            </View>
            <View style={styles.giftActions}>
              <TouchableOpacity
                style={[styles.giftActionButton, styles.acceptButton]}
                onPress={() => handleAcceptGift(gift.id)}
                activeOpacity={0.7}
              >
                <Text style={styles.acceptButtonText}>Accept</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.giftActionButton, styles.declineButton]}
                onPress={() => handleDeclineGift(gift.id)}
                activeOpacity={0.7}
              >
                <Text style={styles.declineButtonText}>Decline</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#8F243E', '#6B1A2E']}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Connections</Text>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8F243E" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8F243E', '#6B1A2E']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Connections</Text>
        <Text style={styles.headerSubtitle}>Your connections</Text>
      </LinearGradient>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'matches' && styles.tabActive]}
          onPress={() => setActiveTab('matches')}
        >
          <MessageCircle size={20} color={activeTab === 'matches' ? '#8F243E' : '#9CA3AF'} />
          <Text style={[styles.tabText, activeTab === 'matches' && styles.tabTextActive]}>
            Matches
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'likes' && styles.tabActive]}
          onPress={() => setActiveTab('likes')}
        >
          <Heart size={20} color={activeTab === 'likes' ? '#8F243E' : '#9CA3AF'} />
          <Text style={[styles.tabText, activeTab === 'likes' && styles.tabTextActive]}>
            Likes You
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'gifts' && styles.tabActive]}
          onPress={() => setActiveTab('gifts')}
        >
          <Gift size={20} color={activeTab === 'gifts' ? '#8F243E' : '#9CA3AF'} />
          <Text style={[styles.tabText, activeTab === 'gifts' && styles.tabTextActive]}>
            Gifts You
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'matches' && renderMatches()}
      {activeTab === 'likes' && renderLikes()}
      {activeTab === 'gifts' && renderGifts()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 4,
    fontFamily: Typography.body,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingHorizontal: 20,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#8F243E',
  },
  tabText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: 'Inter_500Medium',
  },
  tabTextActive: {
    color: '#8F243E',
    fontFamily: 'Inter_600SemiBold',
  },
  content: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
    fontFamily: 'Inter_700Bold',
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    fontFamily: Typography.body,
  },
  matchCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    alignItems: 'center',
  },
  matchImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 16,
  },
  matchInfo: {
    flex: 1,
  },
  matchHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  matchName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginRight: 8,
    fontFamily: 'Inter_600SemiBold',
  },
  matchAge: {
    fontSize: 16,
    color: '#6B7280',
    fontFamily: Typography.body,
  },
  lastMessage: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
    fontFamily: Typography.body,
  },
  matchDate: {
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: Typography.body,
  },
  messageTime: {
    fontSize: 12,
    color: '#9CA3AF',
    fontFamily: Typography.body,
  },
  unreadBadge: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#8F243E',
    marginLeft: 8,
  },
  likeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  likeImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 12,
  },
  likeInfo: {
    marginBottom: 12,
  },
  likeHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  likeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginRight: 8,
    fontFamily: 'Inter_600SemiBold',
  },
  likeAge: {
    fontSize: 16,
    color: '#6B7280',
    fontFamily: Typography.body,
  },
  likeCardType: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
    fontFamily: Typography.body,
  },
  likeNote: {
    fontSize: 14,
    color: '#4B5563',
    fontStyle: 'italic',
    marginBottom: 4,
    fontFamily: Typography.body,
  },
  likeTime: {
    fontSize: 12,
    color: '#9CA3AF',
    fontFamily: Typography.body,
  },
  sendGiftButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCE7F3',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  sendGiftText: {
    color: '#8F243E',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  giftCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  giftImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 12,
  },
  giftInfo: {
    marginBottom: 12,
  },
  giftHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  giftSenderName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginRight: 8,
    fontFamily: 'Inter_600SemiBold',
  },
  giftSenderAge: {
    fontSize: 16,
    color: '#6B7280',
    fontFamily: Typography.body,
  },
  giftDetails: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 12,
  },
  giftIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
  },
  giftText: {
    flex: 1,
  },
  giftName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  giftCardType: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
    fontFamily: Typography.body,
  },
  giftMessage: {
    fontSize: 14,
    color: '#4B5563',
    fontStyle: 'italic',
    fontFamily: Typography.body,
  },
  giftTime: {
    fontSize: 12,
    color: '#9CA3AF',
    fontFamily: Typography.body,
  },
  giftActions: {
    flexDirection: 'row',
    gap: 12,
  },
  giftActionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: '#8F243E',
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  declineButton: {
    backgroundColor: '#F3F4F6',
  },
  declineButtonText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});
