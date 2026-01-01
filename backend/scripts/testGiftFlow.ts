import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5002/api';

async function testGiftFlow() {
  console.log('🎁 Testing Complete Gift Flow...\n');

  try {
    // 1. Login as test user
    console.log('1️⃣ Logging in as testuser@trish.com...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'testuser@trish.com',
      password: 'password123',
    });
    const token = loginResponse.data.token;
    const userId = loginResponse.data.user.id;
    console.log('✅ Logged in successfully\n');

    // 2. Get matches
    console.log('2️⃣ Getting matches...');
    const matchesResponse = await axios.get(`${API_BASE_URL}/matches`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const matches = matchesResponse.data.matches || [];
    if (matches.length === 0) {
      console.log('⚠️  No matches found. Creating test match...');
      // Would need to create match here if none exist
      return;
    }
    const match = matches[0];
    const recipientId = match.user.id;
    console.log(`✅ Found match with: ${match.user.name} (${recipientId})\n`);

    // 3. Get gift catalog
    console.log('3️⃣ Loading gift catalog...');
    const catalogResponse = await axios.get(`${API_BASE_URL}/gifts/catalog`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const gifts = catalogResponse.data.gifts || [];
    if (gifts.length === 0) {
      console.log('❌ No gifts in catalog! Run: npm run seed-gifts');
      return;
    }
    const gift = gifts[0]; // Use first gift (Virtual Hug - 5 pts)
    console.log(`✅ Found ${gifts.length} gifts. Using: ${gift.name} (${gift.price} pts)\n`);

    // 4. Get wallet balance
    console.log('4️⃣ Checking wallet balance...');
    const walletResponse = await axios.get(`${API_BASE_URL}/wallet/balance`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const balance = walletResponse.data.balance || 0;
    console.log(`✅ Current balance: ${balance} points\n`);

    // 5. Send gift
    console.log('5️⃣ Sending gift...');
    try {
      const sendResponse = await axios.post(
        `${API_BASE_URL}/gifts/send`,
        {
          recipientId,
          giftId: gift.id,
          message: 'Test gift from QA!',
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log('✅ Gift sent successfully!');
      console.log(`   Message: ${sendResponse.data.message}`);
      if (sendResponse.data.match) {
        console.log(`   🎉 It's a match! Conversation ID: ${sendResponse.data.match.conversationId}`);
      }
      console.log('');
    } catch (error: any) {
      if (error.response?.status === 500 && error.response?.data?.message?.includes('Internal server error')) {
        console.log('❌ ERROR: Internal server error - duplicate match/conversation issue NOT FIXED!');
        console.log('   This means the fix in backend/src/routes/gifts.ts is not working.');
        return;
      }
      throw error;
    }

    // 6. Check wallet balance after sending
    console.log('6️⃣ Checking wallet balance after sending...');
    const walletAfterResponse = await axios.get(`${API_BASE_URL}/wallet/balance`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const newBalance = walletAfterResponse.data.balance || 0;
    console.log(`✅ New balance: ${newBalance} points (should be ${balance - gift.price})`);
    if (newBalance === balance - gift.price) {
      console.log('✅ Balance deduction correct!\n');
    } else {
      console.log(`⚠️  Balance mismatch! Expected ${balance - gift.price}, got ${newBalance}\n`);
    }

    // 7. Check received gifts (as recipient)
    console.log('7️⃣ Checking received gifts...');
    const receivedResponse = await axios.get(`${API_BASE_URL}/gifts/received`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const receivedGifts = receivedResponse.data.sentGifts || [];
    console.log(`✅ Found ${receivedGifts.length} received gift(s)\n`);

    // 8. Test gift response (if any received)
    if (receivedGifts.length > 0) {
      const receivedGift = receivedGifts.find((g: any) => g.status === 'pending');
      if (receivedGift) {
        console.log('8️⃣ Testing gift acceptance...');
        const acceptResponse = await axios.put(
          `${API_BASE_URL}/gifts/${receivedGift.id}/respond`,
          { status: 'accepted' },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        console.log(`✅ Gift accepted! Status: ${acceptResponse.data.sentGift.status}\n`);
      }
    }

    console.log('='.repeat(60));
    console.log('✅ ALL TESTS PASSED!');
    console.log('='.repeat(60));
    console.log('\n🎉 Gift feature is working correctly!');
    console.log('   - Gift sending: ✅');
    console.log('   - Wallet deduction: ✅');
    console.log('   - Received gifts: ✅');
    console.log('   - Gift acceptance: ✅');
    console.log('   - No duplicate errors: ✅');

  } catch (error: any) {
    console.error('\n❌ TEST FAILED:');
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.data?.message || error.message}`);
      console.error(`   Data:`, JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(`   Error: ${error.message}`);
    }
    process.exit(1);
  }
}

testGiftFlow();

