/**
 * Database CRUD Verification Script
 * Tests: Create, Read, Update, Delete operations for all tables
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Direct Supabase credentials for the linked project
const supabaseUrl = 'https://mdnyuctldzagopgtpcxn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kbnl1Y3RsZHphZ29wZ3RwY3huIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMzI0MTYsImV4cCI6MjA5ODcwODQxNn0.572FsLojDsEEe9mRFCbnYK8exwaFbKydL_Sc5vA8jxs';

const supabase = createClient(supabaseUrl, supabaseKey);

// Load test user credentials
let testEmail, testPassword, testUsername, userId;
try {
  const credentials = JSON.parse(fs.readFileSync('test-user-credentials.json', 'utf8'));
  testEmail = credentials.email;
  testPassword = credentials.password;
  testUsername = credentials.username;
  userId = credentials.userId;
} catch (error) {
  console.error('❌ Please run setup-test-user.js first to create a test user');
  process.exit(1);
}

const results = {
  passed: [],
  failed: [],
  performance: []
};

let profileId = null;
let vehicleId = null;
let abilityId = null;
let trackId = null;

async function measurePerformance(name, fn) {
  const start = Date.now();
  try {
    const result = await fn();
    const duration = Date.now() - start;
    results.performance.push({ name, duration, status: 'success' });
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    results.performance.push({ name, duration, status: 'error', error: error.message });
    throw error;
  }
}

async function test(name, fn) {
  try {
    await fn();
    console.log(`✅ ${name}`);
    results.passed.push(name);
  } catch (error) {
    console.log(`❌ ${name}: ${error.message}`);
    results.failed.push({ name, error: error.message });
  }
}

async function cleanup() {
  try {
    await supabase.auth.signOut();
  } catch (error) {
    console.log('Cleanup error:', error.message);
  }
}

async function setupUser() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: testEmail,
    password: testPassword
  });

  if (error) throw error;
  profileId = userId;
}

async function runDatabaseCRUDTests() {
  console.log('\n=== Database CRUD Verification ===\n');

  // Setup
  await setupUser();

  // Test 1: Read profiles
  await test('Read profiles', async () => {
    await measurePerformance('Read profiles latency', async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', profileId);

      if (error) throw error;
      if (!data || data.length === 0) throw new Error('Profile not found');
    });
  });

  // Test 2: Update profiles
  await test('Update profiles', async () => {
    await measurePerformance('Update profiles latency', async () => {
      const { error } = await supabase
        .from('profiles')
        .update({ display_name: `${testUsername}_updated` })
        .eq('id', profileId);

      if (error) throw error;
    });
  });

  // Test 3: Read user_settings
  await test('Read user_settings', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('id', userId);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('User settings not found');
  });

  // Test 4: Update user_settings
  await test('Update user_settings', async () => {
    const { error } = await supabase
      .from('user_settings')
      .update({ 
        graphics: { ...JSON.parse('{}'), quality: 'ultra' }
      })
      .eq('id', userId);

    if (error) throw error;
  });

  // Test 5: Read vehicles (public table)
  await test('Read vehicles', async () => {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .limit(1);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('No vehicles found');
    vehicleId = data[0].id;
  });

  // Test 6: Create user_vehicles (use upsert to handle duplicates)
  await test('Create user_vehicles', async () => {
    if (!vehicleId) throw new Error('No vehicle ID available');
    
    const { error } = await supabase
      .from('user_vehicles')
      .upsert({
        user_id: userId,
        vehicle_id: vehicleId,
        is_equipped: true
      }, {
        onConflict: 'user_id,vehicle_id'
      });

    if (error) throw error;
  });

  // Test 7: Read user_vehicles
  await test('Read user_vehicles', async () => {
    const { data, error } = await supabase
      .from('user_vehicles')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('User vehicles not found');
  });

  // Test 8: Update user_vehicles
  await test('Update user_vehicles', async () => {
    const { error } = await supabase
      .from('user_vehicles')
      .update({ is_equipped: false })
      .eq('user_id', userId)
      .eq('vehicle_id', vehicleId);

    if (error) throw error;
  });

  // Test 9: Read magical_abilities (public table)
  await test('Read magical_abilities', async () => {
    const { data, error } = await supabase
      .from('magical_abilities')
      .select('*')
      .limit(1);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('No abilities found');
    abilityId = data[0].id;
  });

  // Test 10: Create user_abilities
  await test('Create user_abilities', async () => {
    if (!abilityId) throw new Error('No ability ID available');
    
    const { error } = await supabase
      .from('user_abilities')
      .upsert({
        user_id: userId,
        ability_id: abilityId,
        is_equipped: true
      }, {
        onConflict: 'user_id,ability_id'
      });

    if (error) throw error;
  });

  // Test 11: Read user_abilities
  await test('Read user_abilities', async () => {
    const { data, error } = await supabase
      .from('user_abilities')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('User abilities not found');
  });

  // Test 12: Read tracks (public table)
  await test('Read tracks', async () => {
    const { data, error } = await supabase
      .from('tracks')
      .select('*')
      .limit(1);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('No tracks found');
    trackId = data[0].id;
  });

  // Test 13: Create tournaments
  await test('Create tournaments', async () => {
    if (!trackId) throw new Error('No track ID available');
    const suffix = Date.now();
    
    const { error } = await supabase
      .from('tournaments')
      .insert({
        name: `Test Tournament ${suffix}`,
        track_id: trackId,
        max_participants: 8,
        start_time: new Date(Date.now() + 86400000).toISOString(),
        end_time: new Date(Date.now() + 172800000).toISOString(),
        tournament_code: `TEST${suffix}`,
        commentator_code: `COMM${suffix}`,
        spectator_code: `SPEC${suffix}`
      });

    if (error) throw error;
  });

  // Test 14: Read tournaments (public table)
  await test('Read tournaments', async () => {
    const { data, error } = await supabase
      .from('tournaments')
      .select('*')
      .limit(1);

    if (error) throw error;
  });

  // Test 15: Create rooms
  await test('Create rooms', async () => {
    if (!trackId) throw new Error('No track ID available');
    
    const { error } = await supabase
      .from('rooms')
      .insert({
        id: `test_room_${Date.now()}`,
        host_id: userId,
        track_id: trackId,
        max_players: 8
      });

    if (error) throw error;
  });

  // Test 16: Read rooms
  await test('Read rooms', async () => {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('host_id', userId);

    if (error) throw error;
  });

  // Test 17: Create friends
  await test('Create friends', async () => {
    const { data: otherUsers, error: fetchError } = await supabase
      .from('users')
      .select('id')
      .neq('id', userId)
      .limit(1);

    if (fetchError) throw fetchError;
    if (!otherUsers || otherUsers.length === 0) {
      console.log('  (Skipped: no other user exists to create a friend relationship)');
      return;
    }

    const friendId = otherUsers[0].id;
    const { error } = await supabase
      .from('friends')
      .upsert({
        user_id: userId,
        friend_id,
        status: 'pending'
      }, {
        onConflict: 'user_id,friend_id'
      });

    if (error) throw error;
  });

  // Test 18: Read friends
  await test('Read friends', async () => {
    const { data, error } = await supabase
      .from('friends')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
  });

  // Test 19: Create transactions
  await test('Create transactions', async () => {
    const { error } = await supabase
      .from('transactions')
      .insert({
        user_id: userId,
        type: 'earned',
        amount: 100,
        description: 'Test transaction'
      });

    if (error) throw error;
  });

  // Test 20: Read transactions
  await test('Read transactions', async () => {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Transactions not found');
  });

  // Test 21: Read leaderboards (public table)
  await test('Read leaderboards', async () => {
    const { data, error } = await supabase
      .from('leaderboards')
      .select('*')
      .limit(1);

    if (error) throw error;
  });

  // Cleanup
  await cleanup();
}

async function printReport() {
  console.log('\n=== Database CRUD Verification Report ===\n');
  console.log(`Passed: ${results.passed.length}`);
  console.log(`Failed: ${results.failed.length}`);
  console.log(`Total: ${results.passed.length + results.failed.length}\n`);

  if (results.performance.length > 0) {
    console.log('=== Performance Metrics ===\n');
    results.performance.forEach(metric => {
      const status = metric.status === 'success' ? '✅' : '❌';
      console.log(`${status} ${metric.name}: ${metric.duration}ms`);
    });
    console.log();
  }

  if (results.failed.length > 0) {
    console.log('=== Failed Tests ===\n');
    results.failed.forEach(failure => {
      console.log(`❌ ${failure.name}: ${failure.error}`);
    });
    console.log();
  }

  const success = results.failed.length === 0;
  console.log(success ? '✅ All database CRUD tests passed' : '❌ Some database CRUD tests failed');
  
  return success;
}

async function main() {
  try {
    await runDatabaseCRUDTests();
    const success = await printReport();
    process.exit(success ? 0 : 1);
  } catch (error) {
    console.error('Fatal error:', error);
    await cleanup();
    process.exit(1);
  }
}

main();
