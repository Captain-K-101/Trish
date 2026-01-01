import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { WalletService } from '../services/walletService';

const router = express.Router();

// Get wallet balance
router.get('/balance', authenticateToken, async (req: any, res) => {
  try {
    let wallet = await WalletService.findByUserId(req.user.id);
    
    if (!wallet) {
      // Create wallet if it doesn't exist
      wallet = await WalletService.create(req.user.id, 100);
    }

    res.json({ balance: Number(wallet.balance) });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get transaction history
router.get('/transactions', authenticateToken, async (req: any, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const wallet = await WalletService.findByUserId(req.user.id);
    if (!wallet) {
      return res.status(404).json({ message: 'Wallet not found' });
    }

    const transactions = await WalletService.getTransactions(
      wallet.id,
      parseInt(limit as string),
      skip
    );

    // Get total count
    const allTransactions = await WalletService.getTransactions(wallet.id, 1000, 0);
    const total = allTransactions.length;

    res.json({
      transactions: transactions.map(t => ({
        id: t.id,
        walletId: t.wallet_id,
        type: t.type,
        amount: Number(t.amount),
        description: t.description,
        reference: t.reference,
        metadata: t.metadata,
        createdAt: t.created_at,
      })),
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Add funds to wallet
router.post('/add-funds', authenticateToken, async (req: any, res) => {
  try {
    const { amount, paymentMethod } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    let wallet = await WalletService.findByUserId(req.user.id);
    if (!wallet) {
      wallet = await WalletService.create(req.user.id, 0);
    }

    // In a real app, you would process payment here
    // For now, we'll just add the funds directly
    const updatedWallet = await WalletService.credit(
      wallet.id,
      amount,
      `Added ${amount} points via ${paymentMethod || 'manual'}`
    );

    // Get the latest transaction
    const transactions = await WalletService.getTransactions(wallet.id, 1, 0);
    const transaction = transactions[0];

    res.json({
      message: 'Funds added successfully',
      newBalance: Number(updatedWallet.balance),
      transaction: transaction ? {
        id: transaction.id,
        type: transaction.type,
        amount: Number(transaction.amount),
        description: transaction.description,
        createdAt: transaction.created_at
      } : null
    });
  } catch (error) {
    console.error('Add funds error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router; 