import axios from 'axios';
import { supabase } from '../src/config/supabase';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Get port from env or default to 5002 (matches env.example)
const PORT = process.env.PORT || '5002';
const API_BASE_URL = process.env.API_BASE_URL || `http://localhost:${PORT}/api`;

interface TestUser {
  email: string;
  password: string;
  name: string;
  dateOfBirth: string; // ISO date string
  gender: 'male' | 'female';
  orientation: 'straight' | 'bisexual' | 'gay' | 'lesbian';
  location: { coordinates: [number, number] };
  images: string[];
  ageRange: { min: number; max: number };
  maxDistance: number;
  genderPreference: ('male' | 'female' | 'non-binary' | 'all')[];
  relationshipGoals: 'casual' | 'serious' | 'marriage' | 'friendship' | 'not_sure';
  bio: string;
  interests: string[];
  prompts: Array<{
    prompt_id: string;
    prompt_text: string;
    answer: string;
  }>;
}

// Calculate date of birth from age
const getDateOfBirth = (age: number): string => {
  const today = new Date();
  const birthYear = today.getFullYear() - age;
  const birthMonth = today.getMonth();
  const birthDay = today.getDate();
  return new Date(birthYear, birthMonth, birthDay).toISOString();
};

// Test user data - 5 female, 5 male
const testUsers: TestUser[] = [
  // Female Profiles
  {
    email: 'testuser1@trish.com',
    password: 'password123',
    name: 'Sarah Johnson',
    dateOfBirth: getDateOfBirth(28),
    gender: 'female',
    orientation: 'straight',
    location: { coordinates: [-74.006, 40.7128] }, // Manhattan
    images: [
      'https://i.pravatar.cc/400?img=47',
      'https://i.pravatar.cc/400?img=48',
      'https://i.pravatar.cc/400?img=49',
      'https://i.pravatar.cc/400?img=50'
    ],
    ageRange: { min: 25, max: 35 },
    maxDistance: 30,
    genderPreference: ['male'],
    relationshipGoals: 'serious',
    bio: 'Marketing manager who loves brunch, travel, and good conversations. Always up for trying new restaurants!',
    interests: ['Food', 'Travel', 'Photography', 'Yoga', 'Wine'],
    prompts: [
      {
        prompt_id: 'two_truths_lie',
        prompt_text: 'Two truths and a lie',
        answer: 'I\'ve been to 15 countries, I can speak 3 languages, and I\'ve never broken a bone.'
      },
      {
        prompt_id: 'simple_pleasures',
        prompt_text: 'My simple pleasures',
        answer: 'Sunday morning coffee, finding the perfect playlist, and spontaneous road trips.'
      },
      {
        prompt_id: 'great_plus_one',
        prompt_text: 'I\'m a great +1 because',
        answer: 'I bring good energy, know how to make small talk, and I\'ll definitely help you network.'
      },
      {
        prompt_id: 'way_to_heart',
        prompt_text: 'The way to my heart',
        answer: 'Good food, genuine conversations, and someone who makes me laugh until my stomach hurts.'
      }
    ]
  },
  {
    email: 'testuser2@trish.com',
    password: 'password123',
    name: 'Emma Williams',
    dateOfBirth: getDateOfBirth(25),
    gender: 'female',
    orientation: 'straight',
    location: { coordinates: [-73.985, 40.7589] }, // Upper East Side
    images: [
      'https://i.pravatar.cc/400?img=51',
      'https://i.pravatar.cc/400?img=52',
      'https://i.pravatar.cc/400?img=53',
      'https://i.pravatar.cc/400?img=54'
    ],
    ageRange: { min: 23, max: 32 },
    maxDistance: 25,
    genderPreference: ['male'],
    relationshipGoals: 'casual',
    bio: 'Graphic designer with a passion for art, music, and creative projects. Let\'s explore the city together!',
    interests: ['Art', 'Music', 'Design', 'Concerts', 'Coffee'],
    prompts: [
      {
        prompt_id: 'irrational_fear',
        prompt_text: 'My most irrational fear',
        answer: 'That I\'ll accidentally send a text to the wrong person. It\'s happened more times than I\'d like to admit.'
      },
      {
        prompt_id: 'get_along_if',
        prompt_text: 'We\'ll get along if',
        answer: 'You appreciate good design, don\'t mind me geeking out about fonts, and can handle my terrible puns.'
      },
      {
        prompt_id: 'simple_pleasures',
        prompt_text: 'My simple pleasures',
        answer: 'Finding the perfect color palette, discovering new music, and that first sip of coffee in the morning.'
      },
      {
        prompt_id: 'best_way_ask_out',
        prompt_text: 'The best way to ask me out',
        answer: 'Be direct and suggest something creative - maybe a gallery opening or a concert. I love unique experiences!'
      }
    ]
  },
  {
    email: 'testuser3@trish.com',
    password: 'password123',
    name: 'Olivia Brown',
    dateOfBirth: getDateOfBirth(30),
    gender: 'female',
    orientation: 'straight',
    location: { coordinates: [-74.005, 40.7282] }, // Greenwich Village
    images: [
      'https://i.pravatar.cc/400?img=55',
      'https://i.pravatar.cc/400?img=56',
      'https://i.pravatar.cc/400?img=57',
      'https://i.pravatar.cc/400?img=58'
    ],
    ageRange: { min: 28, max: 38 },
    maxDistance: 40,
    genderPreference: ['male'],
    relationshipGoals: 'serious',
    bio: 'Software engineer by day, bookworm and puzzle solver by night. Looking for someone who values deep conversations.',
    interests: ['Reading', 'Coding', 'Puzzles', 'Hiking', 'Board Games'],
    prompts: [
      {
        prompt_id: 'looking_for',
        prompt_text: 'I\'m looking for',
        answer: 'Someone who can challenge me intellectually, make me laugh, and isn\'t afraid of my nerdy side.'
      },
      {
        prompt_id: 'love_language',
        prompt_text: 'My love language',
        answer: 'Quality time and words of affirmation. I love when someone remembers the little things I mention.'
      },
      {
        prompt_id: 'spend_time_thinking',
        prompt_text: 'I spend too much time thinking about',
        answer: 'The meaning of life, whether I should learn a new programming language, and what to cook for dinner.'
      },
      {
        prompt_id: 'simple_pleasures',
        prompt_text: 'My simple pleasures',
        answer: 'Solving a difficult problem, finding a great book, and quiet mornings with coffee and code.'
      }
    ]
  },
  {
    email: 'testuser4@trish.com',
    password: 'password123',
    name: 'Sophia Davis',
    dateOfBirth: getDateOfBirth(27),
    gender: 'female',
    orientation: 'straight',
    location: { coordinates: [-73.944, 40.6782] }, // Brooklyn
    images: [
      'https://i.pravatar.cc/400?img=59',
      'https://i.pravatar.cc/400?img=60',
      'https://i.pravatar.cc/400?img=61',
      'https://i.pravatar.cc/400?img=62'
    ],
    ageRange: { min: 24, max: 32 },
    maxDistance: 35,
    genderPreference: ['male'],
    relationshipGoals: 'marriage',
    bio: 'Elementary school teacher who loves kids, cooking, and making a difference. Looking for my forever person!',
    interests: ['Teaching', 'Cooking', 'Volunteering', 'Movies', 'Dancing'],
    prompts: [
      {
        prompt_id: 'way_to_heart',
        prompt_text: 'The way to my heart',
        answer: 'Show me you care about others, make me laugh, and cook me a meal. Food is definitely my love language!'
      },
      {
        prompt_id: 'great_plus_one',
        prompt_text: 'I\'m a great +1 because',
        answer: 'I can talk to anyone, I\'m always positive, and I\'ll make sure you have a good time at any event.'
      },
      {
        prompt_id: 'looking_for',
        prompt_text: 'I\'m looking for',
        answer: 'A partner who wants to build a life together, values family, and isn\'t afraid to be silly with me.'
      },
      {
        prompt_id: 'best_way_ask_out',
        prompt_text: 'The best way to ask me out',
        answer: 'Be genuine and suggest something fun - maybe a cooking class or a dance lesson. I love trying new things!'
      }
    ]
  },
  {
    email: 'testuser5@trish.com',
    password: 'password123',
    name: 'Isabella Martinez',
    dateOfBirth: getDateOfBirth(29),
    gender: 'female',
    orientation: 'straight',
    location: { coordinates: [-73.971, 40.7831] }, // Upper West Side
    images: [
      'https://i.pravatar.cc/400?img=63',
      'https://i.pravatar.cc/400?img=64',
      'https://i.pravatar.cc/400?img=65',
      'https://i.pravatar.cc/400?img=66'
    ],
    ageRange: { min: 26, max: 35 },
    maxDistance: 30,
    genderPreference: ['male'],
    relationshipGoals: 'serious',
    bio: 'Nurse who loves helping others, staying active, and exploring the city. Looking for someone who shares my values.',
    interests: ['Fitness', 'Health', 'Travel', 'Dancing', 'Meditation'],
    prompts: [
      {
        prompt_id: 'simple_pleasures',
        prompt_text: 'My simple pleasures',
        answer: 'A good workout, helping someone feel better, and watching the sunset after a long day.'
      },
      {
        prompt_id: 'get_along_if',
        prompt_text: 'We\'ll get along if',
        answer: 'You value health and wellness, understand my busy schedule, and can keep up with my active lifestyle.'
      },
      {
        prompt_id: 'love_language',
        prompt_text: 'My love language',
        answer: 'Acts of service and physical touch. I show love by taking care of others and appreciate the same.'
      },
      {
        prompt_id: 'irrational_fear',
        prompt_text: 'My most irrational fear',
        answer: 'That I\'ll forget someone\'s name right after they tell me. It happens way too often!'
      }
    ]
  },
  // Male Profiles
  {
    email: 'testuser6@trish.com',
    password: 'password123',
    name: 'Michael Chen',
    dateOfBirth: getDateOfBirth(32),
    gender: 'male',
    orientation: 'straight',
    location: { coordinates: [-74.012, 40.7061] }, // Financial District
    images: [
      'https://i.pravatar.cc/400?img=1',
      'https://i.pravatar.cc/400?img=2',
      'https://i.pravatar.cc/400?img=3',
      'https://i.pravatar.cc/400?img=4'
    ],
    ageRange: { min: 28, max: 38 },
    maxDistance: 40,
    genderPreference: ['female'],
    relationshipGoals: 'serious',
    bio: 'Product manager who loves building things, traveling, and good food. Always up for an adventure!',
    interests: ['Technology', 'Travel', 'Food', 'Photography', 'Fitness'],
    prompts: [
      {
        prompt_id: 'two_truths_lie',
        prompt_text: 'Two truths and a lie',
        answer: 'I\'ve started 3 companies, I can cook 5 different cuisines, and I\'ve never been to Europe.'
      },
      {
        prompt_id: 'way_to_heart',
        prompt_text: 'The way to my heart',
        answer: 'Good food, interesting conversations, and someone who isn\'t afraid to challenge my ideas.'
      },
      {
        prompt_id: 'great_plus_one',
        prompt_text: 'I\'m a great +1 because',
        answer: 'I\'m a good listener, I can talk to anyone, and I\'ll make sure you have a great time.'
      },
      {
        prompt_id: 'spend_time_thinking',
        prompt_text: 'I spend too much time thinking about',
        answer: 'How to build better products, where to travel next, and whether I should learn to play guitar.'
      }
    ]
  },
  {
    email: 'testuser7@trish.com',
    password: 'password123',
    name: 'David Rodriguez',
    dateOfBirth: getDateOfBirth(28),
    gender: 'male',
    orientation: 'straight',
    location: { coordinates: [-73.993, 40.7505] }, // Midtown
    images: [
      'https://i.pravatar.cc/400?img=5',
      'https://i.pravatar.cc/400?img=6',
      'https://i.pravatar.cc/400?img=7',
      'https://i.pravatar.cc/400?img=8'
    ],
    ageRange: { min: 25, max: 35 },
    maxDistance: 30,
    genderPreference: ['female'],
    relationshipGoals: 'casual',
    bio: 'Architect with a passion for design, art, and exploring the city. Love finding hidden gems and cool spots.',
    interests: ['Architecture', 'Art', 'Design', 'Photography', 'Coffee'],
    prompts: [
      {
        prompt_id: 'simple_pleasures',
        prompt_text: 'My simple pleasures',
        answer: 'Finding beautiful buildings, a perfectly brewed coffee, and discovering new art galleries.'
      },
      {
        prompt_id: 'get_along_if',
        prompt_text: 'We\'ll get along if',
        answer: 'You appreciate good design, don\'t mind me pointing out interesting architecture, and love exploring.'
      },
      {
        prompt_id: 'irrational_fear',
        prompt_text: 'My most irrational fear',
        answer: 'That I\'ll design a building and forget to include bathrooms. It\'s never happened, but I worry!'
      },
      {
        prompt_id: 'best_way_ask_out',
        prompt_text: 'The best way to ask me out',
        answer: 'Suggest a gallery opening, architecture tour, or a new restaurant. I love unique experiences!'
      }
    ]
  },
  {
    email: 'testuser8@trish.com',
    password: 'password123',
    name: 'James Wilson',
    dateOfBirth: getDateOfBirth(30),
    gender: 'male',
    orientation: 'straight',
    location: { coordinates: [-73.977, 40.7282] }, // SoHo
    images: [
      'https://i.pravatar.cc/400?img=9',
      'https://i.pravatar.cc/400?img=10',
      'https://i.pravatar.cc/400?img=11',
      'https://i.pravatar.cc/400?img=12'
    ],
    ageRange: { min: 27, max: 37 },
    maxDistance: 35,
    genderPreference: ['female'],
    relationshipGoals: 'serious',
    bio: 'Chef who loves creating amazing dishes, trying new restaurants, and sharing food with good company.',
    interests: ['Cooking', 'Food', 'Travel', 'Wine', 'Fitness'],
    prompts: [
      {
        prompt_id: 'way_to_heart',
        prompt_text: 'The way to my heart',
        answer: 'Appreciate good food, be adventurous with flavors, and don\'t be afraid to try my experimental dishes.'
      },
      {
        prompt_id: 'great_plus_one',
        prompt_text: 'I\'m a great +1 because',
        answer: 'I can cook for any occasion, I know all the best restaurants, and I\'ll make sure you eat well.'
      },
      {
        prompt_id: 'simple_pleasures',
        prompt_text: 'My simple pleasures',
        answer: 'Perfecting a new recipe, seeing someone enjoy my food, and finding the best ingredients at the market.'
      },
      {
        prompt_id: 'looking_for',
        prompt_text: 'I\'m looking for',
        answer: 'Someone who loves food as much as I do, values quality time, and isn\'t afraid to try new things.'
      }
    ]
  },
  {
    email: 'testuser9@trish.com',
    password: 'password123',
    name: 'Robert Taylor',
    dateOfBirth: getDateOfBirth(26),
    gender: 'male',
    orientation: 'straight',
    location: { coordinates: [-73.985, 40.7580] }, // Central Park area
    images: [
      'https://i.pravatar.cc/400?img=13',
      'https://i.pravatar.cc/400?img=14',
      'https://i.pravatar.cc/400?img=15',
      'https://i.pravatar.cc/400?img=16'
    ],
    ageRange: { min: 23, max: 32 },
    maxDistance: 25,
    genderPreference: ['female'],
    relationshipGoals: 'casual',
    bio: 'Photographer capturing moments and stories. Love exploring, meeting new people, and finding beauty in everyday life.',
    interests: ['Photography', 'Travel', 'Art', 'Music', 'Adventure'],
    prompts: [
      {
        prompt_id: 'spend_time_thinking',
        prompt_text: 'I spend too much time thinking about',
        answer: 'The perfect shot, where to travel next, and how to tell stories through my photos.'
      },
      {
        prompt_id: 'simple_pleasures',
        prompt_text: 'My simple pleasures',
        answer: 'Golden hour light, finding the perfect composition, and capturing genuine moments between people.'
      },
      {
        prompt_id: 'get_along_if',
        prompt_text: 'We\'ll get along if',
        answer: 'You don\'t mind me stopping to take photos, love adventure, and appreciate good art.'
      },
      {
        prompt_id: 'best_way_ask_out',
        prompt_text: 'The best way to ask me out',
        answer: 'Suggest a photo walk, gallery visit, or somewhere with great views. I\'m always up for something visual!'
      }
    ]
  },
  {
    email: 'testuser10@trish.com',
    password: 'password123',
    name: 'Daniel Anderson',
    dateOfBirth: getDateOfBirth(31),
    gender: 'male',
    orientation: 'straight',
    location: { coordinates: [-73.950, 40.8176] }, // Harlem
    images: [
      'https://i.pravatar.cc/400?img=17',
      'https://i.pravatar.cc/400?img=18',
      'https://i.pravatar.cc/400?img=19',
      'https://i.pravatar.cc/400?img=20'
    ],
    ageRange: { min: 28, max: 38 },
    maxDistance: 40,
    genderPreference: ['female'],
    relationshipGoals: 'serious',
    bio: 'Consultant who loves problem-solving, reading, and deep conversations. Looking for someone to build a life with.',
    interests: ['Reading', 'Business', 'Travel', 'Philosophy', 'Fitness'],
    prompts: [
      {
        prompt_id: 'looking_for',
        prompt_text: 'I\'m looking for',
        answer: 'A partner who values growth, isn\'t afraid of deep conversations, and wants to build something meaningful together.'
      },
      {
        prompt_id: 'love_language',
        prompt_text: 'My love language',
        answer: 'Quality time and intellectual connection. I love when someone challenges my thinking and shares my curiosity.'
      },
      {
        prompt_id: 'simple_pleasures',
        prompt_text: 'My simple pleasures',
        answer: 'A good book, solving a complex problem, and meaningful conversations over coffee or wine.'
      },
      {
        prompt_id: 'spend_time_thinking',
        prompt_text: 'I spend too much time thinking about',
        answer: 'How to make a bigger impact, what I want my legacy to be, and whether I should write a book someday.'
      }
    ]
  }
];

