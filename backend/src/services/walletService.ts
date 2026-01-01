import { supabase } from '../config/supabase';
import { Wallet, Transaction } from '../types/supabase';

export class WalletService {
  // Find wallet by user ID
  static async findByUserId(userId: string): Promise<Wallet | null> {
    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error || !data) return null;
    return data as Wallet;
  }

  // Find wallet by ID
  static async findById(walletId: string): Promise<Wallet | null> {
    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('id', walletId)
      .single();

    if (error || !data) return null;
    return data as Wallet;
  }

  // Create wallet for user
  static async create(userId: string, initialBalance: number = 100): Promise<Wallet> {
    const { data, error } = await supabase
      .from('wallets')
      .insert({
        user_id: userId,
        balance: initialBalance,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Wallet;
  }

  // Update wallet balance
  static async updateBalance(walletId: string, newBalance: number): Promise<Wallet> {
    const { data, error } = await supabase
      .from('wallets')
      .update({ balance: newBalance })
      .eq('id', walletId)
      .select()
      .single();

    if (error) throw error;
    return data as Wallet;
  }

  // Add transaction
  static async addTransaction(transactionData: {
    walletId: string;
    type: 'credit' | 'debit';
    amount: number;
    description: string;
    reference?: string;
    metadata?: Record<string, any>;
  }): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .insert({
        wallet_id: transactionData.walletId,
        type: transactionData.type,
        amount: transactionData.amount,
        description: transactionData.description,
        reference: transactionData.reference || null,
        metadata: transactionData.metadata || null,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Transaction;
  }

  // Get transactions for wallet
  static async getTransactions(
    walletId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('wallet_id', walletId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return (data || []) as Transaction[];
  }

  // Credit wallet
  static async credit(walletId: string, amount: number, description: string): Promise<Wallet> {
    const wallet = await this.findById(walletId);
    if (!wallet) throw new Error('Wallet not found');

    const newBalance = Number(wallet.balance) + amount;
    await this.addTransaction({
      walletId,
      type: 'credit',
      amount,
      description,
    });

    return this.updateBalance(walletId, newBalance);
  }

  // Debit wallet
  static async debit(walletId: string, amount: number, description: string): Promise<Wallet> {
    const wallet = await this.findById(walletId);
    if (!wallet) throw new Error('Wallet not found');

    if (Number(wallet.balance) < amount) {
      throw new Error('Insufficient balance');
    }

    const newBalance = Number(wallet.balance) - amount;
    await this.addTransaction({
      walletId,
      type: 'debit',
      amount,
      description,
    });

    return this.updateBalance(walletId, newBalance);
  }
}

