import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Modal, Image, Alert, FlatList } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, router } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { api, getSocketUrlSync } from '../../lib/api';
import { Send, ArrowLeft, Gift, X } from 'lucide-react-native';
import { io, Socket } from 'socket.io-client';

interface Message {
  id: string;
  sender_id: string;
  text: string;
  created_at: string;
  is_read: boolean;
}

interface Gift {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  price: number;
  category: string;
}

export default function ChatScreen() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  
  // Gift states
  const [showGiftCatalog, setShowGiftCatalog] = useState(false);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [loadingGifts, setLoadingGifts] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [sendingGift, setSendingGift] = useState<string | null>(null);
  const [recipientId, setRecipientId] = useState<string | null>(null);

  useEffect(() => {
    loadMessages();
    setupSocket();
    loadWalletBalance();
    loadConversation();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [conversationId]);

  const loadConversation = async () => {
    try {
      const response = await api.get(`/messages/conversations/${conversationId}`);
      // Get recipient from conversation participants (preferred)
      if (response.data.conversation?.participants && user) {
        const participants = response.data.conversation.participants;
        const recipientId = participants.find((id: string) => id !== user.id);
        if (recipientId) {
          setRecipientId(recipientId);
          return;
        }
      }
      // Fallback: Get recipient from messages if no participants
      if (response.data.messages && response.data.messages.length > 0) {
        // Find a message from the other user
        const otherUserMsg = response.data.messages.find(
          (msg: any) => (msg.sender?.id || msg.sender_id) !== user?.id
        );
        if (otherUserMsg) {
          setRecipientId(otherUserMsg.sender?.id || otherUserMsg.sender_id);
        }
      }
    } catch (err) {
      console.error('Error loading conversation:', err);
    }
  };

  const setupSocket = () => {
    const socketUrl = process.env.EXPO_PUBLIC_SOCKET_URL || getSocketUrlSync();
    const newSocket = io(socketUrl, {
      transports: ['websocket'],
    });

    newSocket.on('connect', () => {
      console.log('Socket connected');
      newSocket.emit('join_conversation', conversationId);
    });

    newSocket.on('new_message', (message: Message) => {
      setMessages((prev) => [...prev, message]);
      scrollToBottom();
    });

    newSocket.on('message_read', (data: { messageId: string }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === data.messageId ? { ...msg, is_read: true } : msg
        )
      );
    });

    setSocket(newSocket);
  };

  const loadMessages = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/messages/conversations/${conversationId}`);
      const messagesData = response.data.messages || [];
      
      // Get recipient ID from conversation participants
      if (response.data.conversation?.participants && user) {
        const participants = response.data.conversation.participants;
        const recipientId = participants.find((id: string) => id !== user.id);
        if (recipientId) {
          setRecipientId(recipientId);
        }
      }
      
      // Transform API response to match our interface
      const transformedMessages = messagesData.map((msg: any) => ({
        id: msg.id,
        sender_id: msg.sender?.id || msg.sender_id,
        text: msg.content || msg.text,
        created_at: msg.createdAt || msg.created_at,
        is_read: msg.isRead || msg.is_read || false,
      }));
      setMessages(transformedMessages);
      setTimeout(() => scrollToBottom(), 100);
    } catch (err: any) {
      console.error('Error loading messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!messageText.trim() || sending) return;

    const text = messageText.trim();
    setMessageText('');
    setSending(true);

    try {
      const response = await api.post(`/messages/conversations/${conversationId}`, {
        content: text,
        messageType: 'text',
      });

      const messageData = response.data.message;
      // Transform API response to match our interface
      const newMessage = {
        id: messageData.id,
        sender_id: messageData.sender?.id || user?.id,
        text: messageData.content || messageData.text,
        created_at: messageData.createdAt || messageData.created_at,
        is_read: messageData.isRead || messageData.is_read || false,
      };
      
      setMessages((prev) => [...prev, newMessage]);
      
      if (socket) {
        socket.emit('send_message', {
          conversationId,
          message: newMessage,
        });
      }

      setTimeout(() => scrollToBottom(), 100);
    } catch (err: any) {
      console.error('Error sending message:', err);
      setMessageText(text); // Restore message on error
      const message = err.response?.data?.message || 'Unable to send message. Please check your connection and try again.';
      Alert.alert('Unable to Send', message);
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  const loadWalletBalance = async () => {
    try {
      const response = await api.get('/wallet/balance');
      setWalletBalance(response.data.balance || 0);
    } catch (err) {
      console.error('Error loading wallet balance:', err);
    }
  };

  const loadGiftCatalog = async () => {
    try {
      setLoadingGifts(true);
      const response = await api.get('/gifts/catalog');
      setGifts(response.data.gifts || []);
    } catch (err: any) {
      console.error('Error loading gift catalog:', err);
      const message = err.response?.data?.message || 'Unable to load gift catalog. Please check your connection and try again.';
      Alert.alert('Unable to Load Gifts', message);
    } finally {
      setLoadingGifts(false);
    }
  };

  const handleOpenGiftCatalog = () => {
    setShowGiftCatalog(true);
    if (gifts.length === 0) {
      loadGiftCatalog();
    }
  };

  const handleSendGift = async (gift: Gift, giftMessage?: string) => {
    if (walletBalance < gift.price) {
      Alert.alert('Insufficient Balance', `You need ${gift.price} points to send this gift. Your current balance is ${walletBalance} points.`);
      return;
    }

    try {
      setSendingGift(gift.id);
      
      if (!recipientId) {
        Alert.alert('Unable to Send Gift', 'Unable to identify the recipient. Please try again or restart the conversation.');
        return;
      }

      const response = await api.post('/gifts/send', {
        recipientId,
        giftId: gift.id,
        message: giftMessage || '',
      });

      setShowGiftCatalog(false);
      setWalletBalance(walletBalance - gift.price);
      
      // Add gift message to chat
      const giftMessageObj: Message = {
        id: response.data.sentGift.id,
        sender_id: user?.id || '',
        text: `🎁 Sent ${gift.name}${giftMessage ? `: ${giftMessage}` : ''}`,
        created_at: new Date().toISOString(),
        is_read: false,
      };
      setMessages((prev) => [...prev, giftMessageObj]);
      
      if (response.data.match) {
        Alert.alert(
          "It's a Match! 🎉",
          'You sent a gift and it\'s a match!',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Gift Sent!', `${gift.name} has been sent successfully.`);
      }
      
      scrollToBottom();
    } catch (err: any) {
      console.error('Error sending gift:', err);
      let message = 'Unable to send gift. Please try again.';
      if (err.response?.data?.message) {
        message = err.response.data.message;
      } else if (err.response?.status === 400) {
        message = 'Unable to send gift. Please check your balance and try again.';
      } else if (err.response?.status === 404) {
        message = 'Gift not found. Please try selecting a different gift.';
      }
      Alert.alert('Unable to Send Gift', message);
    } finally {
      setSendingGift(null);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#E94E87', '#8B5CF6']}
          style={styles.header}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Loading...</Text>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E94E87" />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <LinearGradient
        colors={['#E94E87', '#8B5CF6']}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chat</Text>
      </LinearGradient>

      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        onContentSizeChange={scrollToBottom}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No messages yet</Text>
            <Text style={styles.emptySubtext}>Start the conversation!</Text>
          </View>
        ) : (
          messages.map((message, index) => {
            const isOwn = message.sender_id === user?.id;
            const showAvatar = index === 0 || messages[index - 1].sender_id !== message.sender_id;

            return (
              <View
                key={message.id}
                style={[
                  styles.messageWrapper,
                  isOwn ? styles.ownMessageWrapper : styles.otherMessageWrapper,
                ]}
              >
                <View
                  style={[
                    styles.messageBubble,
                    isOwn ? styles.ownMessage : styles.otherMessage,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      isOwn ? styles.ownMessageText : styles.otherMessageText,
                    ]}
                  >
                    {message.text}
                  </Text>
                  <Text
                    style={[
                      styles.messageTime,
                      isOwn ? styles.ownMessageTime : styles.otherMessageTime,
                    ]}
                  >
                    {formatTime(message.created_at)}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TouchableOpacity
          style={styles.giftButton}
          onPress={handleOpenGiftCatalog}
        >
          <Gift size={24} color="#E94E87" />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          value={messageText}
          onChangeText={setMessageText}
          placeholder="Type a message..."
          placeholderTextColor="#9CA3AF"
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendButton, (!messageText.trim() || sending) && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={!messageText.trim() || sending}
        >
          {sending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Send size={20} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>

      {/* Gift Catalog Modal */}
      <Modal
        visible={showGiftCatalog}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowGiftCatalog(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send a Gift</Text>
              <TouchableOpacity
                onPress={() => setShowGiftCatalog(false)}
                style={styles.closeButton}
              >
                <X size={24} color="#1F2937" />
              </TouchableOpacity>
            </View>
            <Text style={styles.balanceText}>Your Balance: {walletBalance} points</Text>
            
            {loadingGifts ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#E94E87" />
              </View>
            ) : gifts.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No gifts available</Text>
              </View>
            ) : (
              <FlatList
                data={gifts}
                numColumns={2}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.giftItem,
                      walletBalance < item.price && styles.giftItemDisabled
                    ]}
                    onPress={() => handleSendGift(item)}
                    disabled={walletBalance < item.price || sendingGift === item.id}
                  >
                    {sendingGift === item.id ? (
                      <ActivityIndicator size="small" color="#E94E87" />
                    ) : (
                      <>
                        <Image
                          source={{ uri: item.imageUrl || 'https://via.placeholder.com/80' }}
                          style={styles.giftImage}
                        />
                        <Text style={styles.giftName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={styles.giftPrice}>{item.price} pts</Text>
                        {walletBalance < item.price && (
                          <Text style={styles.insufficientText}>Insufficient</Text>
                        )}
                      </>
                    )}
                  </TouchableOpacity>
                )}
                contentContainerStyle={styles.giftsList}
              />
            )}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  messagesContent: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B7280',
    marginBottom: 8,
    fontFamily: Typography.bodyBold,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: Typography.body,
  },
  messageWrapper: {
    marginBottom: 12,
    flexDirection: 'row',
  },
  ownMessageWrapper: {
    justifyContent: 'flex-end',
  },
  otherMessageWrapper: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  ownMessage: {
    backgroundColor: BrandColors.primary,
    borderBottomRightRadius: 4,
  },
  otherMessage: {
    backgroundColor: '#E5E7EB',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
    fontFamily: Typography.body,
  },
  ownMessageText: {
    color: '#FFFFFF',
  },
  otherMessageText: {
    color: '#1F2937',
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
    fontFamily: Typography.body,
  },
  ownMessageTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  otherMessageTime: {
    color: '#9CA3AF',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    alignItems: 'flex-end',
  },
  giftButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 16,
    fontFamily: Typography.body,
    marginRight: 8,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: BrandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    fontFamily: 'Inter_700Bold',
  },
  closeButton: {
    padding: 4,
  },
  balanceText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 20,
    fontFamily: Typography.body,
  },
  giftsList: {
    paddingBottom: 20,
  },
  giftItem: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    margin: 6,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  giftItemDisabled: {
    opacity: 0.5,
  },
  giftImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#E5E7EB',
  },
  giftName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    textAlign: 'center',
    fontFamily: Typography.bodyBold,
  },
  giftPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: BrandColors.primary,
    fontFamily: 'Inter_700Bold',
  },
  insufficientText: {
    fontSize: 10,
    color: '#EF4444',
    marginTop: 4,
    fontFamily: Typography.body,
  },
});