// Create a user and insert prompts
async function createUserWithPrompts(user: TestUser): Promise<{ success: boolean; userId?: string; error?: string }> {
  try {
    // Create user via API
    const response = await axios.post(`${API_BASE_URL}/onboarding/complete`, {
      email: user.email,
      password: user.password,
      name: user.name,
      dateOfBirth: user.dateOfBirth,
      gender: user.gender,
      orientation: user.orientation,
      location: user.location,
      images: user.images,
      ageRange: user.ageRange,
      maxDistance: user.maxDistance,
      genderPreference: user.genderPreference,
      relationshipGoals: user.relationshipGoals,
      bio: user.bio,
      interests: user.interests
    });

    const userId = response.data.user?.id;
    if (!userId) {
      return { success: false, error: 'User created but no ID returned' };
    }

    // Insert prompts into user_prompts table
    const promptsToInsert = user.prompts.map((prompt, index) => ({
      user_id: userId,
      prompt_id: prompt.prompt_id,
      prompt_text: prompt.prompt_text,
      answer: prompt.answer,
      display_order: index
    }));

    const { error: promptsError } = await supabase
      .from('user_prompts')
      .insert(promptsToInsert);

    if (promptsError) {
      console.error(`⚠️  Error inserting prompts for ${user.name}:`, promptsError.message);
      return { success: false, error: `User created but prompts failed: ${promptsError.message}` };
    }

    return { success: true, userId };
  } catch (error: any) {
    if (error.response) {
      return { success: false, error: `API Error: ${error.response.data.message || error.response.statusText}` };
    }
    return { success: false, error: error.message };
  }
}

