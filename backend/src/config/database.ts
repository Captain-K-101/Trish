import { testConnection } from './supabase';

// Supabase connection (client is created in supabase.ts)
export const connectDatabase = async (): Promise<void> => {
  try {
    const connected = await testConnection();
    if (!connected) {
      throw new Error('Failed to connect to Supabase');
    }
    
    // Graceful shutdown
    process.on('SIGINT', async () => {
      console.log('Supabase connection closed through app termination');
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Failed to connect to Supabase:', error);
    process.exit(1);
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  // Supabase client doesn't require explicit disconnection
  // Connection is stateless
  console.log('Supabase connection closed');
}; 