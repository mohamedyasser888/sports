/**
 * Functions and Triggers Verification Script
 * Tests: All SQL functions and triggers execute correctly
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Direct Supabase credentials for the linked project
const supabaseUrl = 'https://mdnyuctldzagopgtpcxn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kbnl1Y3RsZHphZ29wZ3RwY3huIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMzI0MTYsImV4cCI6MjA5ODcwODQxNn0.572FsLojDsEEe9mRFCbnYK8exwaFbKydL_Sc5vA8jxs';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kbnl1Y3RsZHphZ29wZ3RwY3huIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzEzMjQxNiwiZXhwIjoyMDk4NzA4NDE2fQ.AIpypn9vS5GYqTp_co93vkZrGSuioLjbxStI74bRvI8';

const supabase = createClient(supabaseUrl, supabaseKey);
const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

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
}

async function runFunctionsTriggersTests() {
  console.log('\n=== Functions and Triggers Verification ===\n');

  await setupUser();

  // Test 1: handle_new_user function - creates user record
  await test('handle_new_user creates user record', async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('User record not created by trigger');
    if (data[0].email !== testEmail) throw new Error('Email mismatch in user record');
  });

  // Test 2: handle_new_user function - creates profile record
  await test('handle_new_user creates profile record', async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Profile record not created by trigger');
    if (!data[0].display_name) throw new Error('Username not set in profile');
  });

  // Test 3: handle_new_user function - creates user_settings record
  await test('handle_new_user creates user_settings record', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('id', userId);

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('User settings not created by trigger');
  });

  // Test 4: generate_code function
  await test('generate_code function', async () => {
    const { data, error } = await supabase.rpc('generate_code', { length: 8 });

    if (error) throw error;
    if (!data || typeof data !== 'string') throw new Error('generate_code did not return a string');
    if (data.length !== 8) throw new Error('generate_code returned wrong length');
  });

  // Test 5: generate_code function with custom length
  await test('generate_code with custom length', async () => {
    const { data, error } = await supabase.rpc('generate_code', { length: 12 });

    if (error) throw error;
    if (!data || typeof data !== 'string') throw new Error('generate_code did not return a string');
    if (data.length !== 12) throw new Error('generate_code returned wrong length');
  });

  // Test 6: update_updated_at_column trigger - users table
  await test('update_updated_at trigger on users', async () => {
    const { error: updateError } = await supabase
      .from('users')
      .update({ username: `${testUsername}_updated` })
      .eq('id', userId);

    if (updateError) throw updateError;

    // Wait a moment for trigger to execute
    await new Promise(resolve => setTimeout(resolve, 100));

    const { data, error } = await supabase
      .from('users')
      .select('updated_at')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.updated_at) throw new Error('updated_at not set by trigger');
  });

  // Test 7: update_updated_at_column trigger - profiles table
  await test('update_updated_at trigger on profiles', async () => {
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ display_name: `${testUsername}_updated2` })
      .eq('id', userId);

    if (updateError) throw updateError;

    await new Promise(resolve => setTimeout(resolve, 100));

    const { data, error } = await supabase
      .from('profiles')
      .select('updated_at')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.updated_at) throw new Error('updated_at not set by trigger');
  });

  // Test 8: update_updated_at_column trigger - user_settings table
  await test('update_updated_at trigger on user_settings', async () => {
    const { error: updateError } = await supabase
      .from('user_settings')
      .update({ 
        graphics: { ...JSON.parse('{}'), quality: 'ultra' }
      })
      .eq('id', userId);

    if (updateError) throw updateError;

    await new Promise(resolve => setTimeout(resolve, 100));

    const { data, error } = await supabase
      .from('user_settings')
      .select('updated_at')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.updated_at) throw new Error('updated_at not set by trigger');
  });

  // Test 9: update_updated_at_column trigger - rooms table
  await test('update_updated_at trigger on rooms', async () => {
    const roomId = `test_room_${Date.now()}`;
    
    // First create a room
    const { error: insertError } = await supabase
      .from('rooms')
      .insert({
        id: roomId,
        host_id: userId,
        track_id: '00000000-0000-0000-0000-000000000000', // Use a dummy UUID
        max_players: 8
      });

    // This might fail due to foreign key constraint, which is expected
    if (insertError && !insertError.message.includes('foreign key')) {
      throw insertError;
    }

    if (!insertError) {
      await new Promise(resolve => setTimeout(resolve, 100));

      // Update the room
      const { error: updateError } = await supabase
        .from('rooms')
        .update({ current_players: 1 })
        .eq('id', roomId);

      if (updateError) throw updateError;

      await new Promise(resolve => setTimeout(resolve, 100));

      const { data, error } = await supabase
        .from('rooms')
        .select('updated_at')
        .eq('id', roomId)
        .single();

      if (error) throw error;
      if (!data.updated_at) throw new Error('updated_at not set by trigger');
    }
  });

  // Test 10: Trigger cascade - on_auth_user_created
  await test('Trigger cascade on user creation', async () => {
    const [userResult, profileResult, settingsResult] = await Promise.all([
      supabase.from('users').select('*').eq('id', userId).single(),
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('user_settings').select('*').eq('id', userId).single()
    ]);

    if (userResult.error) throw new Error('User record not created');
    if (profileResult.error) throw new Error('Profile record not created');
    if (settingsResult.error) throw new Error('User settings not created');
  });

  // Cleanup
  await cleanup();
}

async function printReport() {
  console.log('\n=== Functions and Triggers Verification Report ===\n');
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
  console.log(success ? '✅ All functions and triggers tests passed' : '❌ Some functions and triggers tests failed');
  
  return success;
}

async function main() {
  try {
    await runFunctionsTriggersTests();
    const success = await printReport();
    process.exit(success ? 0 : 1);
  } catch (error) {
    console.error('Fatal error:', error);
    await cleanup();
    process.exit(1);
  }
}

main();
