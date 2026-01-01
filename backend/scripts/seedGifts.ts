import { supabase } from '../src/config/supabase';
import dotenv from 'dotenv';

dotenv.config();

interface Gift {
  name: string;
  description: string;
  image_url: string;
  price: number;
  category: string;
}

const gifts: Gift[] = [
  {
    name: 'Virtual Coffee',
    description: 'Send a warm cup of coffee to start the conversation',
    image_url: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400&h=400&fit=crop',
    price: 10,
    category: 'Food & Drink'
  },
  {
    name: 'Virtual Rose',
    description: 'A beautiful rose to show your interest',
    image_url: 'https://images.unsplash.com/photo-1518621012428-4f6b0e5e3f2e?w=400&h=400&fit=crop',
    price: 25,
    category: 'Romantic'
  },
  {
    name: 'Virtual Chocolate',
    description: 'Sweet chocolate to sweeten the moment',
    image_url: 'https://images.unsplash.com/photo-1606312619070-d48b4cbc6b21?w=400&h=400&fit=crop',
    price: 30,
    category: 'Food & Drink'
  },
  {
    name: 'Virtual Movie Ticket',
    description: 'Movie tickets for a fun date night',
    image_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=400&fit=crop',
    price: 50,
    category: 'Entertainment'
  },
  {
    name: 'Virtual Bouquet',
    description: 'A beautiful bouquet of flowers',
    image_url: 'https://images.unsplash.com/photo-1563241522-0a3ca2343b23?w=400&h=400&fit=crop',
    price: 75,
    category: 'Romantic'
  },
  {
    name: 'Virtual Dinner',
    description: 'A romantic dinner for two',
    image_url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=400&fit=crop',
    price: 100,
    category: 'Food & Drink'
  }
];

async function seedGifts() {
  console.log('🎁 Starting gift seeding...\n');

  let successCount = 0;
  let errorCount = 0;

  for (const gift of gifts) {
    try {
      // Delete existing gift with same name (to allow re-seeding)
      await supabase
        .from('gifts')
        .delete()
        .eq('name', gift.name);

      const { error } = await supabase
        .from('gifts')
        .insert({
          ...gift,
          is_active: true
        });

      if (error) {
        console.error(`❌ Error inserting "${gift.name}":`, error.message);
        errorCount++;
      } else {
        console.log(`✅ Created "${gift.name}" - ${gift.price} points`);
        successCount++;
      }
    } catch (err: any) {
      console.error(`❌ Error with "${gift.name}":`, err.message);
      errorCount++;
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Successfully created: ${successCount}`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log(`📦 Total gifts: ${gifts.length}`);
  console.log('\n✨ Gift seeding complete!');
}

seedGifts().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

