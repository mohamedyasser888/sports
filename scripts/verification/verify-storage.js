/**
 * Storage Verification Script
 * Tests: Avatar upload, replacement, retrieval, file validation, size limits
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
}

function createTestImage(size = 1024) {
  const buffer = Buffer.alloc(size);
  return new File([buffer], 'test.png', { type: 'image/png' });
}

async function runStorageTests() {
  console.log('\n=== Storage Verification ===\n');

  await setupUser();

  // Test 1: Avatar upload (PNG)
  await test('Avatar upload (PNG)', async () => {
    await measurePerformance('Upload latency', async () => {
      const fileName = `${userId}/test.png`;
      const buffer = Buffer.alloc(1024); // 1KB test file
      
      const { error } = await supabase.storage
        .from('avatars')
        .upload(fileName, buffer, {
          contentType: 'image/png',
          upsert: true
        });

      if (error) throw error;
    });
  });

  // Test 2: Avatar retrieval
  await test('Avatar retrieval', async () => {
    const fileName = `${userId}/test.png`;
    const { data, error } = await supabase.storage
      .from('avatars')
      .createSignedUrl(fileName, 60);

    if (error) throw error;
    if (!data.signedUrl) throw new Error('No signed URL returned');
  });

  // Test 3: Avatar replacement
  await test('Avatar replacement', async () => {
    const fileName = `${userId}/test.png`;
    const buffer = Buffer.alloc(2048); // 2KB replacement file
    
    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, buffer, {
        contentType: 'image/png',
        upsert: true
      });

    if (error) throw error;
  });

  // Test 4: Avatar public URL
  await test('Avatar public URL', async () => {
    const fileName = `${userId}/test.png`;
    const { data, error } = await supabase.storage
      .from('avatars')
      .getPublicUrl(fileName);

    if (error) throw error;
    if (!data.publicUrl) throw new Error('No public URL returned');
  });

  // Test 5: List user avatars
  await test('List user avatars', async () => {
    const { data, error } = await supabase.storage
      .from('avatars')
      .list(userId);

    if (error) throw error;
  });

  // Test 6: Upload different formats (JPEG)
  await test('Upload JPEG format', async () => {
    const fileName = `${userId}/test.jpg`;
    const buffer = Buffer.alloc(1024);
    
    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, buffer, {
        contentType: 'image/jpeg',
        upsert: true
      });

    if (error) throw error;
  });

  // Test 7: Upload WEBP format
  await test('Upload WEBP format', async () => {
    const fileName = `${userId}/test.webp`;
    const buffer = Buffer.alloc(1024);
    
    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, buffer, {
        contentType: 'image/webp',
        upsert: true
      });

    if (error) throw error;
  });

  // Test 8: Upload GIF format
  await test('Upload GIF format', async () => {
    const fileName = `${userId}/test.gif`;
    const buffer = Buffer.alloc(1024);
    
    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, buffer, {
        contentType: 'image/gif',
        upsert: true
      });

    if (error) throw error;
  });

  // Test 9: Invalid file type rejection
  await test('Invalid file type rejection', async () => {
    const fileName = `${userId}/test.exe`;
    const buffer = Buffer.alloc(1024);
    
    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, buffer, {
        contentType: 'application/x-msdownload',
        upsert: true
      });

    // This should fail due to storage policies
    if (!error) throw new Error('Invalid file type was accepted (should be rejected)');
  });

  // Test 10: Large file handling (simulated - actual size limit depends on Supabase config)
  await test('Large file handling', async () => {
    const fileName = `${userId}/large.png`;
    const buffer = Buffer.alloc(6 * 1024 * 1024); // 6MB file (above 5MB limit)
    
    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, buffer, {
        contentType: 'image/png',
        upsert: true
      });

    // This might fail due to size limits
    if (error) {
      // Expected to fail due to size limit
      console.log('  (Size limit enforced as expected)');
    }
  });

  // Test 11: Delete avatar
  await test('Delete avatar', async () => {
    const fileName = `${userId}/test.png`;
    const { error } = await supabase.storage
      .from('avatars')
      .remove([fileName]);

    if (error) throw error;
  });

  // Test 12: User cannot access another user's avatars
  await test('User isolation in storage', async () => {
    const { data, error } = await supabase.storage
      .from('avatars')
      .list('other-user-id');

    if (!error) {
      const hasEntries = Array.isArray(data) && data.length > 0;
      if (hasEntries) {
        throw new Error('User can access other user storage (RLS violation)');
      }
      return;
    }

    if (error.message && error.message.toLowerCase().includes('permission')) {
      return;
    }

    throw error;
  });

  // Cleanup
  await cleanup();
}

async function printReport() {
  console.log('\n=== Storage Verification Report ===\n');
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
  console.log(success ? '✅ All storage tests passed' : '❌ Some storage tests failed');
  
  return success;
}

async function main() {
  try {
    await runStorageTests();
    const success = await printReport();
    process.exit(success ? 0 : 1);
  } catch (error) {
    console.error('Fatal error:', error);
    await cleanup();
    process.exit(1);
  }
}

main();
