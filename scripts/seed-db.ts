/**
 * Database seed script for Magical Racing Championship.
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... pnpm seed
 *
 * Requires the service role key to bypass RLS for seeding.
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from '../packages/shared-types/src/database';

const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables');
  process.exit(1);
}

const supabase = createClient<Database>(supabaseUrl, serviceRoleKey);

const vehicles = [
  {
    id: '11111111-1111-1111-1111-111111111101',
    name: 'Arcane Glider',
    description: 'A beginner-friendly magical vehicle perfect for learning the basics of arcane racing.',
    model_url: '/models/vehicles/arcane-glider.glb',
    thumbnail_url: '/images/vehicles/arcane-glider.png',
    stats: { speed: 45, acceleration: 55, handling: 60, boost: 40 },
    unlock_level: 1,
    price_coins: 0,
    is_premium: false,
  },
  {
    id: '11111111-1111-1111-1111-111111111102',
    name: 'Crystal Runner',
    description: 'Balanced stats make this crystal-infused vehicle a reliable choice for any track.',
    model_url: '/models/vehicles/crystal-runner.glb',
    thumbnail_url: '/images/vehicles/crystal-runner.png',
    stats: { speed: 55, acceleration: 50, handling: 55, boost: 50 },
    unlock_level: 3,
    price_coins: 500,
    is_premium: false,
  },
];

const tracks = [
  {
    id: '22222222-2222-2222-2222-222222222201',
    name: 'Enchanted Meadow',
    description: 'A gentle introductory track through glowing meadows and floating islands.',
    thumbnail_url: '/images/tracks/enchanted-meadow.png',
    model_url: '/models/tracks/enchanted-meadow.glb',
    difficulty: 'easy' as const,
    lap_count: 3,
    unlock_level: 1,
    is_active: true,
  },
];

const abilities = [
  {
    id: '33333333-3333-3333-3333-333333333301',
    name: 'Arcane Bolt',
    description: 'Fires a magical projectile at the racer ahead, briefly slowing them.',
    icon_url: '/images/abilities/arcane-bolt.png',
    type: 'offensive' as const,
    cooldown_ms: 8000,
    duration_ms: null,
    effect: { type: 'projectile', damage: 10, slow_percent: 30, slow_duration_ms: 2000 },
    unlock_level: 1,
    price_coins: 0,
  },
];

async function seed() {
  console.log('Seeding database...');

  const { error: vehiclesError } = await supabase.from('vehicles').upsert(vehicles, { onConflict: 'id' });
  if (vehiclesError) throw vehiclesError;
  console.log(`Seeded ${vehicles.length} vehicles`);

  const { error: tracksError } = await supabase.from('tracks').upsert(tracks, { onConflict: 'id' });
  if (tracksError) throw tracksError;
  console.log(`Seeded ${tracks.length} tracks`);

  const { error: abilitiesError } = await supabase
    .from('magical_abilities')
    .upsert(abilities, { onConflict: 'id' });
  if (abilitiesError) throw abilitiesError;
  console.log(`Seeded ${abilities.length} abilities`);

  console.log('Seed complete!');
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
