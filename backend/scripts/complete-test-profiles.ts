import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Sample images (using placeholder service)
const getSampleImages = (seed: number) => {
  const baseImages = [
    `https://i.pravatar.cc/400?img=${seed}`,
    `https://i.pravatar.cc/400?img=${seed + 10}`,
    `https://i.pravatar.cc/400?img=${seed + 20}`,
    `https://i.pravatar.cc/400?img=${seed + 30}`,
    `https://i.pravatar.cc/400?img=${seed + 40}`,
    `https://i.pravatar.cc/400?img=${seed + 50}`,
  ];
  return baseImages;
};

// Sample prompts with answers
const getSamplePrompts = () => {
  return [
    {
      prompt_id: 'two_truths_lie',
      prompt_text: 'Two truths and a lie',
      answer: 'I\'ve traveled to 15 countries, I can speak 4 languages fluently, and I\'ve never been on a roller coaster. (The roller coaster part is the lie!)',
    },
    {
      prompt_id: 'perfect_weekend',
      prompt_text: 'My perfect weekend',
      answer: 'A mix of outdoor adventure and cozy relaxation. Saturday morning hike, afternoon farmers market, then cooking a great meal with friends.',
    },
    {
      prompt_id: 'most_irrational_fear',
      prompt_text: 'My most irrational fear',
      answer: 'Running out of good books to read. I know there are millions out there, but the thought of having nothing compelling to pick up gives me anxiety!',
    },
    {
      prompt_id: 'simple_pleasures',
      prompt_text: 'My simple pleasures',
      answer: 'The smell of coffee in the morning, finding a great song I haven\'t heard in years, and that first bite of really good pizza.',
    },
  ];
};

// Sample bios
const sampleBios = [
  'Adventure seeker who loves hiking, photography, and trying new restaurants. Always up for a spontaneous trip or deep conversation over coffee.',
  'Creative soul who enjoys painting, live music, and meaningful connections. Looking for someone to share adventures and quiet moments with.',
  'Fitness enthusiast and foodie who believes in work-life balance. Love traveling, cooking, and finding hidden gems in the city.',
  'Bookworm and coffee addict who enjoys yoga, farmers markets, and deep conversations. Looking for someone genuine and kind-hearted.',
  'Tech professional who loves the outdoors. Weekends are for hiking, trying new recipes, and exploring local art galleries.',
  'Musician and traveler who values authentic connections. Passionate about music, culture, and finding the perfect brunch spot.',
  'Writer and nature lover who enjoys reading, camping, and stargazing. Looking for someone who appreciates both adventure and quiet moments.',
  'Artist and food enthusiast who loves cooking, museums, and spontaneous road trips. Always curious about the world around me.',
  'Engineer who loves problem-solving and rock climbing. Enjoy board games, craft beer, and finding the best sunset spots.',
  'Teacher and yoga instructor who values growth and connection. Love reading, hiking, and meaningful conversations over good food.',
];

async function completeTestProfiles() {
  try {
    console.log('🔍 Fetching all users with incomplete profiles...');

    // Get all users who have completed onboarding
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, name, email, images, bio')
      .eq('is_onboarding_completed', true);

    if (usersError) {
      console.error('Error fetching users:', usersError);
      return;
    }

    if (!users || users.length === 0) {
      console.log('No users found with completed onboarding');
      return;
    }

    console.log(`📋 Found ${users.length} users to update`);

    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      console.log(`\n🔄 Processing user ${i + 1}/${users.length}: ${user.name} (${user.email})`);

      const updates: any = {};
      let needsUpdate = false;

      // Ensure 6 images
      const currentImages = user.images || [];
      if (currentImages.length !== 6) {
        updates.images = getSampleImages(i);
        needsUpdate = true;
        console.log(`  📸 Updating images: ${currentImages.length} -> 6`);
      }

      // Ensure bio exists
      if (!user.bio || user.bio.trim().length === 0) {
        updates.bio = sampleBios[i % sampleBios.length];
        needsUpdate = true;
        console.log(`  📝 Adding bio`);
      }

      // Update user if needed
      if (needsUpdate) {
        const { error: updateError } = await supabase
          .from('users')
          .update(updates)
          .eq('id', user.id);

        if (updateError) {
          console.error(`  ❌ Error updating user ${user.name}:`, updateError);
          continue;
        }
        console.log(`  ✅ Updated user profile`);
      }

      // Check and update prompts
      const { data: existingPrompts } = await supabase
        .from('user_prompts')
        .select('*')
        .eq('user_id', user.id);

      const promptCount = existingPrompts?.length || 0;
      if (promptCount < 4) {
        console.log(`  💬 Updating prompts: ${promptCount} -> 4`);

        // Delete existing prompts to replace them
        await supabase
          .from('user_prompts')
          .delete()
          .eq('user_id', user.id);

        // Insert 4 new prompts
        const prompts = getSamplePrompts();
        const promptsToInsert = prompts.map((prompt, index) => ({
          user_id: user.id,
          prompt_id: prompt.prompt_id,
          prompt_text: prompt.prompt_text,
          answer: prompt.answer,
          display_order: index,
        }));

        const { error: promptsError } = await supabase
          .from('user_prompts')
          .insert(promptsToInsert);

        if (promptsError) {
          console.error(`  ❌ Error updating prompts for ${user.name}:`, promptsError);
        } else {
          console.log(`  ✅ Updated prompts`);
        }
      } else {
        console.log(`  ✅ Already has ${promptCount} prompts`);
      }
    }

    console.log('\n✅ All test profiles completed!');
  } catch (error) {
    console.error('❌ Error completing test profiles:', error);
    process.exit(1);
  }
}

completeTestProfiles()
  .then(() => {
    console.log('\n🎉 Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });

