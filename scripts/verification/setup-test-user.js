/**
 * Setup Test User Script
 * Creates a single test user using service role key (bypasses email verification)
 * This user will be reused across all verification tests to avoid rate limiting
 */

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://mdnyuctldzagopgtpcxn.supabase.co';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kbnl1Y3RsZHphZ29wZ3RwY3huIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzEzMjQxNiwiZXhwIjoyMDk4NzA4NDE2fQ.AIpypn9vS5GYqTp_co93vkZrGSuioLjbxStI74bRvI8';

const supabase = createClient(supabaseUrl, serviceRoleKey);

const testEmail = `verificationtest${Date.now()}@gmail.com`;
const testPassword = 'TestPassword123!';
const testUsername = `verificationuser${Date.now()}`;

async function setupTestUser() {
  console.log('Creating test user with service role key...\n');

  try {
    // Create user with service role (bypasses email verification)
    const { data, error } = await supabase.auth.admin.createUser({
      email: testEmail,
      password: testPassword,
      email_confirm: true,
      user_metadata: {
        username: testUsername
      }
    });

    if (error) {
      console.error('Error creating user:', error);
      process.exit(1);
    }

    console.log('✅ Test user created successfully');
    console.log(`Email: ${testEmail}`);
    console.log(`Password: ${testPassword}`);
    console.log(`Username: ${testUsername}`);
    console.log(`User ID: ${data.user.id}\n`);

    // Save credentials to a file for other scripts to use
    const fs = require('fs');
    const credentials = {
      email: testEmail,
      password: testPassword,
      username: testUsername,
      userId: data.user.id
    };

    fs.writeFileSync(
      'test-user-credentials.json',
      JSON.stringify(credentials, null, 2)
    );

    console.log('✅ Credentials saved to test-user-credentials.json');
    console.log('\nYou can now run the verification scripts.');
    console.log('The scripts will automatically load these credentials.\n');

  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

setupTestUser();
