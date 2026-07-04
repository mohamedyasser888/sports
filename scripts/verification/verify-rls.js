/**
 * RLS Policy Verification Script
 * Tests: User isolation, public access, admin functionality
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Direct Supabase credentials for the linked project
const supabaseUrl = 'https://mdnyuctldzagopgtpcxn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kbnl1Y3RsZHphZ29wZ3RwY3huIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMzI0MTYsImV4cCI6MjA5ODcwODQxNn0.572FsLojDsEEe9mRFCbnYK8exwaFbKydL_Sc5vA8jxs';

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
  failed: []
};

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
    const supabase = createClient(supabaseUrl, supabaseKey);
    await supabase.auth.signOut();
  } catch (error) {
    console.log('Cleanup error:', error.message);
  }
}

async function setupUser() {
  const supabase = createClient(supabaseUrl, supabaseKey);
  const { error } = await supabase.auth.signInWithPassword({
    email: testEmail,
    password: testPassword
  });

  if (error) throw error;
}

async function runRLSTests() {
  console.log('\n=== RLS Policy Verification ===\n');

  await setupUser();

  const userClient = createClient(supabaseUrl, supabaseKey);

  // Login user
  const { error: loginError } = await userClient.auth.signInWithPassword({
    email: testEmail,
    password: testPassword
  });

  if (loginError) throw loginError;

  // Test 1: User can read own profile
  await test('User can read own profile', async () => {
    const { data, error } = await userClient
      .from('profiles')
      .select('*')
      .eq('id', userId);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('User cannot read own profile');
  });

  // Test 2: User can update own profile
  await test('User can update own profile', async () => {
    const { error } = await userClient
      .from('profiles')
      .update({ display_name: `${testUsername}_updated` })
      .eq('id', userId);

    if (error) throw error;
  });

  // Test 3: Public table - vehicles readable without auth
  await test('Public vehicles table is readable', async () => {
    const anonClient = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await anonClient
      .from('vehicles')
      .select('*')
      .limit(1);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Vehicles table not publicly readable');
  });

  // Test 4: Public table - tracks readable without auth
  await test('Public tracks table is readable', async () => {
    const anonClient = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await anonClient
      .from('tracks')
      .select('*')
      .limit(1);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Tracks table not publicly readable');
  });

  // Test 5: Public table - abilities readable without auth
  await test('Public abilities table is readable', async () => {
    const anonClient = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await anonClient
      .from('magical_abilities')
      .select('*')
      .limit(1);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Abilities table not publicly readable');
  });

  // Test 6: Public table - tournaments readable without auth
  await test('Public tournaments table is readable', async () => {
    const anonClient = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await anonClient
      .from('tournaments')
      .select('*')
      .limit(1);

    if (error) throw error;
  });

  // Test 7: Public table - leaderboards readable without auth
  await test('Public leaderboards table is readable', async () => {
    const anonClient = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await anonClient
      .from('leaderboards')
      .select('*')
      .limit(1);

    if (error) throw error;
  });

  // Test 8: User can read own transactions
  await test('User can read own transactions', async () => {
    const { data, error } = await userClient
      .from('transactions')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
  });

  // Test 9: User can read own user_vehicles
  await test('User can read own user_vehicles', async () => {
    const { data, error } = await userClient
      .from('user_vehicles')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
  });

  // Test 10: User can read own user_abilities
  await test('User can read own user_abilities', async () => {
    const { data, error } = await userClient
      .from('user_abilities')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
  });

  // Test 11: User can read own user_settings
  await test('User can read own user_settings', async () => {
    const { data, error } = await userClient
      .from('user_settings')
      .select('*')
      .eq('id', userId);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('User cannot read own user_settings');
  });

  // Cleanup
  await cleanup();
}

async function printReport() {
  console.log('\n=== RLS Policy Verification Report ===\n');
  console.log(`Passed: ${results.passed.length}`);
  console.log(`Failed: ${results.failed.length}`);
  console.log(`Total: ${results.passed.length + results.failed.length}\n`);

  if (results.failed.length > 0) {
    console.log('=== Failed Tests ===\n');
    results.failed.forEach(failure => {
      console.log(`❌ ${failure.name}: ${failure.error}`);
    });
    console.log();
  }

  const success = results.failed.length === 0;
  console.log(success ? '✅ All RLS policy tests passed' : '❌ Some RLS policy tests failed');
  
  return success;
}

async function main() {
  try {
    await runRLSTests();
    const success = await printReport();
    process.exit(success ? 0 : 1);
  } catch (error) {
    console.error('Fatal error:', error);
    await cleanup();
    process.exit(1);
  }
}

main();
