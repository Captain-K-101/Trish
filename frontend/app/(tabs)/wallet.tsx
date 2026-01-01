import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Modal, TextInput, Alert, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/api';
import { Plus, ArrowDown, ArrowUp, Gift, Check, X } from 'lucide-react-native';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { router } from 'expo-router';
import { BrandColors, Typography } from '../../constants/theme';

interface Transaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  createdAt: string;
}

interface ReceivedGift {
  id: string;
  sender: {
    id: string;
    name: string;
    images: string[];
  };
  gift: {
    id: string;
    name: string;
    imageUrl: string;
    price: number;
  };
  message?: string;
  status: 'pending' | 'accepted' | 'rejected';
  sentAt: string;
}

export default function WalletScreen() {
  const { user } = useAuth();
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [amount, setAmount] = useState('');
  const [addingFunds, setAddingFunds] = useState(false);
  const [receivedGifts, setReceivedGifts] = useState<ReceivedGift[]>([]);
  const [loadingGifts, setLoadingGifts] = useState(false);
  const [respondingToGift, setRespondingToGift] = useState<string | null>(null);

  useEffect(() => {
    loadWalletData();
    loadReceivedGifts();
  }, []);

  const loadWalletData = async () => {
    try {
      setLoading(true);
      const [balanceResponse, transactionsResponse] = await Promise.all([
        api.get('/wallet/balance'),
        api.get('/wallet/transactions?limit=20'),
      ]);
      setBalance(balanceResponse.data.balance || 0);
      setTransactions(transactionsResponse.data.transactions || []);
    } catch (err: any) {
      console.error('Error loading wallet data:', err);
      const message = err.response?.data?.message || 'Unable to load wallet data. Please try again.';
      Alert.alert('Unable to Load Wallet', message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadReceivedGifts = async () => {
    try {
      setLoadingGifts(true);
      const response = await api.get('/gifts/received?limit=10');
      setReceivedGifts(response.data.sentGifts || []);
    } catch (err: any) {
      console.error('Error loading received gifts:', err);
      // Silently fail - not critical
    } finally {
      setLoadingGifts(false);
    }
  };

  const handleRespondToGift = async (giftId: string, status: 'accepted' | 'rejected') => {
    try {
      setRespondingToGift(giftId);
      await api.put(`/gifts/${giftId}/respond`, { status });
      
      // Update local state
      setReceivedGifts((prev) =>
        prev.map((gift) =>
          gift.id === giftId
            ? { ...gift, status }
            : gift
        )
      );
      
      if (status === 'accepted') {
        Alert.alert('Gift Accepted!', 'You accepted the gift. Points have been added to your wallet.');
        loadWalletData(); // Refresh balance
      } else {
        Alert.alert('Gift Rejected', 'The gift has been rejected.');
      }
    } catch (err: any) {
      console.error('Error responding to gift:', err);
      let message = 'Unable to process your response. Please try again.';
      if (err.response?.data?.message) {
        message = err.response.data.message;
      } else if (err.response?.status === 404) {
        message = 'Gift not found or has already been responded to.';
      }
      Alert.alert('Unable to Process', message);
    } finally {
      setRespondingToGift(null);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadWalletData();
  };

  const handleAddFunds = async () => {
    const amountNum = parseFloat(amount);
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }

    try {
      setAddingFunds(true);
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'wallet.tsx:handleAddFunds',message:'Making add funds request',data:{amount:amountNum,baseURL:api.defaults.baseURL,fullUrl:`${api.defaults.baseURL}/wallet/add-funds`},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
      // #endregion
      const response = await api.post('/wallet/add-funds', {
        amount: amountNum,
        paymentMethod: 'manual', // In production, integrate with Stripe/Payment gateway
      });
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'wallet.tsx:handleAddFunds',message:'Add funds success',data:{status:response.status,newBalance:response.data.newBalance},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
      // #endregion
      
      setBalance(response.data.newBalance);
      setAmount('');
      setShowAddFunds(false);
      Alert.alert('Success', `Added ${amountNum} points to your wallet!`);
      loadWalletData();
    } catch (err: any) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'wallet.tsx:handleAddFunds',message:'Add funds error',data:{message:err.message,hasResponse:!!err.response,status:err.response?.status,code:err.code,baseURL:err.config?.baseURL,url:err.config?.url,fullUrl:err.config?.baseURL?`${err.config.baseURL}/wallet/add-funds`:undefined},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
      // #endregion
      console.error('Error adding funds:', err);
      console.error('Error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        code: err.code,
        config: {
          url: err.config?.url,
          baseURL: err.config?.baseURL,
          method: err.config?.method,
        },
      });
      
      let message = 'Unable to add funds. Please check your connection and try again.';
      
      // Check for specific error types
      if (err.response) {
        // Server responded with an error
        if (err.response.data?.message) {
          message = err.response.data.message;
        } else if (err.response.status === 401) {
          message = 'Your session has expired. Please sign in again.';
        } else if (err.response.status === 403) {
          message = 'Invalid or expired token. Please sign in again.';
        } else if (err.response.status === 400) {
          message = err.response.data?.message || 'Invalid amount. Please enter a valid number.';
        } else if (err.response.status >= 500) {
          message = 'Server error. Please try again later.';
        } else {
          message = err.response.data?.message || `Error ${err.response.status}. Please try again.`;
        }
      } else if (err.request) {
        // Request was made but no response received (network error)
        if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
          message = 'Request timed out. Please check your connection and try again.';
        } else if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
          message = 'Unable to connect to server. Please check your internet connection and ensure the backend is running.';
        } else {
          message = 'Network error. Please check your connection and try again.';
        }
      } else {
        // Error setting up the request
        message = `Error: ${err.message || 'Unknown error occurred'}`;
      }
      
      Alert.alert('Unable to Add Funds', message);
    } finally {
      setAddingFunds(false);
    }
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const quickAddAmounts = [50, 100, 250, 500];

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#8F243E', '#6B1A2E']}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Wallet</Text>
          <Text style={styles.headerSubtitle}>Manage your points</Text>
        </LinearGradient>
        <ScrollView style={styles.content}>
          <View style={styles.balanceCard}>
            <SkeletonLoader width="60%" height={16} style={{ marginBottom: 8 }} />
            <SkeletonLoader width="80%" height={48} />
          </View>
          <View style={styles.card}>
            <SkeletonLoader width="40%" height={20} style={{ marginBottom: 16 }} />
            <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
              {[1, 2, 3, 4].map((i) => (
                <SkeletonLoader key={i} width={80} height={44} borderRadius={24} />
              ))}
            </View>
          </View>
          <View style={styles.card}>
            <SkeletonLoader width="50%" height={20} style={{ marginBottom: 16 }} />
            {[1, 2, 3].map((i) => (
              <View key={i} style={styles.transactionItem}>
                <SkeletonLoader width={40} height={40} borderRadius={20} style={{ marginRight: 12 }} />
                <View style={{ flex: 1 }}>
                  <SkeletonLoader width="70%" height={16} style={{ marginBottom: 8 }} />
                  <SkeletonLoader width="50%" height={12} />
                </View>
                <SkeletonLoader width={60} height={18} />
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8F243E', '#6B1A2E']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Wallet</Text>
        <Text style={styles.headerSubtitle}>Manage your points</Text>
      </LinearGradient>
      
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.balanceCard}>
          <Text style={styles.balanceTitle}>Current Balance</Text>
          <Text style={styles.balanceAmount}>{balance.toFixed(0)} points</Text>
          <TouchableOpacity
            style={styles.addFundsButton}
            onPress={() => setShowAddFunds(true)}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.addFundsButtonText}>Add Funds</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Add</Text>
          <View style={styles.quickAddContainer}>
            {quickAddAmounts.map((quickAmount) => (
              <TouchableOpacity
                key={quickAmount}
                style={styles.quickAddButton}
                onPress={() => {
                  setAmount(quickAmount.toString());
                  setShowAddFunds(true);
                }}
              >
                <Text style={styles.quickAddText}>+{quickAmount}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Transaction History</Text>
          {transactions.length === 0 ? (
            <View style={styles.emptyTransactions}>
              <Text style={styles.emptyText}>No transactions yet</Text>
            </View>
          ) : (
            transactions.map((transaction) => (
              <View key={transaction.id} style={styles.transactionItem}>
                <View style={styles.transactionIcon}>
                  {transaction.type === 'credit' ? (
                    <ArrowDown size={20} color="#10B981" />
                  ) : (
                    <ArrowUp size={20} color="#EF4444" />
                  )}
                </View>
                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionDescription}>
                    {transaction.description}
                  </Text>
                  <Text style={styles.transactionDate}>
                    {formatDate(transaction.createdAt)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.transactionAmount,
                    transaction.type === 'credit'
                      ? styles.creditAmount
                      : styles.debitAmount,
                  ]}
                >
                  {transaction.type === 'credit' ? '+' : '-'}
                  {Math.abs(transaction.amount).toFixed(0)}
                </Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Gift size={24} color="#8F243E" />
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Use Points</Text>
              <Text style={styles.infoDescription}>
                Send gifts, unlock premium features, and boost your profile
              </Text>
            </View>
          </View>
        </View>

        {/* Received Gifts Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Received Gifts</Text>
          {loadingGifts ? (
            <View style={styles.emptyTransactions}>
              <ActivityIndicator size="small" color="#8F243E" />
            </View>
          ) : receivedGifts.length === 0 ? (
            <View style={styles.emptyTransactions}>
              <Text style={styles.emptyText}>No gifts received yet</Text>
            </View>
          ) : (
            receivedGifts.map((gift) => (
              <View key={gift.id} style={styles.giftItem}>
                <Image
                  source={{ uri: gift.sender.images[0] || 'https://via.placeholder.com/50' }}
                  style={styles.senderImage}
                />
                <View style={styles.giftInfo}>
                  <Text style={styles.giftSenderName}>{gift.sender.name}</Text>
                  <View style={styles.giftDetails}>
                    <Image
                      source={{ uri: gift.gift.imageUrl || 'https://via.placeholder.com/40' }}
                      style={styles.giftImage}
                    />
                    <View style={styles.giftText}>
                      <Text style={styles.giftName}>{gift.gift.name}</Text>
                      {gift.message && (
                        <Text style={styles.giftMessage}>{gift.message}</Text>
                      )}
                    </View>
                  </View>
                </View>
                {gift.status === 'pending' ? (
                  <View style={styles.giftActions}>
                    <TouchableOpacity
                      style={[styles.giftActionButton, styles.acceptButton]}
                      onPress={() => handleRespondToGift(gift.id, 'accepted')}
                      disabled={respondingToGift === gift.id}
                    >
                      {respondingToGift === gift.id ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Check size={20} color="#FFFFFF" />
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.giftActionButton, styles.rejectButton]}
                      onPress={() => handleRespondToGift(gift.id, 'rejected')}
                      disabled={respondingToGift === gift.id}
                    >
                      <X size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.giftStatus}>
                    <Text
                      style={[
                        styles.giftStatusText,
                        gift.status === 'accepted' ? styles.acceptedText : styles.rejectedText,
                      ]}
                    >
                      {gift.status === 'accepted' ? 'Accepted' : 'Rejected'}
                    </Text>
                  </View>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal
        visible={showAddFunds}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAddFunds(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Funds</Text>
            <Text style={styles.modalSubtitle}>
              Enter the amount of points you want to add
            </Text>
            
            <TextInput
              style={styles.amountInput}
              placeholder="Enter amount"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowAddFunds(false);
                  setAmount('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleAddFunds}
                disabled={addingFunds}
              >
                {addingFunds ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.confirmButtonText}>Add</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  content: {
    flex: 1,
    padding: 20,
  },
  balanceCard: {
    backgroundColor: '#10B981',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  balanceTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: Typography.body,
  },
  balanceAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
    marginBottom: 16,
    fontFamily: 'Inter_700Bold',
  },
  addFundsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 8,
  },
  addFundsButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
    fontFamily: Typography.bodyBold,
  },
  quickAddContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickAddButton: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    minWidth: 80,
    alignItems: 'center',
  },
  quickAddText: {
    color: '#1F2937',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: Typography.body,
  },
  transactionDate: {
    fontSize: 12,
    color: '#9CA3AF',
    fontFamily: Typography.body,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: Typography.bodyBold,
  },
  creditAmount: {
    color: '#10B981',
  },
  debitAmount: {
    color: '#EF4444',
  },
  emptyTransactions: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
    fontFamily: Typography.body,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: Typography.bodyBold,
  },
  infoDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    fontFamily: Typography.body,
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
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    fontFamily: 'Inter_700Bold',
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 24,
    fontFamily: Typography.body,
  },
  amountInput: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    marginBottom: 24,
    fontFamily: Typography.body,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    color: '#1F2937',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  confirmButton: {
    backgroundColor: '#8F243E',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  giftItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  senderImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
    backgroundColor: '#E5E7EB',
  },
  giftInfo: {
    flex: 1,
  },
  giftSenderName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
    fontFamily: Typography.bodyBold,
  },
  giftDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  giftImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#E5E7EB',
  },
  giftText: {
    flex: 1,
  },
  giftName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: Typography.bodyBold,
  },
  giftMessage: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: Typography.body,
  },
  giftActions: {
    flexDirection: 'row',
    gap: 8,
  },
  giftActionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: '#10B981',
  },
  rejectButton: {
    backgroundColor: '#EF4444',
  },
  giftStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  giftStatusText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  acceptedText: {
    color: '#10B981',
  },
  rejectedText: {
    color: '#EF4444',
  },
});
