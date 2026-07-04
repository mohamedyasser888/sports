/**
 * Settings Persistence Verification Script
 * Tests: Settings save, update, and restore after login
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

async function runSettingsTests() {
  console.log('\n=== Settings Persistence Verification ===\n');

  await setupUser();

  const defaultSettings = {
    graphics: {
      quality: 'high',
      resolution: '1920x1080',
      fps_limit: 60,
      vsync: true,
      shadows: 'high',
      anti_aliasing: 'fxaa',
      bloom: true,
      motion_blur: true,
      texture_quality: 'high',
      draw_distance: 100,
      hdr: true,
      render_scale: 1.0
    },
    audio: {
      master: 100,
      music: 80,
      effects: 100,
      wind: 50,
      voice_chat: 100,
      commentator: 80,
      ambient: 60
    },
    controls: {
      keyboard_bindings: {},
      mouse_sensitivity: 50,
      camera_sensitivity: 50,
      invert_camera: false
    },
    camera: {
      fov: 90,
      distance: 10,
      height: 5,
      shake: true
    },
    gameplay: {
      racing_line: true,
      hud: true,
      notifications: true
    },
    accessibility: {
      language: 'en',
      colorblind_mode: 'none',
      subtitle_support: true,
      ui_scaling: 1.0
    },
    network: {
      region: 'auto',
      ping_display: true,
      reconnect_options: true
    }
  };

  // Test 1: Read default settings
  await test('Read default settings', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data) throw new Error('No settings found');
  });

  // Test 2: Update graphics settings
  await test('Update graphics settings', async () => {
    await measurePerformance('Settings update latency', async () => {
      const newGraphics = { ...defaultSettings.graphics, quality: 'ultra', fps_limit: 144 };
      const { error } = await supabase
        .from('user_settings')
        .update({ graphics: newGraphics })
        .eq('id', userId);

      if (error) throw error;
    });
  });

  // Test 3: Verify graphics settings updated
  await test('Verify graphics settings updated', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('graphics')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.graphics) throw new Error('Graphics settings not saved');
    if (data.graphics.quality !== 'ultra') throw new Error('Graphics quality not updated');
    if (data.graphics.fps_limit !== 144) throw new Error('FPS limit not updated');
  });

  // Test 4: Update audio settings
  await test('Update audio settings', async () => {
    const newAudio = { ...defaultSettings.audio, master: 75, music: 60 };
    const { error } = await supabase
      .from('user_settings')
      .update({ audio: newAudio })
      .eq('id', userId);

    if (error) throw error;
  });

  // Test 5: Verify audio settings updated
  await test('Verify audio settings updated', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('audio')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.audio) throw new Error('Audio settings not saved');
    if (data.audio.master !== 75) throw new Error('Master volume not updated');
    if (data.audio.music !== 60) throw new Error('Music volume not updated');
  });

  // Test 6: Update controls settings
  await test('Update controls settings', async () => {
    const newControls = { ...defaultSettings.controls, mouse_sensitivity: 75, invert_camera: true };
    const { error } = await supabase
      .from('user_settings')
      .update({ controls: newControls })
      .eq('id', userId);

    if (error) throw error;
  });

  // Test 7: Verify controls settings updated
  await test('Verify controls settings updated', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('controls')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.controls) throw new Error('Controls settings not saved');
    if (data.controls.mouse_sensitivity !== 75) throw new Error('Mouse sensitivity not updated');
    if (data.controls.invert_camera !== true) throw new Error('Invert camera not updated');
  });

  // Test 8: Update camera settings
  await test('Update camera settings', async () => {
    const newCamera = { ...defaultSettings.camera, fov: 110, distance: 15 };
    const { error } = await supabase
      .from('user_settings')
      .update({ camera: newCamera })
      .eq('id', userId);

    if (error) throw error;
  });

  // Test 9: Verify camera settings updated
  await test('Verify camera settings updated', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('camera')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.camera) throw new Error('Camera settings not saved');
    if (data.camera.fov !== 110) throw new Error('FOV not updated');
    if (data.camera.distance !== 15) throw new Error('Distance not updated');
  });

  // Test 10: Update gameplay settings
  await test('Update gameplay settings', async () => {
    const newGameplay = { ...defaultSettings.gameplay, racing_line: false, hud: false };
    const { error } = await supabase
      .from('user_settings')
      .update({ gameplay: newGameplay })
      .eq('id', userId);

    if (error) throw error;
  });

  // Test 11: Verify gameplay settings updated
  await test('Verify gameplay settings updated', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('gameplay')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.gameplay) throw new Error('Gameplay settings not saved');
    if (data.gameplay.racing_line !== false) throw new Error('Racing line not updated');
    if (data.gameplay.hud !== false) throw new Error('HUD not updated');
  });

  // Test 12: Update accessibility settings
  await test('Update accessibility settings', async () => {
    const newAccessibility = { ...defaultSettings.accessibility, language: 'es', colorblind_mode: 'protanopia' };
    const { error } = await supabase
      .from('user_settings')
      .update({ accessibility: newAccessibility })
      .eq('id', userId);

    if (error) throw error;
  });

  // Test 13: Verify accessibility settings updated
  await test('Verify accessibility settings updated', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('accessibility')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.accessibility) throw new Error('Accessibility settings not saved');
    if (data.accessibility.language !== 'es') throw new Error('Language not updated');
    if (data.accessibility.colorblind_mode !== 'protanopia') throw new Error('Colorblind mode not updated');
  });

  // Test 14: Update network settings
  await test('Update network settings', async () => {
    const newNetwork = { ...defaultSettings.network, region: 'us-east', ping_display: false };
    const { error } = await supabase
      .from('user_settings')
      .update({ network: newNetwork })
      .eq('id', userId);

    if (error) throw error;
  });

  // Test 15: Verify network settings updated
  await test('Verify network settings updated', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('network')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.network) throw new Error('Network settings not saved');
    if (data.network.region !== 'us-east') throw new Error('Region not updated');
    if (data.network.ping_display !== false) throw new Error('Ping display not updated');
  });

  // Test 16: Update all settings at once
  await test('Update all settings at once', async () => {
    const allSettings = {
      graphics: { ...defaultSettings.graphics, quality: 'low' },
      audio: { ...defaultSettings.audio, master: 50 },
      controls: { ...defaultSettings.controls, mouse_sensitivity: 25 },
      camera: { ...defaultSettings.camera, fov: 75 },
      gameplay: { ...defaultSettings.gameplay, notifications: false },
      accessibility: { ...defaultSettings.accessibility, ui_scaling: 1.5 },
      network: { ...defaultSettings.network, reconnect_options: false }
    };

    const { error } = await supabase
      .from('user_settings')
      .update(allSettings)
      .eq('id', userId);

    if (error) throw error;
  });

  // Test 17: Verify all settings updated
  await test('Verify all settings updated', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.graphics || data.graphics.quality !== 'low') throw new Error('Graphics not updated');
    if (!data.audio || data.audio.master !== 50) throw new Error('Audio not updated');
    if (!data.controls || data.controls.mouse_sensitivity !== 25) throw new Error('Controls not updated');
    if (!data.camera || data.camera.fov !== 75) throw new Error('Camera not updated');
    if (!data.gameplay || data.gameplay.notifications !== false) throw new Error('Gameplay not updated');
    if (!data.accessibility || data.accessibility.ui_scaling !== 1.5) throw new Error('Accessibility not updated');
    if (!data.network || data.network.reconnect_options !== false) throw new Error('Network not updated');
  });

  // Test 18: Logout and verify settings persist
  await test('Settings persist after logout', async () => {
    await supabase.auth.signOut();
    await new Promise(resolve => setTimeout(resolve, 500));

    const { data, error } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword
    });

    if (error) throw error;

    const { data: settings, error: settingsError } = await supabase
      .from('user_settings')
      .select('*')
      .eq('id', userId)
      .single();

    if (settingsError) throw settingsError;
    if (!settings.graphics || settings.graphics.quality !== 'low') throw new Error('Settings did not persist after logout');
  });

  // Test 19: Reset settings to defaults
  await test('Reset settings to defaults', async () => {
    const { error } = await supabase
      .from('user_settings')
      .update(defaultSettings)
      .eq('id', userId);

    if (error) throw error;
  });

  // Test 20: Verify settings reset
  await test('Verify settings reset', async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('graphics')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data.graphics) throw new Error('Settings not reset');
    if (data.graphics.quality !== 'high') throw new Error('Settings not reset to default');
  });

  // Cleanup
  await cleanup();
}

async function printReport() {
  console.log('\n=== Settings Persistence Verification Report ===\n');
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
  console.log(success ? '✅ All settings persistence tests passed' : '❌ Some settings persistence tests failed');
  
  return success;
}

async function main() {
  try {
    await runSettingsTests();
    const success = await printReport();
    process.exit(success ? 0 : 1);
  } catch (error) {
    console.error('Fatal error:', error);
    await cleanup();
    process.exit(1);
  }
}

main();
