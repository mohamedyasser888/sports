const { createClient } = require('@supabase/supabase-js');
const supabaseUrl = 'https://mdnyuctldzagopgtpcxn.supabase.co';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kbnl1Y3RsZHphZ29wZ3RwY3huIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzEzMjQxNiwiZXhwIjoyMDk4NzA4NDE2fQ.AIpypn9vS5GYqTp_co93vkZrGSuioLjbxStI74bRvI8';
const supabase = createClient(supabaseUrl, serviceRoleKey);
(async () => {
  const email = 'trigger_debug_' + Date.now() + '@example.com';
  const username = 'triggerdebug_' + Date.now();
  const res = await supabase.auth.admin.createUser({
    email,
    password: 'TestPassword123!',
    email_confirm: true,
    user_metadata: { username }
  });
  console.log(JSON.stringify(res, null, 2));
})();
