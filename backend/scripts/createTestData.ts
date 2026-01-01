import axios from 'axios';
import dotenv from 'dotenv';
import { supabase } from '../src/config/supabase';
import { GiftService } from '../src/services/giftService';
import { MatchService } from '../src/services/matchService';
import { ConversationService } from '../src/services/conversationService';
import { UserService } from '../src/services/userService';

dotenv.config();

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5002/api';

// Test user credentials
const TEST_USER = {
  email: 'testuser@trish.com',
  password: 'password123',
};

async function login(email: string, password: string): Promise<string> {
  const response = await axios.post(`${API_BASE_URL}/auth/login`, {
    email,
    password,
  });
  return response.data.token;
}

async function getUserId(token: string): Promise<string> {
  const response = await axios.get(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.user.id;
}

async function getOtherUsers(mainUserId: string): Promise<any[]> {
  const { data, error } = await supabase
    .from('users')
    .select('id, email, name')
    .neq('id', mainUserId)
    .eq('is_onboarding_completed', true)
    .limit(10);

  if (error) throw error;
  return data || [];
}

async function getGiftCatalog(): Promise<any[]> {
  const gifts = await GiftService.getCatalog();
  return gifts;
}

async function createMatchWithConversation(userId1: string, userId2: string) {
  // Check if match already exists
  let match = await MatchService.getMatchByUsers(userId1, userId2);
  
  if (!match) {
    // Create match
    match = await MatchService.create(userId1, userId2, 'gift');
    console.log(`✅ Created match between ${userId1} and ${userId2}`);
  } else {
    console.log(`ℹ️  Match already exists between ${userId1} and ${userId2}`);
  }

  // Check if conversation exists
  let conversation = await ConversationService.getByParticipants(userId1, userId2);
  
  if (!conversation) {
    // Create conversation
    conversation = await ConversationService.create([userId1, userId2]);
    console.log(`✅ Created conversation: ${conversation.id}`);
    
    // Update match with conversation
    if (!match.conversation_id) {
      await MatchService.update(match.id, { conversationId: conversation.id } as any);
    }
  } else {
    console.log(`ℹ️  Conversation already exists: ${conversation.id}`);
  }

  return { match, conversation };
}

async function sendGiftToUser(senderId: string, recipientId: string, giftId: string) {
  try {
    const sentGift = await GiftService.sendGift(senderId, recipientId, giftId);
    console.log(`✅ Sent gift ${giftId} from ${senderId} to ${recipientId}`);
    return sentGift;
  } catch (error: any) {
    if (error.message?.includes('already exists') || error.code === '23505') {
      console.log(`ℹ️  Gift already sent from ${senderId} to ${recipientId}`);
      return null;
    }
    throw error;
  }
}

async function createLike(senderId: string, recipientId: string) {
  try {
    const { data, error } = await supabase
      .from('user_interactions')
      .insert({
        sender_id: senderId,
        recipient_id: recipientId,
        interaction_type: 'like',
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        console.log(`ℹ️  Like already exists from ${senderId} to ${recipientId}`);
        return null;
      }
      throw error;
    }
    console.log(`✅ Created like from ${senderId} to ${recipientId}`);
    return data;
  } catch (error: any) {
    if (error.code === '23505') {
      return null;
    }
    throw error;
  }
}

async function createMessage(conversationId: string, senderId: string, content: string) {
  try {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: senderId,
        content,
      })
      .select()
      .single();

    if (error) throw error;
    console.log(`✅ Created message in conversation ${conversationId}`);
    return data;
  } catch (error: any) {
    console.error(`❌ Error creating message:`, error.message);
    return null;
  }
}

async function main() {
  console.log('🎯 Creating comprehensive test data...\n');

  try {
    // Login as main test user
    const mainToken = await login(TEST_USER.email, TEST_USER.password);
    const mainUserId = await getUserId(mainToken);
    console.log(`✅ Logged in as: ${TEST_USER.email} (${mainUserId})\n`);

    // Get other users
    const otherUsers = await getOtherUsers(mainUserId);
    console.log(`📋 Found ${otherUsers.length} other users\n`);

    if (otherUsers.length === 0) {
      console.log('❌ No other users found. Please create test users first.');
      return;
    }

    // Get gift catalog
    const gifts = await getGiftCatalog();
    console.log(`🎁 Found ${gifts.length} gifts in catalog\n`);

    if (gifts.length === 0) {
      console.log('❌ No gifts found. Please seed gifts first.');
      return;
    }

    // Select first 3 users for matches
    const usersForMatches = otherUsers.slice(0, 3);
    const usersForLikes = otherUsers.slice(3, 6);
    const usersForGifts = otherUsers.slice(6, 9);

    console.log('📝 Creating matches...\n');
    const matches: any[] = [];

    // Create matches (via gift acceptance)
    for (const user of usersForMatches) {
      try {
        // First, send a gift from the other user to main user (simulating received gift)
        const gift = gifts[0]; // Use first gift
        const sentGift = await sendGiftToUser(user.id, mainUserId, gift.id);
        
        if (sentGift) {
          // Accept the gift (this creates a match)
          const { data: acceptData, error: acceptError } = await supabase
            .from('sent_gifts')
            .update({ 
              status: 'accepted',
              responded_at: new Date().toISOString()
            })
            .eq('id', sentGift.id)
            .select()
            .single();

          if (acceptError) {
            console.error(`❌ Error accepting gift:`, acceptError.message);
            continue;
          }

          // Create match and conversation
          const { match, conversation } = await createMatchWithConversation(mainUserId, user.id);
          matches.push({ match, conversation, user });

          // Add a welcome message
          if (conversation) {
            await createMessage(conversation.id, user.id, `Hi! Thanks for accepting my gift! 🎁`);
            await createMessage(conversation.id, mainUserId, `Hey! Thanks for the gift! 😊`);
          }
        }
      } catch (err: any) {
        console.error(`❌ Error creating match with ${user.email}:`, err.message);
      }
    }

    console.log(`\n✅ Created ${matches.length} matches\n`);

    // Create likes (received by main user)
    console.log('💕 Creating likes...\n');
    let likesCount = 0;
    for (const user of usersForLikes) {
      try {
        const like = await createLike(user.id, mainUserId);
        if (like) likesCount++;
      } catch (err: any) {
        console.error(`❌ Error creating like from ${user.email}:`, err.message);
      }
    }
    console.log(`✅ Created ${likesCount} likes\n`);

    // Create received gifts (pending)
    console.log('🎁 Creating received gifts...\n');
    let giftsCount = 0;
    for (const user of usersForGifts) {
      try {
        const gift = gifts[Math.floor(Math.random() * gifts.length)];
        const sentGift = await sendGiftToUser(user.id, mainUserId, gift.id);
        if (sentGift) giftsCount++;
      } catch (err: any) {
        console.error(`❌ Error sending gift from ${user.email}:`, err.message);
      }
    }
    console.log(`✅ Created ${giftsCount} received gifts\n`);

    // Summary
    console.log('\n✨ Test data creation complete!\n');
    console.log('📊 Summary:');
    console.log(`   - Matches: ${matches.length}`);
    console.log(`   - Likes received: ${likesCount}`);
    console.log(`   - Gifts received: ${giftsCount}`);
    console.log('\n💡 You can now test:');
    console.log('   - Matches tab (should show matches)');
    console.log('   - Likes You tab (should show likes)');
    console.log('   - Gifts You tab (should show received gifts)');
    console.log('   - Chat functionality (open matches)');
    console.log('   - Gift acceptance in Wallet');

  } catch (error: any) {
    console.error('❌ Fatal error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

main();

