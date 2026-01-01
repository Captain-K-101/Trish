import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5002/api';

// Test user credentials
const TEST_USERS = [
  { email: 'testuser@trish.com', password: 'password123' },
  { email: 'testuser1@trish.com', password: 'password123' },
  { email: 'testuser2@trish.com', password: 'password123' },
  { email: 'testuser3@trish.com', password: 'password123' },
];

async function login(email: string, password: string): Promise<string> {
  const response = await axios.post(`${API_BASE_URL}/auth/login`, {
    email,
    password,
  });
  return response.data.token;
}

async function createMatch(user1Token: string, user2Token: string, user2Id: string) {
  try {
    // User 1 likes User 2
    await axios.post(
      `${API_BASE_URL}/matches/interact`,
      {
        recipientId: user2Id,
        interactionType: 'like',
      },
      {
        headers: { Authorization: `Bearer ${user1Token}` },
      }
    );
    console.log(`✅ User 1 liked User 2`);

    // User 2 likes User 1 back (creates match)
    const response = await axios.post(
      `${API_BASE_URL}/matches/interact`,
      {
        recipientId: await getUserId(user1Token),
        interactionType: 'like',
      },
      {
        headers: { Authorization: `Bearer ${user2Token}` },
      }
    );

    if (response.data.match) {
      console.log(`🎉 Match created! Conversation ID: ${response.data.match.conversationId}`);
      return response.data.match;
    }
  } catch (error: any) {
    if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
      console.log(`⏭️  Interaction already exists, checking for match...`);
      return null;
    }
    throw error;
  }
}

async function getUserId(token: string): Promise<string> {
  const response = await axios.get(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.user.id;
}

async function main() {
  console.log('🔗 Creating test matches...\n');

  try {
    // Login as main test user
    const mainToken = await login(TEST_USERS[0].email, TEST_USERS[0].password);
    const mainUserId = await getUserId(mainToken);
    console.log(`✅ Logged in as: ${TEST_USERS[0].email} (${mainUserId})\n`);

    // Create matches with other test users
    for (let i = 1; i < Math.min(4, TEST_USERS.length); i++) {
      try {
        const otherToken = await login(TEST_USERS[i].email, TEST_USERS[i].password);
        const otherUserId = await getUserId(otherToken);
        console.log(`\n📝 Creating match with: ${TEST_USERS[i].email} (${otherUserId})`);

        const match = await createMatch(mainToken, otherToken, otherUserId);
        if (match) {
          console.log(`✅ Match created successfully!`);
        } else {
          console.log(`ℹ️  Match may already exist`);
        }
      } catch (err: any) {
        console.error(`❌ Error creating match with ${TEST_USERS[i].email}:`, err.response?.data?.message || err.message);
      }
    }

    console.log('\n✨ Match creation complete!');
    console.log('\n💡 You can now test the gifting feature in the app.');
  } catch (error: any) {
    console.error('Fatal error:', error.message);
    process.exit(1);
  }
}

main();

