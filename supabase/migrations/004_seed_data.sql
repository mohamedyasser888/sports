-- Seed vehicles
INSERT INTO public.vehicles (id, name, description, model_url, thumbnail_url, stats, unlock_level, price_coins, is_premium)
VALUES
  (
    '11111111-1111-1111-1111-111111111101',
    'Arcane Glider',
    'A beginner-friendly magical vehicle perfect for learning the basics of arcane racing.',
    '/models/vehicles/arcane-glider.glb',
    '/images/vehicles/arcane-glider.png',
    '{"speed": 45, "acceleration": 55, "handling": 60, "boost": 40}'::jsonb,
    1, 0, FALSE
  ),
  (
    '11111111-1111-1111-1111-111111111102',
    'Crystal Runner',
    'Balanced stats make this crystal-infused vehicle a reliable choice for any track.',
    '/models/vehicles/crystal-runner.glb',
    '/images/vehicles/crystal-runner.png',
    '{"speed": 55, "acceleration": 50, "handling": 55, "boost": 50}'::jsonb,
    3, 500, FALSE
  ),
  (
    '11111111-1111-1111-1111-111111111103',
    'Storm Chaser',
    'Lightning-fast acceleration for players who prefer aggressive racing lines.',
    '/models/vehicles/storm-chaser.glb',
    '/images/vehicles/storm-chaser.png',
    '{"speed": 60, "acceleration": 70, "handling": 45, "boost": 55}'::jsonb,
    5, 1200, FALSE
  ),
  (
    '11111111-1111-1111-1111-111111111104',
    'Void Phantom',
    'Elite handling and top speed for experienced racers who master tight corners.',
    '/models/vehicles/void-phantom.glb',
    '/images/vehicles/void-phantom.png',
    '{"speed": 75, "acceleration": 65, "handling": 70, "boost": 60}'::jsonb,
    10, 3000, FALSE
  ),
  (
    '11111111-1111-1111-1111-111111111105',
    'Dragonfire Apex',
    'Premium legendary vehicle with unmatched boost power and raw speed.',
    '/models/vehicles/dragonfire-apex.glb',
    '/images/vehicles/dragonfire-apex.png',
    '{"speed": 90, "acceleration": 80, "handling": 65, "boost": 85}'::jsonb,
    15, 0, TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- Seed tracks
INSERT INTO public.tracks (id, name, description, thumbnail_url, model_url, difficulty, lap_count, unlock_level, is_active)
VALUES
  (
    '22222222-2222-2222-2222-222222222201',
    'Enchanted Meadow',
    'A gentle introductory track through glowing meadows and floating islands.',
    '/images/tracks/enchanted-meadow.png',
    '/models/tracks/enchanted-meadow.glb',
    'easy', 3, 1, TRUE
  ),
  (
    '22222222-2222-2222-2222-222222222202',
    'Crystal Caverns',
    'Navigate through shimmering underground caverns with tight crystal formations.',
    '/images/tracks/crystal-caverns.png',
    '/models/tracks/crystal-caverns.glb',
    'medium', 3, 3, TRUE
  ),
  (
    '22222222-2222-2222-2222-222222222203',
    'Storm Peaks',
    'High-altitude racing through thunderclouds and lightning strikes.',
    '/images/tracks/storm-peaks.png',
    '/models/tracks/storm-peaks.glb',
    'hard', 5, 7, TRUE
  ),
  (
    '22222222-2222-2222-2222-222222222204',
    'Void Nexus',
    'An extreme track through dimensional rifts with unpredictable gravity shifts.',
    '/images/tracks/void-nexus.png',
    '/models/tracks/void-nexus.glb',
    'extreme', 5, 12, TRUE
  ),
  (
    '22222222-2222-2222-2222-222222222205',
    'Arcane Academy Circuit',
    'The official training circuit of the Arcane Racing Academy.',
    '/images/tracks/arcane-academy.png',
    '/models/tracks/arcane-academy.glb',
    'easy', 2, 1, TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- Seed magical abilities
INSERT INTO public.magical_abilities (id, name, description, icon_url, type, cooldown_ms, duration_ms, effect, unlock_level, price_coins)
VALUES
  (
    '33333333-3333-3333-3333-333333333301',
    'Arcane Bolt',
    'Fires a magical projectile at the racer ahead, briefly slowing them.',
    '/images/abilities/arcane-bolt.png',
    'offensive', 8000, NULL,
    '{"type": "projectile", "damage": 10, "slow_percent": 30, "slow_duration_ms": 2000}'::jsonb,
    1, 0
  ),
  (
    '33333333-3333-3333-3333-333333333302',
    'Shadow Strike',
    'Unleashes a shadow wave that disrupts nearby racers.',
    '/images/abilities/shadow-strike.png',
    'offensive', 12000, NULL,
    '{"type": "area", "radius": 15, "damage": 15, "knockback": 5}'::jsonb,
    5, 800
  ),
  (
    '33333333-3333-3333-3333-333333333303',
    'Mystic Shield',
    'Creates a protective barrier that absorbs one ability hit.',
    '/images/abilities/mystic-shield.png',
    'defensive', 10000, 5000,
    '{"type": "shield", "absorption": 100, "blocks_abilities": 1}'::jsonb,
    1, 0
  ),
  (
    '33333333-3333-3333-3333-333333333304',
    'Phase Shift',
    'Briefly become intangible, passing through obstacles and ability effects.',
    '/images/abilities/phase-shift.png',
    'defensive', 15000, 3000,
    '{"type": "intangible", "immune_to_damage": true, "immune_to_abilities": true}'::jsonb,
    8, 1500
  ),
  (
    '33333333-3333-3333-3333-333333333305',
    'Wind Surge',
    'A burst of wind that provides a temporary speed boost.',
    '/images/abilities/wind-surge.png',
    'utility', 6000, 4000,
    '{"type": "speed_boost", "multiplier": 1.4, "max_speed_bonus": 20}'::jsonb,
    1, 0
  ),
  (
    '33333333-3333-3333-3333-333333333306',
    'Time Warp',
    'Slows time for all nearby racers except yourself.',
    '/images/abilities/time-warp.png',
    'utility', 20000, 4000,
    '{"type": "time_slow", "radius": 25, "slow_percent": 50, "self_exempt": true}'::jsonb,
    10, 2000
  )
ON CONFLICT (id) DO NOTHING;

-- Seed initial leaderboards
INSERT INTO public.leaderboards (id, track_id, type, period, entries)
VALUES
  (
    '44444444-4444-4444-4444-444444444401',
    '22222222-2222-2222-2222-222222222201',
    'best_lap_time', 'all_time', '[]'::jsonb
  ),
  (
    '44444444-4444-4444-4444-444444444402',
    NULL,
    'most_wins', 'all_time', '[]'::jsonb
  ),
  (
    '44444444-4444-4444-4444-444444444403',
    NULL,
    'highest_level', 'weekly', '[]'::jsonb
  )
ON CONFLICT (id) DO NOTHING;
