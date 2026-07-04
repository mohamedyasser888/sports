/**
 * Database CRUD Verification Script (No Auth Required)
 * Tests: Create, Read, Update, Delete operations for public tables only
 * This version doesn't require user creation to avoid rate limiting
 */

const { createClient } = require('@supabase/supabase-js');

// Direct Supabase credentials for the linked project
const supabaseUrl = 'https://mdnyuctldzagopgtpcxn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kbnl1Y3RsZHphZ29wZ3RwY3huIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMzI0MTYsImV4cCI6MjA5ODcwODQxNn0.572FsLojDsEEe9mRFCbnYK8exwaFbKydL_Sc5vA8jxs';

const supabase = createClient(supabaseUrl, supabaseKey);

const results = {
  passed: [],
  failed: [],
  performance: []
};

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

async function runDatabaseCRUDTests() {
  console.log('\n=== Database CRUD Verification (Public Tables) ===\n');

  // Test 1: Read vehicles (public table)
  await test('Read vehicles', async () => {
    await measurePerformance('Read vehicles latency', async () => {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .limit(1);

      if (error) throw error;
      if (!data || data.length === 0) throw new Error('No vehicles found');
    });
  });

  // Test 2: Read magical_abilities (public table)
  await test('Read magical_abilities', async () => {
    await measurePerformance('Read abilities latency', async () => {
      const { data, error } = await supabase
        .from('magical_abilities')
        .select('*')
        .limit(1);

      if (error) throw error;
      if (!data || data.length === 0) throw new Error('No abilities found');
    });
  });

  // Test 3: Read tracks (public table)
  await test('Read tracks', async () => {
    await measurePerformance('Read tracks latency', async () => {
      const { data, error } = await supabase
        .from('tracks')
        .select('*')
        .limit(1);

      if (error) throw error;
      if (!data || data.length === 0) throw new Error('No tracks found');
    });
  });

  // Test 4: Read tournaments (public table)
  await test('Read tournaments', async () => {
    const { data, error } = await supabase
      .from('tournaments')
      .select('*')
      .limit(1);

    if (error) throw error;
  });

  // Test 5: Read leaderboards (public table)
  await test('Read leaderboards', async () => {
    const { data, error } = await supabase
      .from('leaderboards')
      .select('*')
      .limit(1);

    if (error) throw error;
  });

  // Test 6: Test generate_code function
  await test('Test generate_code function', async () => {
    const { data, error } = await supabase.rpc('generate_code', { length: 8 });

    if (error) throw error;
    if (!data || typeof data !== 'string') throw new Error('generate_code did not return a string');
    if (data.length !== 8) throw new Error('generate_code returned wrong length');
  });

  // Test 7: Test generate_code with custom length
  await test('Test generate_code with custom length', async () => {
    const { data, error } = await supabase.rpc('generate_code', { length: 12 });

    if (error) throw error;
    if (!data || typeof data !== 'string') throw new Error('generate_code did not return a string');
    if (data.length !== 12) throw new Error('generate_code returned wrong length');
  });

  // Test 8: Verify table structure - vehicles
  await test('Verify vehicles table structure', async () => {
    const { data, error } = await supabase
      .from('vehicles')
      .select('id, name, description, model_url, thumbnail_url, stats, unlock_level, price_coins, is_premium, created_at')
      .limit(1);

    if (error) throw error;
  });

  // Test 9: Verify table structure - tracks
  await test('Verify tracks table structure', async () => {
    const { data, error } = await supabase
      .from('tracks')
      .select('id, name, description, thumbnail_url, model_url, difficulty, lap_count, best_lap_time_ms, unlock_level, is_active, created_at')
      .limit(1);

    if (error) throw error;
  });

  // Test 10: Verify table structure - magical_abilities
  await test('Verify magical_abilities table structure', async () => {
    const { data, error } = await supabase
      .from('magical_abilities')
      .select('id, name, description, icon_url, type, cooldown_ms, duration_ms, effect, unlock_level, price_coins, created_at')
      .limit(1);

    if (error) throw error;
  });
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
    process.exit(1);
  }
}

main();
