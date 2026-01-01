import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

import { connectDatabase } from './config/database';
import authRoutes from './routes/auth';
import onboardingRoutes from './routes/onboarding';
import verificationRoutes from './routes/verification';
import safetyRoutes from './routes/safety';
import subscriptionRoutes from './routes/subscriptions';
import analyticsRoutes from './routes/analytics';
import userRoutes from './routes/users';
import matchRoutes from './routes/matches';
import messageRoutes from './routes/messages';
import walletRoutes from './routes/wallet';
import giftRoutes from './routes/gifts';
import discoverRoutes from './routes/discover';
import likesRoutes from './routes/likes';
import profileActionsRoutes from './routes/profileActions';
import uploadRoutes from './routes/upload';
import { setupSocketIO } from './config/socket';

dotenv.config();

const app = express();
const server = createServer(app);

const PORT = process.env.PORT || 5000;
const SOCKET_PORT = parseInt(process.env.SOCKET_PORT || '5001');

// Create Socket.IO server with error handling for port conflicts
let io: Server;
try {
  io = new Server(SOCKET_PORT, {
    cors: {
      origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
      methods: ['GET', 'POST'],
      credentials: true,
    },
    allowEIO3: true,
  });
} catch (error: any) {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${SOCKET_PORT} is already in use. Please kill the process using it:`);
    console.error(`   Run: lsof -ti:${SOCKET_PORT} | xargs kill -9`);
    process.exit(1);
  }
  throw error;
}

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'), // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));
app.use(limiter);
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV 
  });
});

// Test endpoint for Android emulator
app.get('/test', (req, res) => {
  res.json({ 
    message: 'Backend is accessible from Android emulator!',
    timestamp: new Date().toISOString(),
    headers: req.headers
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api/safety', safetyRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/gifts', giftRoutes);
app.use('/api/discover', discoverRoutes);
app.use('/api/likes', likesRoutes);
app.use('/api/profile-actions', profileActionsRoutes);
app.use('/api/upload', uploadRoutes);

// Setup Socket.IO
setupSocketIO(io);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
const startServer = async () => {
  try {
    await connectDatabase();
    
    // Initialize storage bucket
    try {
      const { StorageService } = await import('./services/storageService');
      await StorageService.initializeBucket();
    } catch (storageError: any) {
      console.warn('⚠️  Failed to initialize storage bucket:', storageError.message);
      console.warn('   Image uploads may not work. Check Supabase Storage configuration.');
    }
    
    server.on('error', (error: any) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Please kill the process using it:`);
        console.error(`   Run: lsof -ti:${PORT} | xargs kill -9`);
        process.exit(1);
      }
      throw error;
    });

    server.listen(Number(PORT), '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📱 Environment: ${process.env.NODE_ENV}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
      console.log(`🌐 Accessible from network: http://192.168.1.11:${PORT}/health`);
      console.log(`📱 Accessible from Android emulator: http://10.0.2.2:${PORT}/health`);
      console.log(`🔌 Socket.IO running on port ${SOCKET_PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer(); 