// Main execution
async function main() {
  console.log('🚀 Starting test user creation...\n');
  console.log(`📡 API Base URL: ${API_BASE_URL}\n`);

  const results: Array<{ user: string; success: boolean; error?: string }> = [];

  for (let i = 0; i < testUsers.length; i++) {
    const user = testUsers[i];
    console.log(`[${i + 1}/${testUsers.length}] Creating ${user.name} (${user.email})...`);

    const result = await createUserWithPrompts(user);

    if (result.success) {
      console.log(`✅ ${user.name} created successfully with ${user.prompts.length} prompts\n`);
      results.push({ user: user.name, success: true });
    } else {
      console.error(`❌ Failed to create ${user.name}: ${result.error}\n`);
      results.push({ user: user.name, success: false, error: result.error });
    }

    // Small delay to avoid overwhelming the API
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 SUMMARY');
  console.log('='.repeat(60));
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  console.log(`✅ Successful: ${successful}/${testUsers.length}`);
  console.log(`❌ Failed: ${failed}/${testUsers.length}\n`);

  if (failed > 0) {
    console.log('Failed users:');
    results.filter(r => !r.success).forEach(r => {
      console.log(`  - ${r.user}: ${r.error}`);
    });
  }

  console.log('\n✨ Test user creation complete!');
}

// Run the script
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

